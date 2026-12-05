/** @jest-environment jsdom */
// Tests for the homepage FeaturedPlaces section (database-backed destination
// cards): accurate copy, distance fidelity, real links, and the empty-state
// fallback used when the database is unavailable.

import { render, screen } from '@testing-library/react';
import { FeaturedPlaces } from '@/components/home/FeaturedPlaces';
import { makeNearbyPlace } from '../fixtures/nearby-places';

describe('FeaturedPlaces', () => {
  it('renders database-provided places with links to their detail pages', () => {
    render(
      <FeaturedPlaces
        places={[makeNearbyPlace({ id: '1', name: 'Nandi Hills', slug: 'nandi-hills' })]}
      />
    );

    expect(screen.getByText('Nandi Hills')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View Nandi Hills' })).toHaveAttribute(
      'href',
      '/places/nandi-hills'
    );
  });

  it('displays trail distance on the card when available', () => {
    render(
      <FeaturedPlaces
        places={[makeNearbyPlace({ id: '1', name: 'Nandi Hills', trailDistanceKm: 8 })]}
      />
    );

    // Trail distance is shown on the card
    expect(screen.getByText(/8.*km.*trail/)).toBeInTheDocument();
  });

  it('describes the actual data (featured places near Bengaluru)', () => {
    render(<FeaturedPlaces places={[makeNearbyPlace()]} />);

    expect(
      screen.getByRole('heading', { name: 'Featured near Bengaluru' })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Iconic spots, hidden granite crags/)
    ).toBeInTheDocument();
  });

  it('renders a graceful empty state when no places are available (never fabricates data)', () => {
    render(<FeaturedPlaces places={[]} />);

    expect(
      screen.getByText('Featured destinations are temporarily unavailable.')
    ).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'View Nandi Hills' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Explore all places/ })).toHaveAttribute(
      'href',
      '/explore'
    );
  });

  it('links only to real place pages and the explore page', () => {
    render(<FeaturedPlaces places={[makeNearbyPlace({ slug: 'nandi-hills' })]} />);

    expect(document.querySelector('a[href="/explore?sort=popularity"]')).toBeNull();
    // All place links point to real detail pages
    const placeLinks = screen.getAllByRole('link', { name: /View / });
    for (const link of placeLinks) {
      expect(link).toHaveAttribute('href', expect.stringMatching(/^\/places\//));
    }
  });
});
