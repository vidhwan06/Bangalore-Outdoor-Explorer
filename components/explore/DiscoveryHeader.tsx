// Discovery page header — hero copy plus data-driven metrics.
// Every number here is derived from a real input: published-place counts come
// from the server (placeService.getCategoryCounts() via app/explore/page.tsx)
// and the max radius from MAX_RADIUS_METERS. When counts are unknown
// (database unavailable), the numeric claims are omitted entirely rather than
// showing stale or invented values.

import { MAX_RADIUS_METERS } from '@/features/places/discovery';
import { Icon } from '@/components/ui/Icon';

const MAX_RADIUS_KM = Math.round(MAX_RADIUS_METERS / 1000);

export interface DiscoveryHeaderProps {
  /** Published-place counts per category; null/undefined = unknown. */
  counts?: Record<string, number> | null;
}

export function DiscoveryHeader({ counts }: DiscoveryHeaderProps) {
  const placeCount = counts
    ? Object.values(counts).reduce((total, count) => total + count, 0)
    : null;
  const categoryCount = counts
    ? Object.values(counts).filter((count) => count > 0).length
    : null;

  return (
    <section className="w-full bg-surface-container-lowest px-margin pt-space-lg pb-space-lg md:px-margin-tablet lg:px-margin-desktop">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-space-md">
        {/* Eyebrow & Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-space-sm">
          <div className="flex items-center gap-space-xs">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary-container opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary-container" />
            </span>
            <span className="font-label-technical text-label-technical tracking-widest text-secondary uppercase">
              Explore Bengaluru
            </span>
            <span className="font-label-technical text-label-technical text-outline-variant">•</span>
            <span className="font-label-technical text-label-technical text-on-surface-variant uppercase">
              Curated Deccan Trails
            </span>
          </div>
          <div className="flex items-center gap-space-sm rounded bg-surface-container px-space-sm py-1">
            <Icon name="database" size={16} className="text-primary-container" />
            {placeCount !== null && (
              <>
                <span className="font-label-technical text-label-technical font-semibold tracking-wider text-primary uppercase">
                  {`${placeCount} Published Places`}
                </span>
                <span className="font-label-technical text-label-technical text-outline-variant">|</span>
              </>
            )}
            <span className="font-label-technical text-label-technical text-secondary">
              Published records
            </span>
          </div>
        </div>

        {/* Main Headline + Supporting Copy */}
        <div className="flex flex-col gap-space-md lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h1 className="font-headline-xl text-headline-xl leading-tight tracking-tight text-on-surface">
              Find your next place outdoors.
            </h1>
            <p className="mt-space-xs font-body-lg text-body-lg text-on-surface-variant">
              Discover granite monoliths, cloud-submerged summits, cascading reservoir canyons, and
              savannah scrub reserves across the Bengaluru plateau.
            </p>
          </div>
          {/* Metric Badges Row — only rendered when the value is known */}
          <div className="flex flex-wrap items-center gap-space-sm self-start lg:self-end">
            {placeCount !== null && (
              <div className="flex flex-col rounded bg-surface-container px-space-md py-space-xs shadow-sm">
                <span className="font-label-sm text-label-sm text-secondary uppercase">
                  Places
                </span>
                <span className="font-headline-sm text-headline-sm font-bold text-primary">
                  {placeCount}
                </span>
              </div>
            )}
            {categoryCount !== null && (
              <div className="flex flex-col rounded bg-surface-container px-space-md py-space-xs shadow-sm">
                <span className="font-label-sm text-label-sm text-secondary uppercase">
                  Categories
                </span>
                <span className="font-headline-sm text-headline-sm font-bold text-primary">
                  {categoryCount}
                </span>
              </div>
            )}
            <div className="flex flex-col rounded bg-surface-container px-space-md py-space-xs shadow-sm">
              <span className="font-label-sm text-label-sm text-secondary uppercase">
                Max Radius
              </span>
              <span className="font-headline-sm text-headline-sm font-bold text-primary">
                {MAX_RADIUS_KM} KM
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
