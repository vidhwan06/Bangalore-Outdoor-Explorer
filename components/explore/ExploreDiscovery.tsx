'use client';

// Discovery container — the only place that performs client-side data fetching.
// UI -> fetchNearbyPlaces()      -> GET /api/places/nearby  -> service -> repository -> PostGIS
//    -> useViewportSearch()      -> GET /api/places/bounds  -> service -> repository -> PostGIS
//
// Both result sets flow through one state (places) so the list and the map
// always represent the same data, and every marker is produced by the central
// privacy mapper (toMapPlacePoint) — the map never sees raw coordinates.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { roundCoordinate } from '@/lib/utils';
import {
  DEFAULT_RADIUS_METERS,
  DEFAULT_SEARCH_CENTER,
  SEARCH_RESULT_LIMIT,
  filterPlacesByQuery,
  normalizeSearchQuery,
  parseFilterValues,
  validateDiscoveryLocation,
} from '@/features/places/discovery';
import {
  NEARBY_ERROR_MESSAGES,
  NearbyApiError,
  fetchNearbyPlaces,
  type NearbyPlace,
  type NearbyPlacesResponse,
} from '@/features/places/nearby';
import type { MapBounds } from '@/features/places/bounds';
import { toMapPlacePoint } from '@/features/places/map-places';
import { useViewportSearch } from '@/features/places/use-viewport-search';
import type { PlaceCategory } from '@/lib/validation/schemas';
import { DiscoveryControls, type DiscoveryFormValues } from './DiscoveryControls';
import { DiscoveryHeader } from './DiscoveryHeader';
import { DiscoveryResults, type DiscoveryStatus } from './DiscoveryResults';
import { CategoryChips } from './CategoryChips';
import { MapListToggle, type MapListView } from './MapListToggle';
import type { DiscoveryOrigin, DiscoveryResultMode } from './NearbyPlaceCard';
import { PlaceMap } from '@/components/map/PlaceMap';

export interface ExploreDiscoveryProps {
  /** Category preselected from the URL (e.g. /explore?category=trek). */
  initialCategory?: PlaceCategory;
  /** Free-text query handed off from the homepage search (e.g. /explore?q=nandi). */
  initialQuery?: string;
  /**
   * Real published-place counts per category (placeService.getCategoryCounts()
   * via the server page). null/unknown → header metrics and chips render
   * without numeric claims instead of inventing any.
   */
  categoryCounts?: Record<string, number> | null;
}

