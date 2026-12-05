import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';

// Only links that resolve to a real page are listed here. The previous
// About / Community / Contribute / Feedback entries all pointed at /explore,
// which misrepresented pages that do not exist.
const footerLinks = {
  Explore: [
    { label: 'All Places', href: '/explore' },
    { label: 'Treks', href: '/explore?category=trek' },
    { label: 'Waterfalls', href: '/explore?category=waterfall' },
    { label: 'Viewpoints', href: '/explore?category=viewpoint' },
  ],
};

export function Footer() {
  return (
    <footer className="w-full bg-surface-container-lowest text-on-surface-variant">
      <div className="mx-auto w-full max-w-[1600px] px-margin pt-space-2xl pb-space-xl md:px-margin-tablet lg:px-margin-desktop">
        <div className="mb-space-2xl grid grid-cols-1 gap-space-lg md:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="flex flex-col gap-space-sm lg:col-span-4">
            <div className="flex items-center gap-space-xs">
              <span className="font-title-lg text-title-lg font-semibold text-on-surface">
                Bengaluru Outdoor
              </span>
            </div>
            <p className="font-headline-sm text-headline-sm text-secondary italic">
              Explore nature. Discover more.
            </p>
            <p className="mt-space-xs max-w-sm font-body-sm text-body-sm text-on-surface-variant">
              Structured outdoor place records for granite crags, hills, lakes and reserves across
              the Bengaluru plateau.
            </p>
            <div
              aria-hidden="true"
              className="mt-space-md flex items-center gap-space-sm text-on-surface-variant"
            >
              <Icon name="compass" size={20} />
              <Icon name="mountain" size={20} />
              <Icon name="route" size={20} />
              <Icon name="share" size={20} />
            </div>
          </div>

          {/* Link Columns */}
          <div className="flex flex-col gap-space-sm lg:col-span-4">
            <span className="font-label-technical text-label-technical text-primary uppercase tracking-widest">
              Explore
            </span>
            <ul className="grid grid-cols-2 gap-space-xs sm:grid-cols-4 lg:grid-cols-2">
              {footerLinks.Explore.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="font-body-sm text-body-sm text-on-surface-variant transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Get started */}
          <div className="flex flex-col gap-space-sm lg:col-span-4">
            <span className="font-label-technical text-label-technical text-primary uppercase tracking-widest">
              Get Started
            </span>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Find destinations around Bengaluru.
            </p>
            <Link
              href="/explore"
              className="inline-flex items-center gap-1 rounded-lg bg-primary-container px-3 py-2 font-label-technical text-label-technical font-semibold text-on-primary-container transition-colors hover:bg-primary"
            >
              <Icon name="map" size={16} />
              Explore the map
            </Link>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col items-center justify-between gap-space-sm border-t border-outline-variant/20 pt-space-md md:flex-row">
          <p className="font-body-sm text-body-sm text-outline">
            © 2026 Bengaluru Outdoor Explorer. All rights reserved.
          </p>
          <div className="flex items-center gap-space-sm">
            <span className="font-label-technical text-label-technical text-xs text-outline">
              Privacy
            </span>
            <span className="font-label-technical text-label-technical text-xs text-outline">
              Terms
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
