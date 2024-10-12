import React from 'react';
import { Trash2, Circle, Download } from 'lucide-react';
import type { DataPoint } from '../engine/datasets';

interface Props {
  data: DataPoint[];
  onChange: (data: DataPoint[]) => void;
  width?: number;
  height?: number;
  xRange?: [number, number];
  yRange?: [number, number];
}

export default function DrawableCanvas({
  data,
  onChange,
  width = 400,
  height = 400,
  xRange = [-1.5, 1.5],
  yRange = [-1.5, 1.5],
}: Props) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [currentClass, setCurrentClass] = React.useState<0 | 1>(0);
  const [isDrawing, setIsDrawing] = React.useState(false);

  // Map canvas coordinates to data coordinates
  const canvasToData = (canvasX: number, canvasY: number): { x: number; y: number } => {
    const x = xRange[0] + (canvasX / width) * (xRange[1] - xRange[0]);
    const y = yRange[1] - (canvasY / height) * (yRange[1] - yRange[0]);
    return { x, y };
  };

  // Map data coordinates to canvas coordinates
  const dataToCanvas = (dataX: number, dataY: number): { x: number; y: number } => {
    const x = ((dataX - xRange[0]) / (xRange[1] - xRange[0])) * width;
    const y = ((yRange[1] - dataY) / (yRange[1] - yRange[0])) * height;
    return { x, y };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    addPoint(e);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    addPoint(e);
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
  };

  const addPoint = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const canvasX = e.clientX - rect.left;
    const canvasY = e.clientY - rect.top;
    const { x, y } = canvasToData(canvasX, canvasY);
    
    // Don't add if too close to existing point
    const tooClose = data.some(p => Math.hypot(p.x - x, p.y - y) < 0.08);
    if (tooClose) return;

    onChange([...data, { x, y, label: currentClass }]);
  };

  const clearData = () => {
    onChange([]);
  };

  const exportData = () => {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'custom-dataset.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Draw canvas
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Background
    ctx.fillStyle = '#12121a';
    ctx.fillRect(0, 0, width, height);

    // Grid
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= 10; i++) {
      const x = (i / 10) * width;
      const y = (i / 10) * height;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 1;
    const origin = dataToCanvas(0, 0);
    ctx.beginPath(); ctx.moveTo(0, origin.y); ctx.lineTo(width, origin.y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(origin.x, 0); ctx.lineTo(origin.x, height); ctx.stroke();

    // Data points
    for (const point of data) {
      const { x, y } = dataToCanvas(point.x, point.y);
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      
      if (point.label === 0) {
        ctx.fillStyle = '#3b82f6';
        ctx.strokeStyle = '#1e40af';
      } else {
        ctx.fillStyle = '#f97316';
        ctx.strokeStyle = '#c2410c';
      }
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();
    }

    // Instructions
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.font = '11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Click or drag to add points', width / 2, height - 10);

  }, [data, width, height, xRange, yRange]);

  return (
    <div className="space-y-3">
      {/* Class selector */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs text-dark-300">Drawing class:</span>
          <button
            onClick={() => setCurrentClass(0)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              currentClass === 0 ? 'bg-blue-500/20 text-blue-400 ring-1 ring-blue-500/30' : 'text-dark-300 hover:text-white'
            }`}
          >
            <Circle size={10} fill={currentClass === 0 ? '#3b82f6' : 'transparent'} />
            Class 0
          </button>
          <button
            onClick={() => setCurrentClass(1)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              currentClass === 1 ? 'bg-orange-500/20 text-orange-400 ring-1 ring-orange-500/30' : 'text-dark-300 hover:text-white'
            }`}
          >
            <Circle size={10} fill={currentClass === 1 ? '#f97316' : 'transparent'} />
            Class 1
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-dark-400">{data.length} points</span>
          <button
            onClick={exportData}
            disabled={data.length === 0}
            className="p-1.5 rounded-lg hover:bg-white/10 text-dark-300 hover:text-white transition-colors disabled:opacity-30"
            title="Export data"
          >
            <Download size={14} />
          </button>
          <button
            onClick={clearData}
            disabled={data.length === 0}
            className="p-1.5 rounded-lg hover:bg-red-500/20 text-dark-300 hover:text-red-400 transition-colors disabled:opacity-30"
            title="Clear all"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Canvas */}
      <canvas
        ref={canvasRef}
        style={{ width: `${width}px`, height: `${height}px`, cursor: 'crosshair' }}
        className="rounded-xl border border-white/10"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 text-xs text-dark-300">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-blue-500" /> Class 0
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-orange-500" /> Class 1
        </span>
      </div>
    </div>
  );
}
