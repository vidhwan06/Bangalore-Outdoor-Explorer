/** @jest-environment jsdom */
// Metric accuracy tests for the discovery header: every number shown must be
// derived from real input (server counts / MAX_RADIUS_METERS) — and omitted
// entirely when the counts are unknown.

import { render, screen } from '@testing-library/react';
import { DiscoveryHeader } from '@/components/explore/DiscoveryHeader';
import { MAX_RADIUS_METERS } from '@/features/places/discovery';

describe('DiscoveryHeader — metric accuracy', () => {
  it('derives totals from the provided category counts', () => {
    render(<DiscoveryHeader counts={{ TREK: 5, LAKE: 3, CAVE: 0 }} />);

    // Published places = sum of all counts (5 + 3 + 0).
    expect(screen.getByText('8 Published Places')).toBeInTheDocument();
    expect(screen.getByText('8')).toBeInTheDocument();
    // Categories = count of categories with at least one published place (CAVE is 0).
    expect(screen.getByText('2')).toBeInTheDocument();

    // Max radius comes from the shared discovery constant, not a literal.
    expect(screen.getByText(`${Math.round(MAX_RADIUS_METERS / 1000)} KM`)).toBeInTheDocument();
  });

  it('omits numeric claims when counts are unknown', () => {
    render(<DiscoveryHeader counts={null} />);

    expect(screen.queryByText(/Published Places/)).not.toBeInTheDocument();
    expect(screen.queryByText('Places')).not.toBeInTheDocument();
    expect(screen.queryByText('Categories')).not.toBeInTheDocument();

    // Config-derived radius is always known and still shown.
    expect(screen.getByText('Max Radius')).toBeInTheDocument();
    expect(screen.getByText(`${Math.round(MAX_RADIUS_METERS / 1000)} KM`)).toBeInTheDocument();
  });

  it('never labels places as verified in the status chip', () => {
    render(<DiscoveryHeader counts={{ TREK: 8 }} />);

    expect(screen.queryByText(/Verified Places/i)).not.toBeInTheDocument();
    expect(screen.getByText('8 Published Places')).toBeInTheDocument();
  });
});
