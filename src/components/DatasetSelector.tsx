import { Pencil } from 'lucide-react';
import { DATASETS, type DatasetName } from '../engine/datasets';

export type DatasetChoice = DatasetName | 'custom';

interface Props {
  value: DatasetChoice;
  onChange: (d: DatasetChoice) => void;
  label?: string;
  className?: string;
  includeMultiClass?: boolean;
  allowCustom?: boolean;
}

// Themed segmented control for picking a synthetic dataset (optionally a hand-drawn "Custom" one).
// Binary-only surfaces leave `includeMultiClass` off so 3-class sets are hidden.
export default function DatasetSelector({
  value,
  onChange,
  label = 'Dataset',
  className = '',
  includeMultiClass = false,
  allowCustom = false,
}: Props) {
  const entries = Object.entries(DATASETS).filter(([, ds]) => includeMultiClass || ds.classes === 2);
  const cls = (active: boolean) =>
    `px-3 py-1.5 rounded-sm text-xs font-medium transition-all ${
      active ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink hover:bg-line/60 border border-line'
    }`;

  return (
    <div className={className}>
      {label && <div className="caption mb-2">{label}</div>}
      <div className="flex flex-wrap gap-1">
        {entries.map(([key, ds]) => (
          <button key={key} onClick={() => onChange(key as DatasetName)} aria-pressed={value === key} className={cls(value === key)}>
            {ds.icon} {ds.name}
          </button>
        ))}
        {allowCustom && (
          <button
            onClick={() => onChange('custom')}
            aria-pressed={value === 'custom'}
            className={`${cls(value === 'custom')} flex items-center gap-1`}
          >
            <Pencil size={11} /> Custom
          </button>
        )}
      </div>
    </div>
  );
}
