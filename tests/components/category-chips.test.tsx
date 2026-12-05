/** @jest-environment jsdom */
// Component tests for the category chip bar — real counts only, no invented numbers.

import { render, screen, fireEvent } from '@testing-library/react';
import { CategoryChips } from '@/components/explore/CategoryChips';

describe('CategoryChips', () => {
  it('renders every category without counts when counts are unknown', () => {
    render(<CategoryChips value="" counts={null} onSelect={jest.fn()} />);

    expect(screen.getByRole('group', { name: /filter results by category/i })).toBeInTheDocument();

    const all = screen.getByRole('button', { name: 'All' });
    expect(all).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /Trek/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Waterfall/ })).toBeInTheDocument();
    // Unknown counts must not render as numbers.
    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });

  it('shows real counts and hides categories with no published places', () => {
    render(<CategoryChips value="TREK" counts={{ TREK: 2, LAKE: 0 }} onSelect={jest.fn()} />);

    const trek = screen.getByRole('button', { name: /Trek 2/ });
    expect(trek).toHaveAttribute('aria-pressed', 'true');

    // The count comes straight from the server-provided map: All = 2 + 0.
    expect(screen.getByRole('button', { name: /All 2/ })).toHaveAttribute('aria-pressed', 'false');
    // LAKE has no published places — its chip is not offered.
    expect(screen.queryByRole('button', { name: /Lake/ })).not.toBeInTheDocument();
  });

  it('reports the selected category and supports clearing it', () => {
    const onSelect = jest.fn();
    render(<CategoryChips value="" counts={null} onSelect={onSelect} />);

    fireEvent.click(screen.getByRole('button', { name: /Waterfall/ }));
    expect(onSelect).toHaveBeenLastCalledWith('WATERFALL');

    fireEvent.click(screen.getByRole('button', { name: 'All' }));
    expect(onSelect).toHaveBeenLastCalledWith('');
  });
});
