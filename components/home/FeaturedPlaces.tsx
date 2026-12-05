import Link from 'next/link';
import type { NearbyPlace } from '@/features/places/nearby';
import { cn } from '@/lib/utils';
import { Icon } from '@/components/ui/Icon';
import { SafeImage } from '@/components/ui/SafeImage';
import { ScenicPlaceholder } from '@/components/ui/ScenicPlaceholder';

interface FeaturedPlacesProps {
  places: NearbyPlace[];
}

const difficultyLabel: Record<number, string> = {
  1: 'Easy',
  2: 'Easy',
  3: 'Challenging',
  4: 'Strenuous',
  5: 'Strenuous',
};

const difficultyColor: Record<number, string> = {
  1: 'bg-[#2a513b] text-[#efffb6]',
  2: 'bg-[#2a513b] text-[#efffb6]',
  3: 'bg-[#111817]/80 text-white',
  4: 'bg-[#93000a] text-white',
  5: 'bg-[#93000a] text-white',
};

const categoryGradients: Record<string, string> = {
  TREK: 'from-emerald-900/80 to-emerald-950/40',
  HIKE: 'from-teal-900/80 to-teal-950/40',
  WATERFALL: 'from-cyan-900/80 to-cyan-950/40',
  LAKE: 'from-blue-900/80 to-blue-950/40',
  MOUNTAIN: 'from-stone-800/80 to-stone-900/40',
  FOREST: 'from-green-900/80 to-green-950/40',
  CAVE: 'from-stone-800/80 to-stone-900/40',
  FORT: 'from-amber-900/80 to-amber-950/40',
  VIEWPOINT: 'from-yellow-900/80 to-yellow-950/40',
  CAMPING: 'from-orange-900/80 to-orange-950/40',
  CYCLING: 'from-violet-900/80 to-violet-950/40',
  SCENIC_DRIVE: 'from-pink-900/80 to-pink-950/40',
  HIDDEN_GEM: 'from-purple-900/80 to-purple-950/40',
};

export function FeaturedPlaces({ places }: FeaturedPlacesProps) {
  // Keep the grid from leaving a mostly empty row when only a few places are
  // published (the homepage can legitimately return one or two records).
  const gridColumns =
    places.length >= 4
      ? 'sm:grid-cols-2 lg:grid-cols-4'
      : places.length === 3
        ? 'sm:grid-cols-2 lg:grid-cols-3'
        : places.length === 2
          ? 'sm:grid-cols-2'
          : '';

  return (
    <section className="w-full bg-[#F8F7F2] py-space-2xl text-[#111817]">
      <div className="mx-auto w-full max-w-[1600px] px-margin md:px-margin-tablet lg:px-margin-desktop">
        {/* Header */}
        <div className="mb-space-xl flex flex-col gap-space-md md:flex-row md:items-end md:justify-between">
          <div>
            <span className="font-label-technical text-label-technical text-[#527A62] font-semibold uppercase tracking-widest">
              Handpicked for you
            </span>
            <h2 className="mt-1 font-headline-xl text-headline-xl text-[#111817]">
              Featured near Bengaluru
            </h2>
          </div>
          <p className="max-w-md font-body-lg text-body-lg text-[#454937]">
            Iconic spots, hidden granite crags, and local perimeter favourites — drawn from
            published place records and their cited sources.
          </p>
        </div>

        {/* Cards Grid */}
        {places.length === 0 ? (
          <div className="rounded-xl border border-[#EAE7DD] bg-white p-8 text-center">
            <p className="text-sm text-[#454937]">Featured destinations are temporarily unavailable.</p>
            <Link
              href="/explore"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#111817] px-6 py-3 font-title-md text-title-md font-semibold text-white transition-colors hover:bg-[#2a513b]"
            >
              Explore all places
              <Icon name="arrow-right" size={16} />
            </Link>
          </div>
        ) : (
          <div className={cn('grid grid-cols-1 gap-space-md', gridColumns)}>
            {places.map((place) => {
              const gradient = categoryGradients[place.category] ?? 'from-stone-800/80 to-stone-900/40';
              return (
                <article
                  key={place.id}
                  className="group flex flex-col overflow-hidden rounded-xl bg-white shadow-lg transition-all duration-300 hover:shadow-2xl"
                >
                  {/* Image */}
                  <div className="relative h-52 overflow-hidden">
                    <div
                      className={cn(
                        'absolute inset-0 bg-gradient-to-br',
                        gradient
                      )}
                    />
                    <SafeImage
                      src={place.primaryPhotoUrl}
                      alt={place.primaryPhotoUrl ? place.name : ''}
                      className="relative h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                      fallback={
                        <ScenicPlaceholder
                          className="absolute inset-0"
                          icon={place.name.charAt(0)}
                        />
                      }
                    />
                    {/* Difficulty Badge */}
                    {place.difficulty && (
                      <div className="absolute top-3 left-3">
                        <span
                          className={cn(
                            'rounded-full px-3 py-1 font-label-technical text-label-technical',
                            difficultyColor[place.difficulty]
                          )}
                        >
                          {difficultyLabel[place.difficulty]}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="mb-1 flex items-center gap-2 font-label-technical text-[#527A62] text-xs uppercase tracking-wider">
                        {place.distanceKm && (
                          <span>{Math.round(place.distanceKm)} km</span>
                        )}
                        {place.distanceKm && place.trailDistanceKm && <span>•</span>}
                        {place.trailDistanceKm && <span>{place.trailDistanceKm}km trail</span>}
                      </div>
                      <h3 className="font-headline-md text-headline-md text-[#111817] transition-colors group-hover:text-[#2a513b]">
                        {place.name}
                      </h3>
                      <p className="mt-2 font-body-sm text-body-sm text-[#454937] line-clamp-2">
                        {place.shortDescription}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-[#EAE7DD] pt-5">
                      <span className="font-label-technical text-label-technical text-[#111817] font-semibold">
                        {place.elevationM ? `${place.elevationM.toLocaleString()} m Elevation` : place.category}
                      </span>
                      <Link
                        href={`/places/${place.slug}`}
                        aria-label={`View ${place.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111817] text-white transition-colors group-hover:bg-[#527A62]"
                      >
                        <Icon name="arrow-right" size={16} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
