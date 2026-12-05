// One-tap category filters for the discovery bar (Stitch category chips).
// Each chip reuses the existing `category` filter — no new API surface — and,
// when the server provided counts, shows how many published places exist per
// category. Counts are real (placeService.getCategoryCounts()); when they are
// unknown the chips render without numbers rather than inventing any.

import { cn } from '@/lib/utils';
import { PLACE_CATEGORY_ICONS, PLACE_CATEGORY_LABELS } from '@/features/places/discovery';
import type { PlaceCategory } from '@/lib/validation/schemas';

export interface CategoryChipsProps {
  /** Currently active category ('' = all categories). */
  value: string;
  /** Published-place counts per category; null/undefined = unknown. */
  counts?: Record<string, number> | null;
  /** Called with the newly selected category (or '' to clear the filter). */
  onSelect: (category: PlaceCategory | '') => void;
}

const CATEGORY_VALUES = Object.keys(PLACE_CATEGORY_LABELS) as PlaceCategory[];

export function CategoryChips({ value, counts, onSelect }: CategoryChipsProps) {
  const knownCounts = counts ?? null;
  const total = knownCounts
    ? Object.values(knownCounts).reduce((sum, count) => sum + count, 0)
    : null;
  // With known counts, hide categories that have no published places —
  // clicking those would only ever land on an empty result set.
  const categories = knownCounts
    ? CATEGORY_VALUES.filter((category) => (knownCounts[category] ?? 0) > 0)
    : CATEGORY_VALUES;

  return (
    <div
      role="group"
      aria-label="Filter results by category"
      className="mt-4 flex flex-wrap gap-2"
    >
      <Chip active={value === ''} label="All" count={total} onSelect={() => onSelect('')} />
      {categories.map((category) => (
        <Chip
          key={category}
          active={value === category}
          icon={PLACE_CATEGORY_ICONS[category]}
          label={PLACE_CATEGORY_LABELS[category]}
          count={knownCounts ? (knownCounts[category] ?? 0) : null}
          onSelect={() => onSelect(category)}
        />
      ))}
    </div>
  );
}

interface ChipProps {
  active: boolean;
  label: string;
  icon?: string;
  /** Published-place count; null = unknown → no number is shown. */
  count: number | null;
  onSelect: () => void;
}

function Chip({ active, label, icon, count, onSelect }: ChipProps) {
  const title =
    count !== null
      ? `${count} published ${count === 1 ? 'place' : 'places'}${
          label === 'All' ? '' : ' in this category'
        }`
      : undefined;

  return (
    <button
      type="button"
      aria-pressed={active}
      title={title}
      onClick={onSelect}
      className={cn(
        'flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-label-technical uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        active
          ? 'border-primary bg-primary-container font-semibold text-on-primary-container'
          : 'border-outline-variant/30 bg-surface-container font-medium text-on-surface-variant hover:border-primary/50 hover:text-on-surface'
      )}
    >
      {icon && <span aria-hidden="true">{icon}</span>}
      <span>{label}</span>
      {count !== null && (
        <span className="rounded-full bg-surface-canvas/70 px-1.5 py-0.5 text-[10px] font-bold leading-none text-primary">
          {count}
        </span>
      )}
    </button>
  );
}
