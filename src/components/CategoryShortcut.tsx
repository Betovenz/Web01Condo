import { Check, ChevronRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { QUICK_SHORTCUTS } from '../data/homeCategories';
import './CategoryShortcut.css';

type Category = (typeof QUICK_SHORTCUTS)[number];

const categoryColors: Record<string, readonly [accent: string, tint: string]> = {
  transit: ['#0f9e8d', '#cdf5eb'],
  rent: ['#26b67e', '#d6f8e7'],
  buy: ['#eb9f23', '#fff0cc'],
  owner: ['#229be2', '#daefff'],
  pet: ['#ef527e', '#ffe2ee'],
  ev: ['#82b82f', '#eaf8c8'],
  kitchen: ['#f17838', '#ffe6d6'],
  luxury: ['#9653ed', '#efe3ff'],
  river: ['#12a7bd', '#cff5fa'],
  yield: ['#daa41a', '#fff1be'],
  studio: ['#6866e9', '#e7e6ff'],
  'one-bedroom': ['#4b83e7', '#deecff'],
  family: ['#17a69b', '#d5f5ef'],
  pool: ['#26a3e6', '#d8f3ff'],
  coworking: ['#dc8d16', '#ffefd2'],
  garden: ['#28ae68', '#ddf6da'],
};

export function CategoryShortcut({ category, label, detail, variant = 'duo', selected, duplicate = false, onClick }: {
  category: Category;
  label: string;
  detail?: string;
  variant?: 'duo' | 'tint' | 'ring' | 'raised';
  selected?: boolean;
  duplicate?: boolean;
  onClick: () => void;
}) {
  const [accent, tint] = categoryColors[category.id];

  return (
    <button
      type="button"
      style={{ '--category-accent': accent, '--category-tint': tint } as CSSProperties}
      aria-pressed={selected}
      tabIndex={duplicate ? -1 : undefined}
      onMouseDown={duplicate ? (event) => event.preventDefault() : undefined}
      onClick={onClick}
      className={`category-option category-option--${variant}`}
    >
      <span aria-hidden="true" className="category-option-icon">
        <span className="category-option-art">{category.svg}</span>
        <span className="category-option-action">
          {selected ? <Check size={13} /> : <ChevronRight size={13} />}
        </span>
      </span>
      <span className="category-option-copy">
        <span className="category-option-label">{label}</span>
        {detail && <span className="category-option-detail">{detail}</span>}
      </span>
    </button>
  );
}
