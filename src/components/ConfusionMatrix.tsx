import React from 'react';

const CLASS_COLORS = ['#7a9b76', '#c46a4a', '#b8a56b'];

interface Props {
  predicted: number[];
  actual: number[];
  numClasses: number;
}

// Compact confusion matrix (rows = actual, cols = predicted) + per-class recall.
export default function ConfusionMatrix({ predicted, actual, numClasses }: Props) {
  const n = numClasses;
  const m = Array.from({ length: n }, () => new Array(n).fill(0));
  const len = Math.min(predicted.length, actual.length);
  for (let i = 0; i < len; i++) {
    const a = actual[i];
    const p = predicted[i];
    if (a >= 0 && a < n && p >= 0 && p < n) m[a][p]++;
  }
  const rowSum = m.map(r => r.reduce((x, y) => x + y, 0));
  const colSum = Array.from({ length: n }, (_, c) => m.reduce((s, r) => s + r[c], 0));
  const total = len || 1;

  const recall = (c: number) => (rowSum[c] ? m[c][c] / rowSum[c] : 0);
  const precision = (c: number) => (colSum[c] ? m[c][c] / colSum[c] : 0);
  const f1 = (c: number) => {
    const p = precision(c);
    const r = recall(c);
    return p + r ? (2 * p * r) / (p + r) : 0;
  };
  const macroF1 = Array.from({ length: n }, (_, c) => f1(c)).reduce((a, b) => a + b, 0) / n;

  return (
    <div>
      <div className="caption mb-1.5">Confusion Matrix</div>
      <div className="flex gap-3 items-start">
        <div className="inline-grid gap-0.5" style={{ gridTemplateColumns: `14px repeat(${n}, 26px)` }}>
          <div />
          {Array.from({ length: n }).map((_, c) => (
            <div key={`h${c}`} className="flex items-center justify-center">
              <span className="w-2 h-2 rounded-full" style={{ background: CLASS_COLORS[c] }} />
            </div>
          ))}
          {Array.from({ length: n }).map((_, a) => (
            <React.Fragment key={`r${a}`}>
              <div className="flex items-center justify-center">
                <span className="w-2 h-2 rounded-full" style={{ background: CLASS_COLORS[a] }} />
              </div>
              {Array.from({ length: n }).map((_, p) => {
                const v = m[a][p];
                const frac = v / total;
                const correct = a === p;
                return (
                  <div
                    key={p}
                    className="flex items-center justify-center text-[10px] font-mono rounded-sm"
                    style={{
                      height: '22px',
                      background: correct
                        ? `rgba(122,155,118,${0.15 + frac * 0.6})`
                        : `rgba(196,106,74,${0.1 + frac * 0.6})`,
                      color: v ? '#23201c' : '#b8b0a0',
                    }}
                  >
                    {v}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
        <div className="text-[10px] font-mono text-ink">
          <div className="grid gap-x-2 items-center" style={{ gridTemplateColumns: 'auto 1fr 1fr 1fr' }}>
            <span />
            <span className="caption">R</span>
            <span className="caption">P</span>
            <span className="caption">F1</span>
            {Array.from({ length: n }).map((_, c) => (
              <React.Fragment key={c}>
                <span className="w-2 h-2 rounded-full" style={{ background: CLASS_COLORS[c] }} />
                <span>{(recall(c) * 100).toFixed(0)}</span>
                <span>{(precision(c) * 100).toFixed(0)}</span>
                <span>{(f1(c) * 100).toFixed(0)}</span>
              </React.Fragment>
            ))}
          </div>
          <div className="caption mt-1.5">macro-F1 <span className="text-ink font-bold">{(macroF1 * 100).toFixed(0)}%</span></div>
        </div>
      </div>
      <div className="text-[9px] text-ink-soft mt-1">rows = actual · cols = predicted</div>
    </div>
  );
}
