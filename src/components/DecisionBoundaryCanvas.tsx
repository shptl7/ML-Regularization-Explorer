import React from 'react';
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

    // Clear
    ctx.fillStyle = '#12121a';
    ctx.fillRect(0, 0, width, height);

    // Draw grid
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= 10; i++) {
      const x = (i / 10) * width;
      const y = (i / 10) * height;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }

    // Draw decision boundary heatmap
    if (predictions && predictions.length > 0) {
      const res = predictions.length;
      const cellW = width / res;
      const cellH = height / res;

      for (let yi = 0; yi < res; yi++) {
        for (let xi = 0; xi < res; xi++) {
          const p = predictions[yi][xi];
          // Blue for class 0, orange for class 1
          const r = Math.round(p * 249 + (1 - p) * 59);
          const g = Math.round(p * 115 + (1 - p) * 130);
          const b = Math.round(p * 22 + (1 - p) * 246);
          ctx.fillStyle = `rgba(${r},${g},${b},0.3)`;
          ctx.fillRect(xi * cellW, yi * cellH, cellW + 0.5, cellH + 0.5);
        }
      }

      // Draw contour at 0.5
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 1.5;
      for (let yi = 0; yi < res - 1; yi++) {
        for (let xi = 0; xi < res - 1; xi++) {
          const p00 = predictions[yi][xi];
          const p10 = predictions[yi][xi + 1];
          const p01 = predictions[yi + 1][xi];
          if ((p00 - 0.5) * (p10 - 0.5) < 0 || (p00 - 0.5) * (p01 - 0.5) < 0) {
            ctx.beginPath();
            ctx.arc((xi + 0.5) * cellW, (yi + 0.5) * cellH, 1, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }
    }

    // Map data points to canvas coordinates
    const mapX = (x: number) => ((x - xRange[0]) / (xRange[1] - xRange[0])) * width;
    const mapY = (y: number) => ((yRange[1] - y) / (yRange[1] - yRange[0])) * height;

    // Draw data points
    for (const point of data) {
      const px = mapX(point.x);
      const py = mapY(point.y);

      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);

      if (point.label === 0) {
        ctx.fillStyle = '#3b82f6';
        ctx.strokeStyle = '#1e3a5f';
      } else {
        ctx.fillStyle = '#f97316';
        ctx.strokeStyle = '#7c3a0d';
      }
      ctx.lineWidth = 1.5;
      ctx.fill();
      ctx.stroke();
    }

    // Draw axes labels
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.font = '10px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(xRange[0].toFixed(1), 15, height - 5);
    ctx.fillText(xRange[1].toFixed(1), width - 15, height - 5);
    ctx.textAlign = 'left';
    ctx.fillText(yRange[1].toFixed(1), 3, 12);
    ctx.fillText(yRange[0].toFixed(1), 3, height - 5);

  }, [data, predictions, width, height, xRange, yRange]);

  return (
    <div className="relative">
      {title && (
        <div className="text-xs font-medium text-dark-100 mb-1.5 text-center">{title}</div>
      )}
      <canvas
        ref={canvasRef}
        style={{ width: `${width}px`, height: `${height}px`, maxWidth: '100%' }}
        className="rounded-lg border border-white/5"
      />
      {showLegend && (
        <div className="flex items-center justify-center gap-4 mt-2 text-xs text-dark-200">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Class 0
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500" /> Class 1
          </span>
        </div>
      )}
    </div>
  );
}
