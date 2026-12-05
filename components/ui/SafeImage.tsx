'use client';

// Image wrapper that degrades gracefully.
//
// Any image source (including a provenance-backed photo URL stored in the
// database) can fail to load. When it does — or when there is no source at
// all — the supplied fallback is rendered instead of a broken-image icon.

import { useState, type ImgHTMLAttributes, type ReactNode } from 'react';

export interface SafeImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> {
  src?: string | null;
  alt: string;
  fallback: ReactNode;
}

export function SafeImage({ src, alt, fallback, ...imgProps }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return <>{fallback}</>;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- sources are DB-provided URLs, not build-time assets
    <img src={src} alt={alt} onError={() => setFailed(true)} {...imgProps} />
  );
}
