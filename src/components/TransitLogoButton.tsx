import { Check } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { TransitLine } from '../data/transit';
import './TransitLogoButton.css';

export function TransitLogoButton({ line, label, selected, onSelect, id, controls }: {
  line: TransitLine;
  label: string;
  selected: boolean;
  onSelect: (line: TransitLine) => void;
  id?: string;
  controls?: string;
}) {
  return (
    <button id={id} type="button" className="rail-logo-button ui-motion-action"
      style={{ '--rail-color': line.color } as CSSProperties}
      aria-pressed={selected}
      aria-controls={controls}
      onClick={() => onSelect(line)}
    >
      <span aria-hidden="true" className="rail-logo-disc">
        <span className="rail-logo-img">
          <img src={`/images/transit-preview/${line.mark}.svg`} alt="" width={48} height={48}
            title={line.id === 'airport' ? 'Airport Rail Link (Bangkok) · CC BY-SA 4.0' : undefined} />
        </span>
        {selected && <span className="rail-logo-check"><Check size={12} strokeWidth={2.5} /></span>}
      </span>
      <span lang={line.id === 'airport' ? 'en' : undefined} className="rail-logo-label">{label}</span>
    </button>
  );
}
