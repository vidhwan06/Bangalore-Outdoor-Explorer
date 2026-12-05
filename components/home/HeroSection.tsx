'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import type { NearbyPlace } from '@/features/places/nearby';
import { PLACE_CATEGORY_ICONS } from '@/features/places/discovery';
import { Icon } from '@/components/ui/Icon';
import { SafeImage } from '@/components/ui/SafeImage';
import { ScenicPlaceholder } from '@/components/ui/ScenicPlaceholder';

interface HeroSectionProps {
  featuredPlace?: NearbyPlace | null;
}

export function HeroSection({ featuredPlace }: HeroSectionProps) {
  const bgRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // Only real, provided values are shown. No distance/drive/elevation
  // placeholder is invented when the database has no featured place.
  const distanceKm =
    featuredPlace?.distanceKm ??
    (featuredPlace ? featuredPlace.distanceMeters / 1000 : null);
  const stats = [
    typeof distanceKm === 'number' && Number.isFinite(distanceKm)
      ? { label: 'Distance', value: `${Math.round(distanceKm)} km` }
      : null,
    featuredPlace?.trailDistanceKm
      ? { label: 'Trail', value: `${featuredPlace.trailDistanceKm} km` }
      : null,
    featuredPlace?.elevationM
      ? { label: 'Elevation', value: `${featuredPlace.elevationM.toLocaleString()} m` }
      : null,
  ].filter((stat): stat is { label: string; value: string } => stat !== null);

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.pageYOffset;
      if (bgRef.current && scrolled < 900) {
        bgRef.current.style.transform = `translateY(${scrolled * 0.28}px) scale(${1 + scrolled * 0.00015})`;
      }
      if (cardRef.current && scrolled < 900) {
        cardRef.current.style.transform = `translateY(${scrolled * 0.12}px)`;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <section className="relative -mt-20 flex min-h-[88vh] w-full flex-col justify-between overflow-hidden pt-28 pb-14 lg:min-h-[92vh]">
      {/* Background */}
      <div ref={bgRef} className="hero-bg-anim absolute inset-0 origin-center will-change-transform">
        <ScenicPlaceholder className="absolute inset-0 h-full w-full" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to right, rgba(11, 17, 16, 0.82) 0%, rgba(11, 17, 16, 0.4) 50%, rgba(11, 17, 16, 0.15) 100%), linear-gradient(to bottom, transparent 65%, #0f1513 100%)',
          }}
        />
      </div>

      {/* Topographic contour watermark */}
      <svg
        className="absolute top-1/4 right-6 -z-10 hidden h-[600px] w-[600px] text-primary-container opacity-10 lg:block"
        viewBox="0 0 400 400"
        fill="none"
        stroke="currentColor"
        aria-hidden="true"
      >
        <path d="M50 200 C80 150, 160 160, 200 120 C240 80, 320 90, 370 140" strokeWidth="0.8" />
        <path d="M40 230 C80 190, 150 190, 200 160 C250 130, 330 130, 380 190" strokeWidth="0.8" />
        <path d="M30 260 C70 230, 150 220, 210 200 C270 180, 340 180, 390 240" strokeWidth="0.8" />
        <path d="M60 290 C100 270, 170 260, 220 250 C270 240, 330 230, 370 280" strokeWidth="0.8" />
        <circle cx="210" cy="200" r="3" fill="currentColor" />
      </svg>

      {/* Content */}
      <div className="relative z-10 mx-auto grid w-full max-w-[1600px] grid-cols-1 items-center gap-space-lg px-margin md:px-margin-tablet lg:grid-cols-12 lg:px-margin-desktop">
        {/* Left Column */}
        <div className="flex flex-col gap-space-md lg:col-span-7">
          {/* Eyebrow */}
          <div className="anim-d1 flex items-center gap-space-xs">
            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-primary-container" />
            <p className="font-label-technical text-label-technical text-primary-fixed uppercase tracking-[0.2em]">
              Nature Nearby
            </p>
          </div>

          {/* Headline */}
          <h1 className="anim-d2 font-display-hero max-w-2xl text-headline-xl leading-[1.05] tracking-tight text-on-surface md:text-display-hero">
            Discover the outdoors around{' '}
            <span className="text-[#c7e85b] italic font-normal">Bengaluru</span>
          </h1>

          {/* Subcopy */}
          <p className="anim-d3 max-w-xl font-body-lg text-body-lg leading-relaxed text-on-surface-variant">
            Hikes, lakes, waterfalls, viewpoints and more — curated places, real information, and
            everything you need to plan your next outing.
          </p>

          {/* Search Capsule */}
          <form
            action="/explore"
            className="anim-d4 mt-space-xs flex w-full max-w-2xl items-center justify-between rounded-full border border-outline-variant/30 bg-surface-container/85 p-2 pl-6 shadow-[0_12px_40px_rgba(0,0,0,0.55)] backdrop-blur-xl"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <Icon name="search" className="text-secondary" />
              <input
                type="text"
                name="q"
                placeholder="Search for places, trails, lakes, waterfalls..."
                className="w-full bg-transparent font-body-md text-body-md text-on-surface placeholder:text-outline focus:outline-none"
                aria-label="Search for places"
              />
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Link
                href="/explore"
                className="hidden items-center gap-1 rounded-full bg-surface-container-high px-3 py-1.5 font-label-technical text-label-technical text-on-surface transition-colors hover:text-primary sm:inline-flex"
              >
                <Icon name="sliders" size={16} />
                Filter
              </Link>
              <button
                type="submit"
                className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-container text-on-primary-container transition-all hover:bg-primary hover:shadow-[0_0_20px_rgba(199,232,91,0.35)]"
                aria-label="Search"
              >
                <Icon name="arrow-right" size={20} />
              </button>
            </div>
          </form>

          {/* Popular Pills */}
          <div className="anim-d5 flex flex-wrap items-center gap-2 pt-space-xs text-on-surface-variant">
            <span className="font-label-technical text-label-technical text-outline uppercase tracking-wider">
              Popular:
            </span>
            {['Nandi Hills', 'Skandagiri', 'Savandurga', 'Makalidurga'].map((name) => (
              <Link
                key={name}
                href={`/explore?q=${encodeURIComponent(name)}`}
                className="rounded-full border border-outline-variant/20 bg-surface-container/70 px-3 py-1 font-body-sm text-body-sm transition-colors hover:border-primary-container/40 hover:bg-surface-container-high hover:text-primary"
              >
                {name}
              </Link>
            ))}
          </div>
        </div>

        {/* Right Column: Floating Destination Card */}
        <div className="flex justify-end lg:col-span-5">
          <div
            ref={cardRef}
            className="card-float anim-card group relative w-full max-w-md overflow-hidden rounded-2xl border border-outline-variant/30 bg-surface-container/75 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.6)] backdrop-blur-2xl"
          >
            <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-primary-container/10 blur-3xl" />

            {/* Card Header */}
            <div className="flex items-center justify-between pb-4">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 animate-ping rounded-full bg-primary-container" />
                <span className="font-label-technical text-label-technical text-primary tracking-widest uppercase">
                  {featuredPlace ? 'Nearby Destination' : 'Explore'}
                </span>
              </div>
              <Link
                href={featuredPlace ? `/places/${featuredPlace.slug}` : '/explore'}
                className="rounded-full bg-secondary-container/60 px-2.5 py-1 font-label-technical text-label-technical text-secondary transition-colors hover:bg-secondary-container"
              >
                {featuredPlace ? 'View Details' : 'Browse places'}
              </Link>
            </div>

            {/* Card Image — a real stored photo when one exists, otherwise an
                explicitly neutral illustration (never a stock photo presented
                as this destination). */}
            <div className="relative mb-4 h-52 overflow-hidden rounded-xl">
              <SafeImage
                src={featuredPlace?.primaryPhotoUrl}
                alt={featuredPlace?.primaryPhotoUrl ? featuredPlace.name : ''}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                loading="lazy"
                fallback={
                  <ScenicPlaceholder
                    className="absolute inset-0"
                    icon={featuredPlace ? PLACE_CATEGORY_ICONS[featuredPlace.category] : '🌿'}
                  />
                }
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest/90 via-surface-container-lowest/30 to-transparent" />
              <div className="absolute right-3 bottom-3 left-3 flex items-end justify-between">
                <div>
                  <span className="font-label-technical text-label-technical text-primary-fixed uppercase tracking-wider">
                    {featuredPlace ? 'Featured destination' : "Bengaluru's outdoors"}
                  </span>
                  <h3 className="font-headline-md text-headline-md text-on-surface">
                    {featuredPlace?.name ?? 'Find your next outing'}
                  </h3>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-container text-on-primary-container transition-transform group-hover:translate-x-1">
                  <Icon name="arrow-up-right" size={16} />
                </div>
              </div>
            </div>

            {/* Facts grid — rendered only from fields the API actually supplied. */}
            {stats.length > 0 && (
              <div
                className="grid gap-2 rounded-xl border border-outline-variant/15 bg-surface-container-lowest/60 px-4 py-3 text-center"
                style={{ gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))` }}
              >
                {stats.map((stat) => (
                  <div key={stat.label}>
                    <span className="block font-label-technical text-label-technical text-outline uppercase">
                      {stat.label}
                    </span>
                    <span className="font-title-md text-title-md font-semibold text-on-surface">
                      {stat.value}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Description */}
            <p className="pt-3 font-body-sm text-body-sm text-on-surface-variant line-clamp-2">
              {featuredPlace?.shortDescription ??
                'Browse published destinations around Bengaluru, each with its own sources and location details.'}
            </p>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="relative z-10 flex flex-col items-center justify-center gap-2 pt-space-sm">
        <span className="font-label-technical text-label-technical text-outline uppercase tracking-[0.25em]">
          Scroll to explore
        </span>
        <div className="flex h-9 w-5 items-start justify-center rounded-full border border-outline-variant/30 bg-surface-container-high/60 p-1">
          <div className="h-2 w-1.5 animate-bounce rounded-full bg-primary-container" />
        </div>
      </div>
    </section>
  );
}
