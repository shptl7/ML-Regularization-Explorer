import React from 'react';
import { X, ArrowRight } from 'lucide-react';

const KEY = 'regexplorer_tour_seen';

const STEPS = [
  {
    eyebrow: 'Welcome',
    title: 'An interactive atlas of regularization',
    body: 'Think of this as a map of a neural network. Decision boundaries are drawn like contour lines, loss surfaces like terrain — and regularization is how we smooth that terrain to prevent overfitting.',
  },
  {
    eyebrow: 'Comparison Lab',
    title: 'Train techniques side by side',
    body: 'Pick a dataset, choose up to four techniques, and watch them train live — decision boundaries, weight histograms, gradient flow, and per-class metrics all update together.',
  },
  {
    eyebrow: 'Your data',
    title: 'Draw your own dataset',
    body: 'Every data view has a dataset picker — circles, moons, spiral, blobs, XOR — plus a Custom option. Sketch two classes on the canvas and train on your own points.',
  },
  {
    eyebrow: 'Explore',
    title: 'One regularizer, every dataset',
    body: 'The Dataset Atlas trains a single technique across every dataset at once, so you can see exactly where it generalizes and where it overfits.',
  },
];

export default function WelcomeTour({ onGetStarted }: { onGetStarted?: () => void }) {
  const [open, setOpen] = React.useState(false);
  const [step, setStep] = React.useState(0);

  React.useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) setOpen(true);
    } catch {
      /* private mode / storage disabled — just don't show */
    }
  }, []);

  const close = () => {
    try {
      localStorage.setItem(KEY, '1');
    } catch {
      /* ignore */
    }
    setOpen(false);
  };

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) return null;
  const s = STEPS[step];
  const last = step === STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Welcome tour">
      <div className="absolute inset-0 bg-ink/40" onClick={close} />
      <div className="relative glass-card rounded-md w-full max-w-md p-6 shadow-xl animate-fade-in-up">
        <button onClick={close} aria-label="Close tour" className="absolute top-3 right-3 text-ink-soft hover:text-ink transition-colors">
          <X size={18} />
        </button>
        <div className="caption mb-2">{s.eyebrow}</div>
        <h2 className="font-display text-2xl font-bold text-ink mb-2 leading-tight">{s.title}</h2>
        <p className="text-sm text-ink-soft leading-relaxed">{s.body}</p>

        <div className="flex items-center justify-between mt-6">
          <div className="flex gap-1.5" aria-hidden="true">
            {STEPS.map((_, i) => (
              <span key={i} className={`w-1.5 h-1.5 rounded-full transition-colors ${i === step ? 'bg-ink' : 'bg-line'}`} />
            ))}
          </div>
          <div className="flex items-center gap-2">
            {step > 0 && (
              <button onClick={() => setStep(step - 1)} className="btn" style={{ padding: '6px 12px', fontSize: 12 }}>Back</button>
            )}
            {last ? (
              <button
                onClick={() => { close(); onGetStarted?.(); }}
                className="btn btn-primary flex items-center gap-1.5"
                style={{ padding: '6px 12px', fontSize: 12 }}
              >
                Start exploring <ArrowRight size={13} />
              </button>
            ) : (
              <button
                onClick={() => setStep(step + 1)}
                className="btn btn-primary flex items-center gap-1.5"
                style={{ padding: '6px 12px', fontSize: 12 }}
              >
                Next <ArrowRight size={13} />
              </button>
            )}
          </div>
        </div>

        <button onClick={close} className="caption mt-4 hover:text-ink transition-colors">Skip tour</button>
      </div>
    </div>
  );
}
