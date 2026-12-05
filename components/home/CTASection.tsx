import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { ScenicPlaceholder } from '@/components/ui/ScenicPlaceholder';

export function CTASection() {
  return (
    <section className="relative flex min-h-[580px] w-full items-center justify-center overflow-hidden py-space-2xl">
      {/* Background */}
      <ScenicPlaceholder className="absolute inset-0 -z-20 scale-105" />
      <div className="absolute inset-0 -z-10 bg-surface-container-lowest/80 backdrop-blur-[2px]" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-surface-container-low via-transparent to-surface-container-lowest" />

      {/* Content */}
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-space-md px-margin text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary-container/30 bg-primary-container/20 px-3 py-1 font-label-technical text-label-technical text-primary uppercase tracking-widest">
          <Icon name="navigation" size={16} />
          Start Wayfinding Today
        </div>
        <h2 className="font-headline-xl text-headline-xl leading-tight tracking-tight text-on-surface md:text-display-hero">
          Your next adventure is <span className="text-primary-container italic">closer</span> than
          you think.
        </h2>
        <p className="font-headline-sm text-headline-sm text-secondary italic">Explore. Plan. Go outside.</p>
        <p className="max-w-lg font-body-lg text-body-lg text-on-surface-variant">
          Explore published destinations around Bengaluru, with sources and the practical details
          recorded for each place.
        </p>
        <div className="mt-space-sm flex flex-col items-center gap-space-sm sm:flex-row">
          <Link
            href="/explore"
            className="flex h-12 items-center justify-center gap-2 rounded bg-primary-container px-8 font-title-md text-title-md font-bold text-on-primary-container transition-all hover:bg-primary hover:shadow-[0_0_24px_rgba(199,232,91,0.35)]"
          >
            Get Started
            <Icon name="arrow-right" size={16} />
          </Link>
          <Link
            href="/explore"
            className="flex h-12 items-center justify-center rounded border border-outline-variant/30 bg-surface-container/60 px-8 font-title-md text-title-md font-semibold text-on-surface backdrop-blur-md transition-colors hover:bg-surface-container"
          >
            Explore Places
          </Link>
        </div>
      </div>
    </section>
  );
}
