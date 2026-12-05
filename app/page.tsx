// Homepage - Server Component (force dynamic to avoid static generation with DB calls)
import { Metadata } from 'next';
import { HeroSection } from '@/components/home/HeroSection';
import { CategoryExplorer } from '@/components/home/CategoryExplorer';
import { FeaturedPlaces } from '@/components/home/FeaturedPlaces';
import { MapSection } from '@/components/home/MapSection';
import { JourneyInspiration } from '@/components/home/JourneyInspiration';
import { CommunityStories } from '@/components/home/CommunityStories';
import { CTASection } from '@/components/home/CTASection';
import { Footer } from '@/components/layout/Footer';
import { placeService } from '@/features/places/services';
import type { NearbyPlace } from '@/features/places/nearby';

export const metadata: Metadata = {
  title: 'Bengaluru Outdoor Explorer',
  description:
    'The living outdoor map of Bengaluru. Discover treks, waterfalls, hills, forts, and hidden gems within 50 km of Bengaluru. Structured place data, source references, and map-first exploration.',
};

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  // The homepage must stay renderable when the database is unavailable:
  // load featured places and category counts defensively and fall back to empty state.
  let featuredPlaces: NearbyPlace[] = [];
  let categoryCounts: Record<string, number> = {};
  let mapPlaces: Array<{
    id: string;
    name: string;
    slug: string;
    latitude: number;
    longitude: number;
    category: string;
  }> = [];

  try {
    const [featuredResult, counts] = await Promise.all([
      placeService.getFeaturedPlaces(8),
      placeService.getCategoryCounts(),
    ]);
    featuredPlaces = featuredResult.data;
    categoryCounts = counts;
    mapPlaces = featuredResult.data.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      latitude: p.latitude,
      longitude: p.longitude,
      category: p.category,
    }));
  } catch (error) {
    console.error('Failed to load homepage data:', error);
  }

  return (
    <main className="min-h-screen">
      <HeroSection featuredPlace={featuredPlaces[0]} />
      <CategoryExplorer categoryCounts={categoryCounts} />
      <FeaturedPlaces places={featuredPlaces} />
      <MapSection places={mapPlaces} />
      <JourneyInspiration />
      <CommunityStories />
      <CTASection />
      <Footer />
    </main>
  );
}