export function ExploreDiscovery({
  initialCategory,
  initialQuery,
  categoryCounts = null,
}: ExploreDiscoveryProps) {
  const [values, setValues] = useState<DiscoveryFormValues>({
    query: normalizeSearchQuery(initialQuery),
    latitude: String(DEFAULT_SEARCH_CENTER.latitude),
    longitude: String(DEFAULT_SEARCH_CENTER.longitude),
    radiusMeters: DEFAULT_RADIUS_METERS,
    category: initialCategory ?? '',
    difficulty: '',
  });

  const [status, setStatus] = useState<DiscoveryStatus>(() =>
    normalizeSearchQuery(initialQuery) ? 'loading' : 'idle'
  );
  // Raw result set from the API; the visible list/map is derived from this
  // through the free-text query filter so both always show the same places.
  const [allPlaces, setAllPlaces] = useState<NearbyPlace[]>([]);
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ latitude?: string; longitude?: string }>({});
  const [locationMessage, setLocationMessage] = useState<string | null>(null);
  const [searchOrigin, setSearchOrigin] = useState<DiscoveryOrigin | null>(null);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [resultMode, setResultMode] = useState<DiscoveryResultMode>('radius');
  const [fitBoundsDone, setFitBoundsDone] = useState(false);
  // Mobile map/list view state. Default to 'list' on mobile for better initial UX.
  const [mobileView, setMobileView] = useState<MapListView>('list');
  // The map is permanently visible on desktop (lg+); on mobile it only shows
  // in Map view. This feeds PlaceMap's isVisible so it never measures or fits
  // a hidden (display:none -> 0x0) container.
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mediaQuery = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(mediaQuery.matches);
    update();
    mediaQuery.addEventListener('change', update);
    return () => mediaQuery.removeEventListener('change', update);
  }, []);

  // Guards result application across both flows: whichever request settles
  // last in *intent* order wins — an older response can never overwrite a
  // newer one (see runSearch / handleViewportResults).
  const resultsSequenceRef = useRef(0);
  const hasInitialFitRunRef = useRef(false);
  // Last settled map viewport — lets the category chips refilter viewport
  // results immediately, without waiting for the next map move.
  const lastBoundsRef = useRef<MapBounds | null>(null);

  const handleValuesChange = useCallback((patch: Partial<DiscoveryFormValues>) => {
    setValues((previous) => ({ ...previous, ...patch }));
    setFieldErrors((previous) => {
      if (!previous.latitude && !previous.longitude) return previous;
      const next = { ...previous };
      if ('latitude' in patch) delete next.latitude;
      if ('longitude' in patch) delete next.longitude;
      return next;
    });
  }, []);

  /** Single place both flows write results through. */
  const applyResults = useCallback((response: NearbyPlacesResponse, mode: DiscoveryResultMode) => {
    setAllPlaces(response.data);
    setTotalCount(response.pagination.count);
    setStatus('success');
    setResultMode(mode);
    setSelectedPlaceId(null);

    // Trigger one-time auto-fit to the initial radius-search results.
    if (mode === 'radius' && !hasInitialFitRunRef.current) {
      hasInitialFitRunRef.current = true;
      setFitBoundsDone(true);
      // Reset after the map completes the fit so the flag is available if
      // the component remounts (the ref persists for the session).
      // The onFitBoundsComplete callback will reset fitBoundsDone.
    }
  }, []);

  // Viewport (bounds) discovery: debounce, aborts and stale-response
  // protection live in features/places/use-viewport-search — not in the map.
  const handleViewportResults = useCallback(
    (response: NearbyPlacesResponse, isLoadMore: boolean) => {
      // Claim the latest intent — any radius search still in flight is older.
      resultsSequenceRef.current += 1;
      if (isLoadMore) {
        // Append new results to existing places
        setAllPlaces((prev) => [...prev, ...response.data]);
        setTotalCount(response.pagination.count);
        setStatus('success');
        setResultMode('bounds');
        setSelectedPlaceId(null);
      } else {
        // New viewport search: replace results
        applyResults(response, 'bounds');
      }
    },
    [applyResults]
  );

  const viewportSearch = useViewportSearch({ onResults: handleViewportResults });
  const {
    status: viewportStatus,
    errorMessage: viewportErrorMessage,
    offset: viewportOffset,
    hasMore: viewportHasMore,
    totalCount: viewportTotalCount,
    schedule: scheduleViewportSearch,
    loadMore: loadMoreViewport,
    retry: retryViewportSearch,
    cancel: cancelViewportSearch,
  } = viewportSearch;

  /** Radius search against an explicit set of form values. */
  const executeSearch = useCallback(
    async (nextValues: DiscoveryFormValues, initialAutoSearch = false) => {
      const validated = validateDiscoveryLocation({
        latitude: nextValues.latitude,
        longitude: nextValues.longitude,
      });
      if (!validated.valid) {
        setFieldErrors(validated.fieldErrors);
        return;
      }

      // A new radius search supersedes pending/in-flight viewport work.
      cancelViewportSearch();
      const sequence = ++resultsSequenceRef.current;

      if (!initialAutoSearch) {
        setFieldErrors({});
        setLocationMessage(null);
        setErrorMessage(null);
        setStatus('loading');
      }

      const filters = parseFilterValues({
        category: nextValues.category,
        difficulty: nextValues.difficulty,
      });

      try {
        const response = await fetchNearbyPlaces({
          lat: validated.latitude,
          lng: validated.longitude,
          radiusMeters: nextValues.radiusMeters,
          limit: SEARCH_RESULT_LIMIT,
          category: filters.category,
          difficulty: filters.difficulty,
        });
        if (sequence !== resultsSequenceRef.current) {
          return; // a newer result set landed while this search was in flight
        }
        applyResults(response, 'radius');
        setSearchOrigin({ lat: validated.latitude, lng: validated.longitude });
      } catch (error) {
        if (sequence !== resultsSequenceRef.current) {
          return;
        }
        const code = error instanceof NearbyApiError ? error.code : 'http';
        setErrorMessage(NEARBY_ERROR_MESSAGES[code]);
        setStatus('error');
      }
    },
    [applyResults, cancelViewportSearch]
  );

  /** Radius search with the current form values (form submit / retry). */
  const runSearch = useCallback(() => executeSearch(values), [executeSearch, values]);

  // Visible results: one filtered set feeds both the list and the map so they
  // can never disagree when a free-text query is active.
  const places = useMemo(
    () => filterPlacesByQuery(allPlaces, values.query),
    [allPlaces, values.query]
  );
  const activeQuery = normalizeSearchQuery(values.query);

  // Homepage handoff: run the search once when arriving with a query so the
  // submitted term is not silently discarded (the explorer starts idle otherwise).
  const autoSearchRanRef = useRef(false);
  useEffect(() => {
    if (autoSearchRanRef.current) return;
    if (!activeQuery) return;
    autoSearchRanRef.current = true;
    // Synchronize the initial URL query with the nearby-search API once; this
    // effect is guarded against duplicate requests and executeSearch owns aborts.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void executeSearch(values, true);
  }, [activeQuery, executeSearch, values]);

  /** Map viewport settled -> debounced bounds search with the active filters. */
  const handleBoundsChange = useCallback(
    (bounds: MapBounds) => {
      lastBoundsRef.current = bounds;
      const filters = parseFilterValues({
        category: values.category,
        difficulty: values.difficulty,
      });
      scheduleViewportSearch({
        ...bounds,
        limit: SEARCH_RESULT_LIMIT,
        category: filters.category,
        difficulty: filters.difficulty,
      });
    },
    [values.category, values.difficulty, scheduleViewportSearch]
  );

  /**
   * Category chip pressed: apply the filter immediately (chips are one-tap).
   * In viewport mode the current map view is refiltered; otherwise a radius
   * search runs with the patched values — no stale-closure forms, the patched
   * value set is passed through explicitly.
   */
  const handleCategorySelect = useCallback(
    (category: PlaceCategory | '') => {
      const nextValues = { ...values, category };
      setValues(nextValues);
      setFieldErrors({});

      const bounds = lastBoundsRef.current;
      if (resultMode === 'bounds' && bounds) {
        const filters = parseFilterValues({
          category: nextValues.category,
          difficulty: nextValues.difficulty,
        });
        scheduleViewportSearch({
          ...bounds,
          limit: SEARCH_RESULT_LIMIT,
          category: filters.category,
          difficulty: filters.difficulty,
        });
        return;
      }
      void executeSearch(nextValues);
    },
    [values, resultMode, executeSearch, scheduleViewportSearch]
  );

  const handleUseCurrentLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setLocationMessage('Location is not available in this browser. Enter coordinates manually.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setValues((previous) => ({
          ...previous,
          latitude: String(roundCoordinate(position.coords.latitude)),
          longitude: String(roundCoordinate(position.coords.longitude)),
        }));
        setFieldErrors({});
        setLocationMessage(null);
      },
      (error) => {
        setLocationMessage(
          error.code === error.PERMISSION_DENIED
            ? 'Location permission denied. Enter coordinates manually.'
            : 'Could not read your location. Enter coordinates manually.'
        );
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
    );
  }, []);

  // Privacy boundary: raw API rows -> MapPlacePoint[] before touching the map.
  const mapPlaces = useMemo(() => places.map(toMapPlacePoint), [places]);

  // Initial view only (react-leaflet ignores later center changes): the form's
  // origin, falling back to the shared discovery default — never baked into
  // the map component itself.
  const mapCenter = useMemo(() => {
    const latitude = Number(values.latitude);
    const longitude = Number(values.longitude);
    return {
      latitude: Number.isFinite(latitude) ? latitude : DEFAULT_SEARCH_CENTER.latitude,
      longitude: Number.isFinite(longitude) ? longitude : DEFAULT_SEARCH_CENTER.longitude,
    };
  }, [values.latitude, values.longitude]);

  return (
    <div className="min-h-screen">
      <DiscoveryHeader counts={categoryCounts} />

      <div className="mx-auto max-w-[1600px] px-margin pb-16 pt-space-md md:px-margin-tablet lg:px-margin-desktop">
        <DiscoveryControls
          values={values}
          onValuesChange={handleValuesChange}
          onSearch={runSearch}
          onUseCurrentLocation={handleUseCurrentLocation}
          isLoading={status === 'loading'}
          fieldErrors={fieldErrors}
          locationMessage={locationMessage}
        />

        {/* One-tap category chips — same `category` filter, no new API surface */}
        <CategoryChips
          value={values.category}
          counts={categoryCounts}
          onSelect={handleCategorySelect}
        />

        {/* Mobile Map/List toggle — hidden on desktop */}
        <MapListToggle
          view={mobileView}
          onChange={setMobileView}
          hasMapResults={mapPlaces.some((p) => p.location.kind !== 'unavailable')}
        />

        {/* Split view: 5/12 list · 7/12 map on desktop */}
        <div className="mt-6 grid grid-cols-1 items-start gap-gutter-desktop lg:grid-cols-12">
          {/* List view — 5/12 on desktop */}
          <div className={`lg:col-span-5 ${mobileView === 'map' ? 'hidden lg:block' : 'block'}`}>
            <DiscoveryResults
              status={status}
              places={places}
              query={activeQuery || undefined}
              totalCount={
                activeQuery
                  ? places.length
                  : resultMode === 'bounds'
                    ? viewportTotalCount
                    : totalCount
              }
              radiusMeters={values.radiusMeters}
              origin={searchOrigin}
              errorMessage={errorMessage}
              mode={resultMode}
              selectedPlaceId={selectedPlaceId}
              onSelectPlace={setSelectedPlaceId}
              onRetry={runSearch}
              viewportHasMore={resultMode === 'bounds' ? viewportHasMore : false}
              viewportOffset={resultMode === 'bounds' ? viewportOffset : 0}
              viewportLoading={viewportStatus === 'loading_more'}
              onLoadMoreViewport={resultMode === 'bounds' ? loadMoreViewport : undefined}
            />
          </div>

          {/* Map view — 7/12 on desktop, full width in mobile Map view */}
          <aside
            aria-label="Map"
            className={`lg:col-span-7 ${mobileView === 'list' ? 'hidden lg:block' : 'block'}`}
          >
            {viewportStatus === 'error' && viewportErrorMessage && (
              <div
                role="alert"
                className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300"
              >
                <span>{viewportErrorMessage}</span>
                <button
                  type="button"
                  onClick={retryViewportSearch}
                  className="font-semibold underline hover:no-underline"
                >
                  Retry
                </button>
              </div>
            )}
            {/* Definite-height wrapper: the map box resolves 100% against this
                (grid stretch alone is not enough while items-start is set), so
                .leaflet-container never collapses to 0px. */}
            <div className="h-[26rem] lg:h-[44rem]">
              <PlaceMap
                places={mapPlaces}
                center={mapCenter}
                zoom={10}
                selectedPlaceId={selectedPlaceId}
                onPlaceSelect={setSelectedPlaceId}
                onBoundsChange={handleBoundsChange}
                loading={viewportStatus === 'loading'}
                fitBounds={fitBoundsDone}
                onFitBoundsComplete={() => setFitBoundsDone(false)}
                isVisible={isDesktop || mobileView === 'map'}
                className="rounded-xl border border-outline-variant/20 bg-surface-subtle shadow-xl"
              />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
