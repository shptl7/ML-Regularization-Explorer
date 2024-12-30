import React from 'react';
import { Download } from 'lucide-react';
import type { DataPoint } from '../engine/datasets';

interface Props {
  data: DataPoint[];
  predictions?: number[][];
  width?: number;
  height?: number;
  xRange?: [number, number];
  yRange?: [number, number];
  title?: string;
  showLegend?: boolean;
}

export default function DecisionBoundaryCanvas({
  data,
  predictions,
  width = 300,
  height = 300,
  xRange = [-1.5, 1.5],
  yRange = [-1.5, 1.5],
  title,
  showLegend = false,
}: Props) {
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

    // Clear — cream map paper
    ctx.fillStyle = '#f6f2ea';
    ctx.fillRect(0, 0, width, height);

    // Draw graticule grid
    ctx.strokeStyle = 'rgba(46,64,87,0.10)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= 10; i++) {
      const x = (i / 10) * width;
      const y = (i / 10) * height;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }

    // Draw decision boundary as terrain relief (class 0 = green valley, class 1 = terracotta ridge)
    if (predictions && predictions.length > 0) {
      const res = predictions.length;
      const cellW = width / res;
      const cellH = height / res;

      for (let yi = 0; yi < res; yi++) {
        for (let xi = 0; xi < res; xi++) {
          const p = predictions[yi][xi]; // 1 -> class 1 (terracotta), 0 -> class 0 (green)
          // blend contour-green (122,155,118) -> ridge-terracotta (196,106,74)
          const r = Math.round(p * 196 + (1 - p) * 122);
          const g = Math.round(p * 106 + (1 - p) * 155);
          const b = Math.round(p * 74 + (1 - p) * 118);
          ctx.fillStyle = `rgba(${r},${g},${b},0.24)`;
          ctx.fillRect(xi * cellW, yi * cellH, cellW + 0.5, cellH + 0.5);
        }
      }

      // Draw the 0.5 decision contour like a topographic ridgeline
      ctx.strokeStyle = '#2e4057';
      ctx.fillStyle = '#2e4057';
      ctx.lineWidth = 1.6;
      for (let yi = 0; yi < res - 1; yi++) {
        for (let xi = 0; xi < res - 1; xi++) {
          const p00 = predictions[yi][xi];
          const p10 = predictions[yi][xi + 1];
          const p01 = predictions[yi + 1][xi];
          if ((p00 - 0.5) * (p10 - 0.5) < 0 || (p00 - 0.5) * (p01 - 0.5) < 0) {
            ctx.beginPath();
            ctx.arc((xi + 0.5) * cellW, (yi + 0.5) * cellH, 1.1, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }

    // Map data points to canvas coordinates
    const mapX = (x: number) => ((x - xRange[0]) / (xRange[1] - xRange[0])) * width;
    const mapY = (y: number) => ((yRange[1] - y) / (yRange[1] - yRange[0])) * height;

    // Draw data points — class 0 = green circle, class 1 = terracotta square
    // (shape encodes class too, so it stays legible without color)
    for (const point of data) {
      const px = mapX(point.x);
      const py = mapY(point.y);
      ctx.lineWidth = 1.25;

      if (point.label === 0) {
        ctx.fillStyle = '#7a9b76';
        ctx.strokeStyle = '#55704f';
        ctx.beginPath();
        ctx.arc(px, py, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = '#c46a4a';
        ctx.strokeStyle = '#8f4a30';
        const s = 3.2;
        ctx.beginPath();
        ctx.rect(px - s, py - s, s * 2, s * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Draw axes labels in mono
    ctx.fillStyle = 'rgba(90,85,76,0.75)';
    ctx.font = '10px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(xRange[0].toFixed(1), 15, height - 5);
    ctx.fillText(xRange[1].toFixed(1), width - 15, height - 5);
    ctx.textAlign = 'left';
    ctx.fillText(yRange[1].toFixed(1), 3, 12);
    ctx.fillText(yRange[0].toFixed(1), 3, height - 5);

    // Subtle "terrain settling" — fade the freshly drawn map in (skipped for reduced motion)
    if (
      predictions && predictions.length > 0 &&
      typeof canvas.animate === 'function' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      canvas.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
    }

  }, [data, predictions, width, height, xRange, yRange]);

  const exportPNG = () => {
    const c = canvasRef.current;
    if (!c) return;
    const link = document.createElement('a');
    link.download = `${(title || 'decision-boundary').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.png`;
    link.href = c.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="relative">
      {title && (
        <div className="caption mb-1.5 text-center">{title}</div>
      )}
      <div className="relative group">
        <canvas
          ref={canvasRef}
          style={{ width: `${width}px`, height: `${height}px`, maxWidth: '100%' }}
          className="rounded-md border border-line"
        />
        <button
          onClick={exportPNG}
          title="Download map as PNG"
          aria-label="Download decision boundary as PNG"
          className="absolute top-1.5 right-1.5 p-1 rounded-sm bg-card/85 border border-line text-ink-soft hover:text-ink opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
        >
          <Download size={12} />
        </button>
      </div>
      {showLegend && (
        <div className="flex items-center justify-center gap-4 mt-2 text-xs text-ink-soft">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: '#7a9b76' }} /> Class 0
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5" style={{ background: '#c46a4a' }} /> Class 1
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5" style={{ background: '#2e4057' }} /> Boundary
          </span>
        </div>
      )}
    </div>
  );
}
