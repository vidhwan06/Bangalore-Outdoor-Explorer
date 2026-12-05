// Place card for discovery results — Stitch-style hierarchy:
// media tile (real photo, or a category tile when no photo exists — never
// stock imagery), category/status badges, title, distance + difficulty meta,
// description, and a trust/precision footer with a View Details affordance.
// Renders only fields the discovery endpoints actually return.

import Link from 'next/link';
import { calculateDistance, cn, formatDistance } from '@/lib/utils';
import {
  DIFFICULTY_LABELS,
  PLACE_CATEGORY_ICONS,
  PLACE_CATEGORY_LABELS,
} from '@/features/places/discovery';
import type { NearbyPlace } from '@/features/places/nearby';
import { Icon } from '@/components/ui/Icon';
import { SafeImage } from '@/components/ui/SafeImage';

const STATUS_LABELS: Record<NearbyPlace['status'], string> = {
  OPEN: 'Open',
  PERMIT_REQUIRED: 'Permit required',
  LIMITED_SLOTS: 'Limited slots',
  CLOSED: 'Closed',
  WEATHER_CONCERN: 'Weather concern',
  UNVERIFIED: 'Unverified',
};

const STATUS_CLASSES: Record<NearbyPlace['status'], string> = {
  OPEN: 'status-open',
  PERMIT_REQUIRED: 'status-permit_required',
  LIMITED_SLOTS: 'status-limited_slots',
  CLOSED: 'status-closed',
  WEATHER_CONCERN: 'status-weather_concern',
  UNVERIFIED: 'status-unverified',
};

const TRUST_LABELS: Record<NearbyPlace['trustLevel'], string> = {
  VERIFIED: 'Verified',
  COMMUNITY_SUBMITTED: 'Community',
  INFORMATION_OUTDATED: 'Outdated',
  CLOSED_RESTRICTED: 'Restricted',
  UNDER_REVIEW: 'Review',
};

const TRUST_CLASSES: Record<NearbyPlace['trustLevel'], string> = {
  VERIFIED: 'trust-verified',
  COMMUNITY_SUBMITTED: 'trust-community_submitted',
  INFORMATION_OUTDATED: 'trust-information_outdated',
  CLOSED_RESTRICTED: 'trust-closed_restricted',
  UNDER_REVIEW: 'trust-under_review',
};

/** Discovery search origin — carried into the details page for distance context. */
export interface DiscoveryOrigin {
  lat: number;
  lng: number;
}

/** Builds the details-page href for a search result. */
export function buildPlaceHref(slug: string, origin?: DiscoveryOrigin | null): string {
  const base = `/places/${slug}`;
  if (!origin) return base;
  const params = new URLSearchParams();
  params.set('lat', String(origin.lat));
  params.set('lng', String(origin.lng));
  return `${base}?${params.toString()}`;
}

/** How a discovery result set was produced. */
export type DiscoveryResultMode = 'radius' | 'bounds';

export interface NearbyPlaceCardProps {
  place: NearbyPlace;
  origin?: DiscoveryOrigin | null;
  /**
   * radius results carry a server-computed distance; bounds results carry a
   * placeholder (0), so their distance is derived from the search origin
   * instead — or omitted when there is no origin yet.
   */
  mode?: DiscoveryResultMode;
  /** Selection state, kept in sync with the map marker. */
  selected?: boolean;
  /** Called when this card is selected (click on card, or focus on its link). */
  onSelect?: (id: string) => void;
}

export function NearbyPlaceCard({
  place,
  origin,
  mode = 'radius',
  selected = false,
  onSelect,
}: NearbyPlaceCardProps) {
  const approximate = place.visibilityLevel === 'PUBLIC_APPROXIMATE';

  const distanceMeters =
    mode === 'bounds'
      ? origin
        ? calculateDistance(origin.lat, origin.lng, place.latitude, place.longitude)
        : null
      : place.distanceMeters;

  const href = buildPlaceHref(place.slug, origin);
  const handleSelect = onSelect ? () => onSelect(place.id) : undefined;

  return (
    <article
      className={cn(
        'group rounded-lg border border-outline-variant/20 bg-surface-container p-3 shadow-sm transition-all duration-200 sm:p-4',
        onSelect && 'cursor-pointer',
        selected && 'ring-2 ring-primary ring-offset-2 ring-offset-surface-container'
      )}
      aria-label={place.name}
      aria-current={selected ? 'true' : undefined}
      data-selected={selected ? 'true' : undefined}
      onClick={handleSelect}
    >
      <div className="flex gap-3">
        {/* Media tile — real photo when one exists, category tile otherwise */}
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md bg-surface-elevated sm:h-24 sm:w-24">
          <SafeImage
            src={place.primaryPhotoUrl}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover"
            fallback={
              <div
                aria-hidden="true"
                className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary-container/25 via-surface-panel to-surface-elevated text-2xl"
              >
                {PLACE_CATEGORY_ICONS[place.category]}
              </div>
            }
          />
          {place.elevationM !== null && (
            <span className="absolute bottom-1 left-1 rounded bg-surface-canvas/85 px-1.5 py-0.5 text-[10px] font-semibold text-on-surface">
              {place.elevationM.toLocaleString()} m
            </span>
          )}
        </div>

        {/* Content column */}
        <div className="min-w-0 flex-1">
          {/* Category + Status row */}
          <div className="flex items-start justify-between gap-2">
            <span className="badge-primary truncate text-xs">
              <span aria-hidden="true">{PLACE_CATEGORY_ICONS[place.category]}</span>
              {PLACE_CATEGORY_LABELS[place.category]}
            </span>
            <span className={cn('badge shrink-0 text-xs', STATUS_CLASSES[place.status])}>
              {STATUS_LABELS[place.status]}
            </span>
          </div>

          {/* Place name */}
          <h3 className="mt-2 font-headline-sm text-headline-sm font-semibold text-on-surface">
            <Link href={href} className="transition-colors hover:text-primary" onFocus={handleSelect}>
              {place.name}
            </Link>
          </h3>

          {/* Distance + Difficulty row */}
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
            {distanceMeters !== null && (
              <span className="flex items-center gap-1" title="Distance from your starting point">
                <Icon name="route" size={14} />
                {formatDistance(distanceMeters)}
              </span>
            )}
            {place.difficulty !== null && (
              <span
                className={cn(
                  'badge',
                  place.difficulty <= 2 && 'difficulty-easy',
                  place.difficulty === 3 && 'difficulty-moderate',
                  place.difficulty >= 4 && 'difficulty-strenuous'
                )}
                title={`Difficulty ${place.difficulty} of 5`}
              >
                {place.difficulty}/5 · {DIFFICULTY_LABELS[place.difficulty] ?? 'Unrated'}
              </span>
            )}
          </div>

          {/* Description */}
          {place.shortDescription && (
            <p className="mt-2 font-body-sm text-body-sm text-on-surface-variant line-clamp-2">
              {place.shortDescription}
            </p>
          )}
        </div>
      </div>

      {/* Footer: trust + location precision + details affordance */}
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-outline-variant/15 pt-3">
        <span
          className={cn('badge text-xs', TRUST_CLASSES[place.trustLevel])}
          title="How much this entry can be trusted"
        >
          {TRUST_LABELS[place.trustLevel]}
        </span>
        {approximate && <span className="text-xs text-outline">Approximate location</span>}
        <Link
          href={href}
          className="ml-auto flex items-center gap-1 text-xs font-semibold text-primary transition-colors group-hover:text-primary-container"
          onFocus={handleSelect}
        >
          View Details
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
