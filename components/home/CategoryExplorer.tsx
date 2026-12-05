import Link from 'next/link';
import type { PlaceCategory } from '@/lib/validation/schemas';
import { PLACE_CATEGORY_ICONS } from '@/features/places/discovery';
import { Icon } from '@/components/ui/Icon';
import { ScenicPlaceholder } from '@/components/ui/ScenicPlaceholder';

interface CategoryExplorerProps {
  categoryCounts: Record<string, number>;
}

interface CategoryCard {
  key: string;
  label: string;
  description: string;
  cta: string;
  category: PlaceCategory;
  badgeColor: string;
  hoverRing: string;
}

const categories: CategoryCard[] = [
  {
    key: 'trek',
    label: 'Trekking',
    description: 'Ridge hikes, pre-dawn cloud walks & granite boulders.',
    cta: 'View peaks',
    category: 'TREK',
    badgeColor: 'bg-primary-container text-on-primary-container',
    hoverRing: 'hover:ring-primary-container/40',
  },
  {
    key: 'waterfall',
    label: 'Waterfalls',
    description: 'Monsoon cascades, hidden gorges and natural plunge pools.',
    cta: 'Find streams',
    category: 'WATERFALL',
    badgeColor: 'bg-secondary-container text-secondary',
    hoverRing: 'hover:ring-secondary/40',
  },
  {
    key: 'lake',
    label: 'Lakes',
    description: 'Glassy waters, tranquil shoreline camps, and bird wetlands.',
    cta: 'Explore shores',
    category: 'LAKE',
    badgeColor: 'bg-surface-container-high text-on-surface-variant',
    hoverRing: 'hover:ring-primary-container/40',
  },
  {
    key: 'viewpoint',
    label: 'Viewpoints',
    description: '360-degree summits, dramatic fortress drops, sunset lookouts.',
    cta: 'See lookouts',
    category: 'VIEWPOINT',
    badgeColor: 'bg-tertiary-container text-on-tertiary-container',
    hoverRing: 'hover:ring-tertiary-container/40',
  },
  {
    key: 'cycling',
    label: 'Cycling',
    description: 'Rustic gravel loops, elevation rollers, and tranquil tarmac.',
    cta: 'View loops',
    category: 'CYCLING',
    badgeColor: 'bg-secondary-container text-secondary',
    hoverRing: 'hover:ring-secondary/40',
  },
];

export function CategoryExplorer({ categoryCounts }: CategoryExplorerProps) {
  return (
    <section className="w-full bg-surface-container-low py-space-2xl text-on-surface">
      <div className="mx-auto w-full max-w-[1600px] px-margin md:px-margin-tablet lg:px-margin-desktop">
        {/* Header */}
        <div className="mb-space-xl flex flex-col gap-space-md md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-2 font-label-technical text-label-technical text-primary uppercase tracking-widest">
              What do you want to explore?
            </p>
            <h2 className="font-headline-xl text-headline-xl text-on-surface">
              Find your type of adventure.
            </h2>
          </div>
          <p className="max-w-md font-body-lg text-body-lg text-on-surface-variant">
            From misty granite hilltops to glassy tranquil lakes, choose an experience that matches
            your weekend cadence.
          </p>
        </div>

        {/* Category Cards */}
        <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((cat) => {
            const count = categoryCounts[cat.category] ?? 0;
            return (
              <Link
                key={cat.key}
                href={`/explore?category=${cat.key}`}
                className={`group relative flex h-[420px] flex-col justify-end overflow-hidden rounded-xl bg-surface-container p-5 shadow-xl transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_12px_32px_rgba(199,232,91,0.15)] ring-1 ring-transparent ${cat.hoverRing}`}
              >
                <ScenicPlaceholder
                  className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-110"
                  icon={PLACE_CATEGORY_ICONS[cat.category]}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/40 to-transparent" />
                <div className="relative z-10">
                  <span
                    className={`mb-2 inline-block rounded-full px-2.5 py-0.5 font-label-technical text-label-technical font-semibold ${cat.badgeColor}`}
                  >
                    {count > 0 ? `${count} place${count === 1 ? '' : 's'}` : 'Explore'}
                  </span>
                  <h3 className="font-headline-md text-headline-md text-on-surface transition-colors group-hover:text-primary">
                    {cat.label}
                  </h3>
                  <p className="mt-1 font-body-sm text-body-sm text-on-surface-variant line-clamp-2">
                    {cat.description}
                  </p>
                  <div className="mt-4 flex items-center justify-between font-label-technical text-label-technical text-primary">
                    <span>{cat.cta}</span>
                    <Icon
                      name="arrow-right"
                      size={16}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
