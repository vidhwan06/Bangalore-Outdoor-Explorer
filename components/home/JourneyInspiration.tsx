import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { ScenicPlaceholder } from '@/components/ui/ScenicPlaceholder';

const journeys = [
  {
    id: 'sunrise',
    eyebrow: '01 • EARLY START',
    title: 'Sunrise Spots',
    description: 'Hills and viewpoints around the city where early starts meet open skies and cooler air.',
    icon: '🌄',
    cta: 'Explore places',
    accentColor: 'text-[#c7e85b]',
  },
  {
    id: 'escapes',
    eyebrow: '02 • FULL DAY TRIP',
    title: 'One-Day Escapes',
    description: 'Destinations close enough for a day out — leave in the morning, return by evening.',
    icon: '🥾',
    cta: 'Explore places',
    accentColor: 'text-[#a5d0b4]',
  },
  {
    id: 'monsoon',
    eyebrow: '03 • SEASONAL',
    title: 'Monsoon Destinations',
    description: 'Seasonal waterfalls and green landscapes to check when the rains arrive.',
    icon: '💧',
    cta: 'Explore places',
    accentColor: 'text-[#bbeb5d]',
  },
  {
    id: 'beginner',
    eyebrow: '04 • EASY GRADIENTS',
    title: 'Beginner Friendly',
    description: 'Gentle weekend trails with modest elevation and rewarding views.',
    icon: '🌿',
    cta: 'Explore places',
    accentColor: 'text-[#a5d0b4]',
  },
];

export function JourneyInspiration() {
  return (
    <section className="w-full bg-[#F4F1E9] py-space-2xl text-[#111817]">
      <div className="mx-auto w-full max-w-[1600px] px-margin md:px-margin-tablet lg:px-margin-desktop">
        {/* Header */}
        <div className="mb-space-xl flex flex-col gap-space-md md:flex-row md:items-end md:justify-between">
          <div>
            <span className="font-label-technical text-label-technical text-[#527A62] font-semibold uppercase tracking-widest">
              Journey Inspiration
            </span>
            <h2 className="mt-1 font-headline-xl text-headline-xl text-[#111817]">
              Ways to explore
            </h2>
          </div>
          <p className="max-w-md font-body-lg text-body-lg text-[#454937]">
            Structured editorial field journals designed around specific daylight windows, seasons, and
            energy levels.
          </p>
        </div>

        {/* Journey Cards */}
        <div className="grid grid-cols-1 gap-space-md md:grid-cols-2 lg:grid-cols-4">
          {journeys.map((journey) => (
            <Link
              key={journey.id}
              href="/explore"
              className="group relative flex h-[480px] flex-col justify-end overflow-hidden rounded-2xl bg-[#111817] p-6 shadow-lg"
            >
              <ScenicPlaceholder
                className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-105"
                icon={journey.icon}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
              <div className="relative z-10 text-white">
                <span
                  className={`mb-2 block font-label-technical text-label-technical ${journey.accentColor} uppercase tracking-wider`}
                >
                  {journey.eyebrow}
                </span>
                <h3 className="font-headline-md text-headline-md text-white transition-colors group-hover:text-[#c7e85b]">
                  {journey.title}
                </h3>
                <p className="mt-2 font-body-sm text-body-sm text-[#dee4e1] line-clamp-2">
                  {journey.description}
                </p>
                <div className="mt-4 flex items-center justify-between font-label-technical text-label-technical">
                  <span>{journey.cta}</span>
                  <Icon
                    name="arrow-right"
                    size={16}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
