import React from 'react';
import { Download } from 'lucide-react';
import type { DataPoint } from '../engine/datasets';

const CLASS_COLORS = ['#7a9b76', '#c46a4a', '#b8a56b']; // class 0 / 1 / 2 map colours
const CLASS_STROKES = ['#55704f', '#8f4a30', '#7d6a35'];

interface Props {
  data: DataPoint[];
  predictions?: number[][];
  width?: number;
  height?: number;
  xRange?: [number, number];
  yRange?: [number, number];
  title?: string;
  showLegend?: boolean;
  numClasses?: number;
  confidence?: number[][];
  ariaLabel?: string;
}

export default function DecisionBoundaryCanvas({
  data,
  predictions,
  width: widthProp = 300,
  height: heightProp = 300,
  xRange = [-1.5, 1.5],
  yRange = [-1.5, 1.5],
  title,
  showLegend = false,
  numClasses = 2,
  confidence,
  ariaLabel,
}: Props) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const settledRef = React.useRef(false);
  const [containerW, setContainerW] = React.useState(0);

  // Fill the available column width while keeping the caller's aspect ratio
  const width = containerW > 0 ? Math.round(containerW) : widthProp;
  const height = Math.round(width * (heightProp / widthProp));

  React.useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(entries => {
      const w = entries[0]?.contentRect.width;
      if (w) setContainerW(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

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

    // Draw decision regions as terrain relief + a topographic ridgeline for the boundary
    if (predictions && predictions.length > 0) {
      const res = predictions.length;
      const cellW = width / res;
      const cellH = height / res;
      const hexToRgb = (h: string): [number, number, number] => [
        parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16),
      ];

      if (numClasses > 2) {
        // Multi-class: fill each cell with its argmax class colour
        for (let yi = 0; yi < res; yi++) {
          for (let xi = 0; xi < res; xi++) {
            const cls = Math.round(predictions[yi][xi]) % CLASS_COLORS.length;
            const [r, g, b] = hexToRgb(CLASS_COLORS[cls]);
            const a = confidence ? 0.05 + 0.28 * confidence[yi][xi] : 0.2;
            ctx.fillStyle = `rgba(${r},${g},${b},${a})`;
            ctx.fillRect(xi * cellW, yi * cellH, cellW + 0.5, cellH + 0.5);
          }
        }
        // Ridgeline where the predicted class changes between neighbouring cells
        ctx.fillStyle = '#2e4057';
        for (let yi = 0; yi < res - 1; yi++) {
          for (let xi = 0; xi < res - 1; xi++) {
            const c = predictions[yi][xi];
            if (predictions[yi][xi + 1] !== c || predictions[yi + 1][xi] !== c) {
              ctx.beginPath();
              ctx.arc((xi + 0.5) * cellW, (yi + 0.5) * cellH, 1.0, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      } else {
        // Binary: blend contour-green (122,155,118) → ridge-terracotta (196,106,74)
        for (let yi = 0; yi < res; yi++) {
          for (let xi = 0; xi < res; xi++) {
            const p = predictions[yi][xi];
            const r = Math.round(p * 196 + (1 - p) * 122);
            const g = Math.round(p * 106 + (1 - p) * 155);
            const b = Math.round(p * 74 + (1 - p) * 118);
            const a = confidence ? 0.05 + 0.28 * confidence[yi][xi] : 0.24;
            ctx.fillStyle = `rgba(${r},${g},${b},${a})`;
            ctx.fillRect(xi * cellW, yi * cellH, cellW + 0.5, cellH + 0.5);
          }
        }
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
    }

    // Map data points to canvas coordinates
    const mapX = (x: number) => ((x - xRange[0]) / (xRange[1] - xRange[0])) * width;
    const mapY = (y: number) => ((yRange[1] - y) / (yRange[1] - yRange[0])) * height;

    // Draw data points — class 0 = green circle, class 1 = terracotta square
    // (shape encodes class too, so it stays legible without color)
    // class 0 = green circle, 1 = terracotta square, 2 = sand triangle (shape encodes class too)
    for (const point of data) {
      const px = mapX(point.x);
      const py = mapY(point.y);
      ctx.lineWidth = 1.25;
      const cls = ((point.label % CLASS_COLORS.length) + CLASS_COLORS.length) % CLASS_COLORS.length;
      ctx.fillStyle = CLASS_COLORS[cls];
      ctx.strokeStyle = CLASS_STROKES[cls];
      ctx.beginPath();
      if (cls === 0) {
        ctx.arc(px, py, 3.6, 0, Math.PI * 2);
      } else if (cls === 1) {
        const s = 3.2;
        ctx.rect(px - s, py - s, s * 2, s * 2);
      } else {
        const s = 4;
        ctx.moveTo(px, py - s);
        ctx.lineTo(px + s, py + s);
        ctx.lineTo(px - s, py + s);
        ctx.closePath();
      }
      ctx.fill();
      ctx.stroke();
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

    // Subtle "terrain settling" — fade in ONLY the first time a map appears, so rapid
    // live-training / progressive updates redraw instantly instead of blinking.
    const hasPred = !!(predictions && predictions.length > 0);
    if (
      hasPred && !settledRef.current &&
      typeof canvas.animate === 'function' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      canvas.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
    }
    settledRef.current = hasPred;

  }, [data, predictions, width, height, xRange, yRange, numClasses, confidence]);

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
      <div className="relative group" ref={wrapRef}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={
            ariaLabel ??
            `${title ? title + ', ' : ''}decision boundary map with ${data.length} points across ${numClasses > 2 ? numClasses : 2} classes`
          }
          style={{ width: '100%', height: `${height}px`, display: 'block' }}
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
        <div className="flex items-center justify-center gap-4 mt-2 text-xs text-ink-soft flex-wrap">
          {Array.from({ length: Math.min(numClasses, CLASS_COLORS.length) }).map((_, c) => (
            <span key={c} className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5"
                style={{ background: CLASS_COLORS[c], borderRadius: c === 0 ? '9999px' : c === 2 ? '2px' : '0' }}
              />
              Class {c}
            </span>
          ))}
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5" style={{ background: '#2e4057' }} /> Boundary
          </span>
        </div>
      )}
    </div>
  );
}
