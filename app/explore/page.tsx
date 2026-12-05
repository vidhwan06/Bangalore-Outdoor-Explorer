// /explore — outdoor discovery page (Phase 2A)
// Server component: handles metadata, URL params and real category counts,
// delegates rendering to the client container.

import { Metadata } from 'next';
import { ExploreDiscovery } from '@/components/explore/ExploreDiscovery';
import { placeService } from '@/features/places/services';
import { normalizeSearchQuery } from '@/features/places/discovery';
import { placeCategorySchema, type PlaceCategory } from '@/lib/validation/schemas';

export const metadata: Metadata = {
  title: 'Explore',
  description:
    'Discover treks, hills, waterfalls, lakes and hidden gems around Bengaluru. Search outdoor places by location, radius, category and difficulty.',
};

// The page performs a (defensive) database read for the header/chip counts —
// same rationale as the homepage: never prerender against the database.
export const dynamic = 'force-dynamic';

interface ExplorePageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

/** Reads /explore?category=trek style params from the homepage links. */
function readInitialCategory(raw: string | string[] | undefined): PlaceCategory | undefined {
  if (typeof raw !== 'string') return undefined;
  const parsed = placeCategorySchema.safeParse(raw.toUpperCase());
  return parsed.success ? parsed.data : undefined;
}

/** Reads the free-text query handed off from the homepage search (/explore?q=...). */
function readInitialQuery(raw: string | string[] | undefined): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const normalized = normalizeSearchQuery(raw);
  return normalized.length > 0 ? normalized : undefined;
}

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const resolvedSearchParams = await searchParams;
  // Real published-place counts for the header metrics and category chips.
  // On failure the counts are unknown (null) and the UI omits numeric claims
  // instead of showing stale numbers.
  const categoryCounts = await placeService.getCategoryCounts().catch(() => null);

  return (
    <ExploreDiscovery
      initialCategory={readInitialCategory(resolvedSearchParams.category)}
      initialQuery={readInitialQuery(resolvedSearchParams.q)}
      categoryCounts={categoryCounts}
    />
  );
}
