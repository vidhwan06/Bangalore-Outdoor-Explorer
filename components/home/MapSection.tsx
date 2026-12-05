import Link from 'next/link';
import { BENGALURU_CENTER } from '@/lib/maps';
import { Icon } from '@/components/ui/Icon';

interface MapSectionProps {
  places?: Array<{
    id: string;
    name: string;
    slug: string;
    latitude: number;
    longitude: number;
    category: string;
  }>;
}

export function MapSection({ places = [] }: MapSectionProps) {
  return (
    <section className="relative w-full overflow-hidden bg-[#090f0e] py-space-2xl text-on-surface">
      <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 items-center gap-space-lg px-margin md:px-margin-tablet lg:grid-cols-12 lg:px-margin-desktop">
        {/* Left Column: Copy & Entry Points */}
        <div className="flex flex-col gap-space-md lg:col-span-5">
          <p className="font-label-technical text-label-technical text-primary-fixed uppercase tracking-widest">
            Explore on a map
          </p>
          <h2 className="font-headline-xl text-headline-xl text-on-surface">
            See how close adventure really is.
          </h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant">
            Browse destinations around Bengaluru on the interactive map. Filter by distance,
            category and difficulty, then open any place for its details and sources.
          </p>

          {/* Entry Point */}
          <div className="flex items-center gap-2 pt-2">
            <Link
              href="/explore"
              className="flex items-center gap-2 rounded-full bg-primary-container px-4 py-2 font-label-technical text-label-technical font-semibold text-on-primary-container shadow-lg transition-colors hover:bg-primary"
            >
              <Icon name="map" size={16} />
              Open Interactive Map
            </Link>
          </div>

          {/* What the interactive map offers (descriptive, no fabricated metrics) */}
          <div className="grid grid-cols-3 gap-4 border-t border-outline-variant/30 pt-space-md">
            <div className="flex flex-col gap-1">
              <div className="mb-1 flex h-10 w-10 items-center justify-center rounded-full bg-surface-container text-primary-container">
                <Icon name="search" size={20} />
              </div>
              <span className="font-title-md text-title-md font-bold text-on-surface">Search</span>
              <span className="font-label-technical text-label-technical text-outline uppercase">
                By distance
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <div className="mb-1 flex h-10 w-10 items-center justify-center rounded-full bg-surface-container text-primary-container">
                <Icon name="filter" size={20} />
              </div>
              <span className="font-title-md text-title-md font-bold text-on-surface">Filter</span>
              <span className="font-label-technical text-label-technical text-outline uppercase">
                Category
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <div className="mb-1 flex h-10 w-10 items-center justify-center rounded-full bg-surface-container text-primary-container">
                <Icon name="layers" size={20} />
              </div>
              <span className="font-title-md text-title-md font-bold text-on-surface">Map</span>
              <span className="font-label-technical text-label-technical text-outline uppercase">
                And list
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Static Map Preview (not an interactive map) */}
        <div className="lg:col-span-7">
          <div className="relative flex h-[520px] flex-col justify-between overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface-container-low p-6 shadow-2xl">
            {/* Map Background - stylized preview */}
            <div className="absolute inset-0 -z-0 flex items-center justify-center bg-surface-container-lowest">
              <div className="relative h-full w-full">
                {/* Grid pattern */}
                <div
                  className="absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      'linear-gradient(rgba(199, 232, 91, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(199, 232, 91, 0.1) 1px, transparent 1px)',
                    backgroundSize: '40px 40px',
                  }}
                />
                {/* Route lines */}
                <svg
                  className="absolute inset-0 h-full w-full stroke-primary-container/20"
                  viewBox="0 0 800 600"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="M400 320 Q410 220 440 120" strokeDasharray="4,4" strokeWidth="2" />
                  <path d="M400 320 Q480 250 560 160" strokeDasharray="4,4" strokeWidth="2" />
                  <path d="M400 320 Q280 310 180 300" strokeDasharray="4,4" strokeWidth="2" />
                  <path d="M400 320 Q290 420 220 490" strokeDasharray="4,4" strokeWidth="2" />
                  <circle cx="400" cy="320" r="80" opacity="0.4" stroke="currentColor" strokeWidth="0.75" />
                  <circle cx="400" cy="320" r="160" opacity="0.3" stroke="currentColor" strokeWidth="0.75" />
                  <circle cx="400" cy="320" r="240" opacity="0.2" stroke="currentColor" strokeWidth="0.75" />
                </svg>

                {/* Center: Bengaluru */}
                <div className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-container shadow-[0_0_16px_rgba(199,232,91,0.6)]">
                    <div className="h-2 w-2 rounded-full bg-surface-container-lowest" />
                  </div>
                  <span className="mt-1 rounded bg-surface-container-lowest/90 px-2 py-0.5 font-label-technical text-label-technical text-on-surface">
                    Bengaluru
                  </span>
                </div>

                {/* Real featured places, if any. No invented fallback markers. */}
                {places.slice(0, 5).map((place, i) => {
                  const positions = [
                    { left: '55%', top: '18%' },
                    { left: '70%', top: '24%' },
                    { left: '20%', top: '48%' },
                    { left: '26%', top: '78%' },
                    { left: '45%', top: '35%' },
                  ];
                  const pos = positions[i % positions.length];
                  return (
                    <Link
                      key={place.id}
                      href={`/places/${place.slug}`}
                      className="group absolute flex items-center gap-2"
                      style={{ left: pos.left, top: pos.top }}
                    >
                      <div className="h-4 w-4 rounded-full bg-primary-container ring-4 ring-primary-container/30" />
                      <div className="rounded-lg bg-surface-container/95 p-2 shadow-xl backdrop-blur-sm transition-transform group-hover:scale-105">
                        <span className="block font-title-md text-title-md font-bold text-primary-container">
                          {place.name}
                        </span>
                        <span className="font-label-technical text-label-technical text-xs text-on-surface-variant">
                          {place.category}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Top Header Bar — static preview label, no inert controls */}
            <div className="relative z-10 flex items-center">
              <div className="flex items-center gap-2 rounded-full border border-outline-variant/30 bg-surface-container-lowest/80 px-3.5 py-1.5 backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-primary-container" />
                <span className="font-label-technical text-label-technical text-on-surface uppercase">
                  Static Preview • Bengaluru Region
                </span>
              </div>
            </div>

            {/* Bottom Information Bar */}
            <div className="relative z-10 flex flex-col gap-2 rounded-xl border border-outline-variant/20 bg-surface-container-lowest/80 p-3 text-xs text-on-surface-variant backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
              <span className="font-label-technical text-label-technical">
                Centre: {BENGALURU_CENTER.latitude}° N, {BENGALURU_CENTER.longitude}° E
              </span>
              <Link
                href="/explore"
                className="font-label-technical text-label-technical text-primary transition-colors hover:underline"
              >
                This is not the live map — open Explore for the interactive version.
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
