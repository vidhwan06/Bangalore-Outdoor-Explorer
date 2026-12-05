// Neutral, locally rendered scenic placeholder.
//
// Used wherever a destination photo is not available (or must not be implied
// to be a real photo). It is pure CSS/SVG — no remote request, no stock image,
// and no false claim that it depicts a specific place.

import { cn } from '@/lib/utils';

export interface ScenicPlaceholderProps {
  className?: string;
  /** Optional category glyph rendered as a quiet watermark. */
  icon?: string;
}

export function ScenicPlaceholder({ className, icon }: ScenicPlaceholderProps) {
  return (
    <div
      aria-hidden="true"
      className={cn('relative overflow-hidden bg-surface-canvas', className)}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 18% 18%, rgba(199,232,91,0.22), transparent 52%),' +
            'radial-gradient(circle at 82% 8%, rgba(46,91,72,0.65), transparent 58%),' +
            'linear-gradient(155deg, #17211f 0%, #0b1110 72%)',
        }}
      />
      <svg
        className="absolute inset-0 h-full w-full text-primary-container/25"
        viewBox="0 0 400 240"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        preserveAspectRatio="none"
      >
        <path d="M-20 190 C60 155, 120 175, 190 140 C260 105, 330 120, 420 80" />
        <path d="M-20 210 C70 178, 130 196, 205 162 C280 128, 345 142, 420 108" />
        <path d="M-20 230 C80 200, 145 216, 220 184 C295 152, 355 166, 420 136" />
        <path d="M-20 170 C50 138, 110 152, 175 118 C240 84, 310 96, 420 58" />
        <circle cx="292" cy="112" r="4" className="fill-primary-container/40" stroke="none" />
      </svg>
      {icon && (
        <span className="absolute inset-0 flex items-center justify-center text-4xl opacity-70 drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]">
          {icon}
        </span>
      )}
    </div>
  );
}
