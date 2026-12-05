import Link from 'next/link';
import { ScenicPlaceholder } from '@/components/ui/ScenicPlaceholder';

export function CommunityStories() {
  return (
    <section className="relative w-full bg-surface-container-low py-space-2xl">
      <div className="mx-auto w-full max-w-[1600px] px-margin md:px-margin-tablet lg:px-margin-desktop">
        {/* Header */}
        <div className="mb-space-xl flex flex-col gap-space-md md:flex-row md:items-end md:justify-between">
          <div>
            <span className="font-label-technical text-label-technical text-primary-fixed uppercase tracking-widest">
              Browse by theme
            </span>
            <h2 className="mt-1 font-headline-xl text-headline-xl text-on-surface">
              More ways to explore
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <p className="hidden max-w-sm font-body-md text-body-md text-on-surface-variant sm:block">
              Jump into Explore filtered by the kind of outing you have in mind.
            </p>
            <Link
              href="/explore"
              className="shrink-0 rounded-lg bg-surface-container px-4 py-2 font-title-md text-title-md text-primary transition-colors hover:bg-surface-container-high"
            >
              Start Planning →
            </Link>
          </div>
        </div>

        {/* Asymmetric Editorial Gallery */}
        <div className="grid grid-cols-1 gap-space-md md:grid-cols-12">
          {/* Card 01: Large Feature */}
          <Link
            href="/explore"
            className="group relative flex min-h-[460px] flex-col justify-between overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface-container p-8 shadow-xl md:col-span-7"
          >
            <ScenicPlaceholder
              className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-105"
              icon="🏔️"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/60 to-surface-container-lowest/20" />
            <div className="relative z-10 flex items-center justify-between">
              <span className="rounded-full bg-surface-container-highest/80 px-3 py-1 font-label-technical text-label-technical text-primary uppercase backdrop-blur-md">
                Trekking
              </span>
              <span className="font-label-technical text-label-technical text-xs text-on-surface-variant">
                Theme
              </span>
            </div>
            <div className="relative z-10">
              <p className="mb-3 font-headline-md text-headline-md text-on-surface italic">
                Granite ridgelines, hill forts and open viewpoints around the city.
              </p>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-container font-bold text-on-primary-container">
                  BO
                </div>
                <div>
                  <span className="block font-title-md text-title-md text-on-surface">
                    Trekking places
                  </span>
                  <span className="font-label-technical text-label-technical text-xs text-on-surface-variant">
                    Open Explore filtered by trekking
                  </span>
                </div>
              </div>
            </div>
          </Link>

          {/* Card 02 & 03: Stacked Right Column */}
          <div className="flex flex-col gap-space-md md:col-span-5">
            <Link
              href="/explore?category=waterfall"
              className="group relative flex min-h-[216px] flex-col justify-between overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface-container p-6 shadow-xl"
            >
              <ScenicPlaceholder
                className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-105"
                icon="💧"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/70 to-surface-container-lowest/40" />
              <div className="relative z-10 flex items-center justify-between">
                <span className="rounded-full bg-surface-container-highest/80 px-2.5 py-0.5 font-label-technical text-label-technical text-secondary">
                  Waterfalls
                </span>
                <span className="font-label-technical text-label-technical text-xs text-on-surface-variant">
                  Seasonal
                </span>
              </div>
              <div className="relative z-10 mt-4">
                <p className="font-body-md text-body-md font-medium text-on-surface line-clamp-2">
                  Seasonal falls and wet-weather landscapes to check in the monsoon.
                </p>
                <div className="mt-3 flex items-center gap-2 font-label-technical text-label-technical text-xs text-outline">
                  <span className="font-semibold text-primary">Explore</span>
                  <span>•</span>
                  <span>Waterfalls</span>
                </div>
              </div>
            </Link>

            <Link
              href="/explore?category=viewpoint"
              className="group relative flex min-h-[216px] flex-col justify-between overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface-container p-6 shadow-xl"
            >
              <ScenicPlaceholder
                className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-105"
                icon="🌄"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/70 to-surface-container-lowest/40" />
              <div className="relative z-10 flex items-center justify-between">
                <span className="rounded-full bg-surface-container-highest/80 px-2.5 py-0.5 font-label-technical text-label-technical text-primary-fixed">
                  Viewpoints
                </span>
                <span className="font-label-technical text-label-technical text-xs text-on-surface-variant">
                  Open views
                </span>
              </div>
              <div className="relative z-10 mt-4">
                <p className="font-body-md text-body-md font-medium text-on-surface line-clamp-2">
                  Hills, ridges and lookouts with wide views.
                </p>
                <div className="mt-3 flex items-center gap-2 font-label-technical text-label-technical text-xs text-outline">
                  <span className="font-semibold text-primary">Explore</span>
                  <span>•</span>
                  <span>Viewpoints</span>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
