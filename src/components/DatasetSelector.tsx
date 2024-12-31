import { DATASETS, type DatasetName } from '../engine/datasets';

interface Props {
  value: DatasetName;
  onChange: (d: DatasetName) => void;
  label?: string;
  className?: string;
  includeMultiClass?: boolean;
}

// Themed segmented control for picking one of the synthetic datasets.
// Binary-only surfaces leave `includeMultiClass` off so 3-class sets are hidden.
export default function DatasetSelector({ value, onChange, label = 'Dataset', className = '', includeMultiClass = false }: Props) {
  const entries = Object.entries(DATASETS).filter(([, ds]) => includeMultiClass || ds.classes === 2);
  return (
    <div className={className}>
      {label && <div className="caption mb-2">{label}</div>}
      <div className="flex flex-wrap gap-1">
        {entries.map(([key, ds]) => (
          <button
            key={key}
            onClick={() => onChange(key as DatasetName)}
            aria-pressed={value === key}
            className={`px-3 py-1.5 rounded-sm text-xs font-medium transition-all ${
              value === key
                ? 'bg-ink text-paper'
                : 'text-ink-soft hover:text-ink hover:bg-line/60 border border-line'
            }`}
          >
            {ds.icon} {ds.name}
          </button>
        ))}
      </div>
    </div>
  );
}
