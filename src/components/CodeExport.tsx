import React from 'react';
import { Code2, X, Copy, Check } from 'lucide-react';
import { toPyTorch, type PyConfig } from '../engine/pytorch';

interface Props {
  configs: { name: string; cfg: PyConfig }[];
}

// Toolbar button + modal that shows the PyTorch equivalent for each active technique.
export default function CodeExport({ configs }: Props) {
  const [open, setOpen] = React.useState(false);
  const [tab, setTab] = React.useState(0);
  const [copied, setCopied] = React.useState(false);

  const active = configs[Math.min(tab, configs.length - 1)];
  const code = active ? toPyTorch(active.cfg) : '';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked */
    }
  };

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <button
        onClick={() => { setTab(0); setOpen(true); }}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-medium text-ink-soft hover:text-ink hover:bg-line/60 transition-colors"
      >
        <Code2 size={14} /> PyTorch
      </button>

      {open && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="PyTorch code">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
          <div className="relative glass-card rounded-md w-full max-w-2xl p-4 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <div className="caption">PyTorch equivalent</div>
              <button onClick={() => setOpen(false)} aria-label="Close" className="text-ink-soft hover:text-ink transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="flex flex-wrap gap-1 mb-3">
              {configs.map((c, i) => (
                <button
                  key={i}
                  onClick={() => setTab(i)}
                  className={`px-2.5 py-1 rounded-sm text-xs font-medium transition-all ${
                    i === tab ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink hover:bg-line/60 border border-line'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>

            <div className="relative">
              <pre className="text-[11px] font-mono leading-relaxed bg-paper border border-line rounded-sm p-3 overflow-auto max-h-[55vh] text-ink whitespace-pre">{code}</pre>
              <button
                onClick={copy}
                className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded-sm text-[11px] font-medium bg-card border border-line text-ink-soft hover:text-ink transition-colors"
              >
                {copied ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
