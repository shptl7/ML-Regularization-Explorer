import React from 'react';

interface Props {
  weights: number[];
  title?: string;
  color?: string;
  width?: number;
  height?: number;
  bins?: number;
}

export default function WeightHistogram({ weights, title, color = '#b8a56b', width = 280, height = 140, bins = 30 }: Props) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#f6f2ea';
    ctx.fillRect(0, 0, width, height);

    if (weights.length === 0) return;

    const padding = { top: 10, right: 10, bottom: 25, left: 10 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    // Compute histogram
    const maxAbs = Math.max(2, ...weights.map(w => Math.abs(w)));
    const range: [number, number] = [-maxAbs, maxAbs];
    const binWidth = (range[1] - range[0]) / bins;
    const counts = new Array(bins).fill(0);

    for (const w of weights) {
      const bin = Math.min(bins - 1, Math.max(0, Math.floor((w - range[0]) / binWidth)));
      counts[bin]++;
    }

    const maxCount = Math.max(1, ...counts);
    const barW = chartW / bins;

    // Draw bars (sandy contour fill with a darker cap)
    for (let i = 0; i < bins; i++) {
      const barH = (counts[i] / maxCount) * chartH;
      const x = padding.left + i * barW;
      const y = padding.top + chartH - barH;

      ctx.fillStyle = color + '55';
      ctx.fillRect(x, y, barW - 1, barH);

      // Top cap
      ctx.fillStyle = color;
      ctx.fillRect(x, y, barW - 1, Math.min(2, barH));
    }

    // Draw zero line
    const zeroX = padding.left + ((0 - range[0]) / (range[1] - range[0])) * chartW;
    ctx.strokeStyle = 'rgba(46,64,87,0.28)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(zeroX, padding.top);
    ctx.lineTo(zeroX, padding.top + chartH);
    ctx.stroke();
    ctx.setLineDash([]);

    // X-axis labels
    ctx.fillStyle = 'rgba(90,85,76,0.7)';
    ctx.font = '9px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(range[0].toFixed(1), padding.left, height - 4);
    ctx.fillText('0', zeroX, height - 4);
    ctx.fillText(range[1].toFixed(1), width - padding.right, height - 4);

    // Stats
    const mean = weights.reduce((a, b) => a + b, 0) / weights.length;
    const std = Math.sqrt(weights.reduce((a, b) => a + (b - mean) ** 2, 0) / weights.length);
    const sparsity = weights.filter(w => Math.abs(w) < 0.01).length / weights.length;

    ctx.fillStyle = 'rgba(90,85,76,0.9)';
    ctx.font = '9px "IBM Plex Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`μ=${mean.toFixed(3)} σ=${std.toFixed(3)}`, width - padding.right, padding.top + 10);
    ctx.fillText(`sparsity=${(sparsity * 100).toFixed(0)}%`, width - padding.right, padding.top + 22);

  }, [weights, color, width, height, bins]);

  const nearZero = weights.length ? weights.filter(w => Math.abs(w) < 0.01).length / weights.length : 0;
  return (
    <div>
      {title && <div className="caption mb-1 text-center">{title}</div>}
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`${title ?? 'Weight distribution'} histogram; ${(nearZero * 100).toFixed(0)}% of ${weights.length} weights near zero`}
        style={{ width: `${width}px`, height: `${height}px`, maxWidth: '100%' }}
        className="rounded-md border border-line"
      />
    </div>
  );
}
