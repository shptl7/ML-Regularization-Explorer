import React from 'react';
import Slider from '../components/Slider';

type SurfaceType = 'none' | 'l1' | 'l2' | 'elasticnet';

const SURFACE_CONFIGS: { id: SurfaceType; name: string; color: string; desc: string }[] = [
  { id: 'none', name: 'No Regularization', color: '#c46a4a', desc: 'Original loss surface with sharp minima' },
  { id: 'l2', name: 'L2 (Ridge)', color: '#2e4057', desc: 'Smoothed surface pushes weights toward origin' },
  { id: 'l1', name: 'L1 (Lasso)', color: '#7a9b76', desc: 'Diamond-shaped penalty creates axis-aligned valleys' },
  { id: 'elasticnet', name: 'Elastic Net', color: '#5e7e86', desc: 'Rounded diamond combines both penalties' },
];

// Hypsometric tint: valleys green → sandy mid-slopes → terracotta ridges (like a relief map)
const TERRAIN_STOPS: [number, [number, number, number]][] = [
  [0.0, [122, 155, 118]], // #7a9b76 contour green
  [0.5, [184, 165, 107]], // #b8a56b sand
  [1.0, [196, 106, 74]],  // #c46a4a ridge terracotta
];
function terrainColor(val: number): [number, number, number] {
  const v = Math.max(0, Math.min(1, val));
  for (let i = 1; i < TERRAIN_STOPS.length; i++) {
    const [t1, c1] = TERRAIN_STOPS[i];
    if (v <= t1) {
      const [t0, c0] = TERRAIN_STOPS[i - 1];
      const f = (v - t0) / (t1 - t0 || 1);
      return [0, 1, 2].map(k => Math.round(c0[k] + (c1[k] - c0[k]) * f)) as [number, number, number];
    }
  }
  return TERRAIN_STOPS[TERRAIN_STOPS.length - 1][1];
}

function computeSurface(type: SurfaceType, lambda: number, resolution: number): { heights: number[][]; min: number; max: number } {
  const heights: number[][] = [];
  let min = Infinity, max = -Infinity;
  const range = 3;

  for (let yi = 0; yi < resolution; yi++) {
    const row: number[] = [];
    for (let xi = 0; xi < resolution; xi++) {
      const w1 = ((xi / (resolution - 1)) - 0.5) * 2 * range;
      const w2 = ((yi / (resolution - 1)) - 0.5) * 2 * range;

      // Base loss: Rosenbrock-like function with two minima
      let loss = 0.5 * ((w1 - 1) ** 2 + 10 * (w2 - w1 ** 2) ** 2);
      // Add secondary minimum
      loss = Math.min(loss, 0.3 * ((w1 + 1.5) ** 2 + (w2 + 0.5) ** 2) + 0.2);
      // Smooth combination
      const baseLoss = loss;

      // Add regularization
      if (type === 'l2') {
        loss = baseLoss + lambda * (w1 ** 2 + w2 ** 2);
      } else if (type === 'l1') {
        loss = baseLoss + lambda * (Math.abs(w1) + Math.abs(w2));
      } else if (type === 'elasticnet') {
        loss = baseLoss + lambda * (0.5 * (Math.abs(w1) + Math.abs(w2)) + 0.5 * (w1 ** 2 + w2 ** 2));
      }

      row.push(loss);
      if (loss < min) min = loss;
      if (loss > max) max = loss;
    }
    heights.push(row);
  }

  return { heights, min, max };
}

export default function LossLandscape() {
  const [surfaceType, setSurfaceType] = React.useState<SurfaceType>('none');
  const [lambda, setLambda] = React.useState(1.0);
  const [rotationX, setRotationX] = React.useState(-30);
  const [rotationZ, setRotationZ] = React.useState(45);
  const [showContour, setShowContour] = React.useState(true);
  const [isDragging, setIsDragging] = React.useState(false);
  const [lastMouse, setLastMouse] = React.useState<{ x: number; y: number } | null>(null);
  const [autoRotate, setAutoRotate] = React.useState(false);
  const [surfW, setSurfW] = React.useState(600);
  const [contW, setContW] = React.useState(300);

  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const contourRef = React.useRef<HTMLCanvasElement>(null);
  const surfWrapRef = React.useRef<HTMLDivElement>(null);
  const contourWrapRef = React.useRef<HTMLDivElement>(null);
  const resolution = 50;

  // Auto-rotate turntable (respects reduced-motion)
  React.useEffect(() => {
    if (!autoRotate) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setRotationZ(z => (z + 1) % 360), 50);
    return () => window.clearInterval(id);
  }, [autoRotate]);

  // Responsive canvas sizing — fill the available column width
  React.useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return;
    const obs: ResizeObserver[] = [];
    if (surfWrapRef.current) {
      const ro = new ResizeObserver(e => { const w = e[0]?.contentRect.width; if (w) setSurfW(Math.round(w)); });
      ro.observe(surfWrapRef.current); obs.push(ro);
    }
    if (contourWrapRef.current) {
      const ro = new ResizeObserver(e => { const w = e[0]?.contentRect.width; if (w) setContW(Math.round(w)); });
      ro.observe(contourWrapRef.current); obs.push(ro);
    }
    return () => obs.forEach(o => o.disconnect());
  }, [showContour]);

  const surface = React.useMemo(
    () => computeSurface(surfaceType, lambda, resolution),
    [surfaceType, lambda]
  );

  // Handle mouse drag for rotation
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setLastMouse({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !lastMouse) return;
    const dx = e.clientX - lastMouse.x;
    const dy = e.clientY - lastMouse.y;
    setRotationZ(prev => prev + dx * 0.5);
    setRotationX(prev => Math.max(-80, Math.min(-5, prev + dy * 0.5)));
    setLastMouse({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setLastMouse(null);
  };

  // Draw 3D surface
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = surfW;
    const h = Math.round(w * 0.75);
    const dpr = window.devicePixelRatio || 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#f6f2ea';
    ctx.fillRect(0, 0, w, h);

    const { heights, min, max } = surface;
    const range = max - min || 1;

    // Projection parameters
    const cx = w / 2;
    const cy = h / 2 + 30;
    const scale = 6 * (w / 600);
    const radX = (rotationX * Math.PI) / 180;
    const radZ = (rotationZ * Math.PI) / 180;

    const cosX = Math.cos(radX), sinX = Math.sin(radX);
    const cosZ = Math.cos(radZ), sinZ = Math.sin(radZ);

    function project(x: number, y: number, z: number): [number, number, number] {
      // Rotate around Z
      const x1 = x * cosZ - y * sinZ;
      const y1 = x * sinZ + y * cosZ;
      const z1 = z;
      // Rotate around X
      const y2 = y1 * cosX - z1 * sinX;
      const z2 = y1 * sinX + z1 * cosX;
      return [cx + x1 * scale, cy - y2 * scale, z2];
    }

    // Collect all quads with depth sorting
    const quads: { points: [number, number][]; depth: number; val: number }[] = [];

    for (let yi = 0; yi < resolution - 1; yi++) {
      for (let xi = 0; xi < resolution - 1; xi++) {
        const x0 = (xi - resolution / 2) * 2;
        const x1 = ((xi + 1) - resolution / 2) * 2;
        const y0 = (yi - resolution / 2) * 2;
        const y1 = ((yi + 1) - resolution / 2) * 2;

        const h00 = -((heights[yi][xi] - min) / range) * 30;
        const h10 = -((heights[yi][xi + 1] - min) / range) * 30;
        const h01 = -((heights[yi + 1][xi] - min) / range) * 30;
        const h11 = -((heights[yi + 1][xi + 1] - min) / range) * 30;

        const p00 = project(x0, y0, h00);
        const p10 = project(x1, y0, h10);
        const p01 = project(x0, y1, h01);
        const p11 = project(x1, y1, h11);

        const avgDepth = (p00[2] + p10[2] + p01[2] + p11[2]) / 4;
        const avgVal = (heights[yi][xi] + heights[yi][xi + 1] + heights[yi + 1][xi] + heights[yi + 1][xi + 1]) / 4;

        quads.push({
          points: [[p00[0], p00[1]], [p10[0], p10[1]], [p11[0], p11[1]], [p01[0], p01[1]]],
          depth: avgDepth,
          val: (avgVal - min) / range,
        });
      }
    }

    // Sort back-to-front
    quads.sort((a, b) => a.depth - b.depth);

    for (const quad of quads) {
      const [tr, tg, tb] = terrainColor(quad.val);
      // subtle relief shading: ridges a touch darker than valleys
      const light = 0.78 + 0.22 * (1 - quad.val);
      ctx.beginPath();
      ctx.moveTo(quad.points[0][0], quad.points[0][1]);
      for (let i = 1; i < quad.points.length; i++) {
        ctx.lineTo(quad.points[i][0], quad.points[i][1]);
      }
      ctx.closePath();
      ctx.fillStyle = `rgba(${Math.round(tr * light)},${Math.round(tg * light)},${Math.round(tb * light)},0.92)`;
      ctx.fill();
      ctx.strokeStyle = `rgba(${Math.round(tr * 0.65)},${Math.round(tg * 0.65)},${Math.round(tb * 0.65)},0.25)`;
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }

    // Draw axes
    const origin = project(0, 0, 0);
    const xEnd = project(resolution, 0, 0);
    const yEnd = project(0, resolution, 0);

    ctx.strokeStyle = 'rgba(35,32,28,0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(origin[0], origin[1]); ctx.lineTo(xEnd[0], xEnd[1]); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(origin[0], origin[1]); ctx.lineTo(yEnd[0], yEnd[1]); ctx.stroke();

    ctx.fillStyle = 'rgba(35,32,28,0.3)';
    ctx.font = '11px Inter, sans-serif';
    ctx.fillText('w₁', xEnd[0] + 5, xEnd[1]);
    ctx.fillText('w₂', yEnd[0] + 5, yEnd[1]);

    // Title
    ctx.fillStyle = 'rgba(35,32,28,0.5)';
    ctx.font = '12px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Drag to rotate', 10, h - 10);

  }, [surface, rotationX, rotationZ, surfaceType, surfW]);

  // Draw contour plot
  React.useEffect(() => {
    const canvas = contourRef.current;
    if (!canvas || !showContour) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = contW;
    const h = contW;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#f6f2ea';
    ctx.fillRect(0, 0, w, h);

    const { heights, min, max } = surface;
    const range = max - min || 1;

    const config = SURFACE_CONFIGS.find(c => c.id === surfaceType)!;
    const r0 = parseInt(config.color.slice(1, 3), 16);
    const g0 = parseInt(config.color.slice(3, 5), 16);
    const b0 = parseInt(config.color.slice(5, 7), 16);

    const cellW = w / resolution;
    const cellH = h / resolution;

    // Heatmap — terrain relief on cream: valleys are pale paper, ridges take the base color
    for (let yi = 0; yi < resolution; yi++) {
      for (let xi = 0; xi < resolution; xi++) {
        const val = (heights[yi][xi] - min) / range; // 0 valley .. 1 ridge
        const t = Math.pow(val, 0.85);
        const r = Math.round(246 * (1 - t) + r0 * t);
        const g = Math.round(242 * (1 - t) + g0 * t);
        const b = Math.round(234 * (1 - t) + b0 * t);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(xi * cellW, yi * cellH, cellW + 0.5, cellH + 0.5);
      }
    }

    // Contour lines
    const levels = 15;
    ctx.strokeStyle = `rgba(${r0},${g0},${b0},0.4)`;
    ctx.lineWidth = 0.5;

    for (let level = 0; level < levels; level++) {
      const threshold = min + (level / levels) * range;
      for (let yi = 0; yi < resolution - 1; yi++) {
        for (let xi = 0; xi < resolution - 1; xi++) {
          const h00 = heights[yi][xi];
          const h10 = heights[yi][xi + 1];
          const h01 = heights[yi + 1][xi];

          if ((h00 - threshold) * (h10 - threshold) < 0 || (h00 - threshold) * (h01 - threshold) < 0) {
            ctx.beginPath();
            ctx.arc((xi + 0.5) * cellW, (yi + 0.5) * cellH, 0.8, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }
    }

    // Draw constraint region overlay
    if (surfaceType !== 'none') {
      ctx.strokeStyle = 'rgba(35,32,28,0.4)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      const centerX = w / 2;
      const centerY = h / 2;
      const constraintSize = (lambda / 3) * w * 0.3;

      if (surfaceType === 'l2') {
        ctx.beginPath();
        ctx.arc(centerX, centerY, constraintSize, 0, Math.PI * 2);
        ctx.stroke();
      } else if (surfaceType === 'l1') {
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - constraintSize);
        ctx.lineTo(centerX + constraintSize, centerY);
        ctx.lineTo(centerX, centerY + constraintSize);
        ctx.lineTo(centerX - constraintSize, centerY);
        ctx.closePath();
        ctx.stroke();
      } else if (surfaceType === 'elasticnet') {
        // Rounded diamond
        const n = 40;
        ctx.beginPath();
        for (let i = 0; i <= n; i++) {
          const t = (i / n) * Math.PI * 2;
          const cos = Math.cos(t);
          const sin = Math.sin(t);
          const r = constraintSize / (0.5 * (Math.abs(cos) + Math.abs(sin)) + 0.5 * Math.sqrt(cos * cos + sin * sin));
          const x = centerX + r * cos;
          const y = centerY + r * sin;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    // Mark the regularized solution (lowest point of the surface) and flag sparsity
    {
      let mxi = 0, myi = 0, mv = Infinity;
      for (let yi = 0; yi < resolution; yi++) {
        for (let xi = 0; xi < resolution; xi++) {
          if (heights[yi][xi] < mv) { mv = heights[yi][xi]; mxi = xi; myi = yi; }
        }
      }
      const sx = (mxi + 0.5) * cellW;
      const sy = (myi + 0.5) * cellH;
      const w1 = ((mxi / (resolution - 1)) - 0.5) * 2 * 3;
      const w2 = ((myi / (resolution - 1)) - 0.5) * 2 * 3;
      const sparse = surfaceType !== 'none' && (Math.abs(w1) < 0.35 || Math.abs(w2) < 0.35);

      ctx.strokeStyle = 'rgba(230,90,42,0.5)';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(sx, 0); ctx.lineTo(sx, h);
      ctx.moveTo(0, sy); ctx.lineTo(w, sy);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#e65a2a';
      ctx.beginPath(); ctx.arc(sx, sy, 4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();

      ctx.fillStyle = 'rgba(35,32,28,0.85)';
      ctx.font = '10px "IBM Plex Mono", monospace';
      ctx.textAlign = sx > w - 78 ? 'right' : 'left';
      ctx.fillText(`(${w1.toFixed(1)}, ${w2.toFixed(1)})${sparse ? ' · sparse' : ''}`, sx > w - 78 ? sx - 8 : sx + 8, Math.max(12, sy - 8));
    }

    // Axes
    ctx.strokeStyle = 'rgba(35,32,28,0.1)';
    ctx.lineWidth = 0.5;
    ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();

    ctx.fillStyle = 'rgba(35,32,28,0.3)';
    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('w₁', w - 10, h / 2 - 5);
    ctx.fillText('w₂', w / 2 + 10, 12);

  }, [surface, showContour, surfaceType, lambda, contW]);

  return (
    <div className="pt-16 min-h-screen px-4 pb-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-6">
          <div className="caption mb-2">Terrain</div>
          <h1 className="text-3xl font-bold text-ink mb-2">Loss Landscape</h1>
          <p className="text-dark-200 text-sm">Visualize how regularization reshapes the loss surface geometry</p>
        </div>

        {/* Surface selector */}
        <div className="flex flex-wrap justify-center gap-2 mb-6">
          {SURFACE_CONFIGS.map(c => (
            <button
              key={c.id}
              onClick={() => setSurfaceType(c.id)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                surfaceType === c.id
                  ? 'glass-card text-white shadow-lg'
                  : 'text-dark-200 hover:text-white hover:bg-white/5'
              }`}
              style={surfaceType === c.id ? { borderColor: c.color + '40' } : {}}
            >
              <span className="w-2 h-2 rounded-full inline-block mr-2" style={{ backgroundColor: c.color }} />
              {c.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* 3D Surface */}
          <div className="lg:col-span-2 glass-card rounded-xl p-4">
            <div className="text-sm font-medium text-white mb-3">3D Loss Surface</div>
            <div ref={surfWrapRef}>
              <canvas
                ref={canvasRef}
                role="img"
                aria-label={`3D loss surface for ${SURFACE_CONFIGS.find(c => c.id === surfaceType)?.name}, shaded by elevation`}
                style={{ width: '100%', height: `${Math.round(surfW * 0.75)}px`, display: 'block', cursor: isDragging ? 'grabbing' : 'grab' }}
                className="rounded-lg"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
              />
            </div>
            <div className="mt-3 text-xs text-dark-300 text-center">
              {SURFACE_CONFIGS.find(c => c.id === surfaceType)?.desc}
            </div>
          </div>

          {/* Controls + Contour */}
          <div className="space-y-4">
            <div className="glass-card rounded-xl p-4 space-y-4">
              <h3 className="text-sm font-bold text-white">Controls</h3>

              {surfaceType !== 'none' && (
                <Slider
                  label="λ (strength)"
                  value={lambda}
                  min={0.1}
                  max={5}
                  step={0.1}
                  onChange={setLambda}
                  format={v => v.toFixed(1)}
                  color={surfaceType === 'l1' ? 'green' : surfaceType === 'l2' ? 'blue' : 'cyan'}
                />
              )}

              <Slider label="Rotation X" value={rotationX} min={-80} max={-5} step={1} onChange={setRotationX} format={v => `${v}°`} />
              <Slider label="Rotation Z" value={rotationZ} min={0} max={360} step={1} onChange={setRotationZ} format={v => `${v}°`} color="purple" />

              <div className="flex items-center justify-between gap-3">
                <span className="caption">Show Contour Plot</span>
                <button
                  role="switch"
                  aria-checked={showContour}
                  aria-label="Show contour plot"
                  onClick={() => setShowContour(v => !v)}
                  className="swiss-switch"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="caption">Auto-rotate</span>
                <button
                  role="switch"
                  aria-checked={autoRotate}
                  aria-label="Auto-rotate the surface"
                  onClick={() => setAutoRotate(v => !v)}
                  className="swiss-switch"
                />
              </div>
            </div>

            {showContour && (
              <div className="glass-card rounded-xl p-4">
                <div className="text-sm font-medium text-white mb-3">Contour Plot (Top-Down View)</div>
                <div ref={contourWrapRef}>
                  <canvas
                    ref={contourRef}
                    role="img"
                    aria-label="Top-down loss contour with constraint region and the regularized solution"
                    style={{ width: '100%', height: `${contW}px`, display: 'block' }}
                    className="rounded-lg"
                  />
                </div>
                <div className="mt-2 text-xs text-dark-300 text-center">
                  <span style={{ color: '#e65a2a' }}>●</span> regularized solution
                  {surfaceType !== 'none' ? ' · dashed = constraint region' : ''}
                </div>
              </div>
            )}

            {/* Explanation */}
            <div className="glass-card rounded-xl p-4">
              <h3 className="text-sm font-bold text-white mb-2">What you're seeing</h3>
              <div className="text-xs text-dark-200 space-y-2">
                <p>The 3D surface shows the loss function value for different weight combinations (w₁, w₂).</p>
                {surfaceType === 'none' && <p>Without regularization, the optimizer can find any minimum — including sharp, narrow ones that generalize poorly.</p>}
                {surfaceType === 'l2' && <p><strong>L2</strong> adds a bowl-shaped penalty centered at the origin. This smooths the landscape and biases solutions toward smaller weights (circular contour).</p>}
                {surfaceType === 'l1' && <p><strong>L1</strong> adds a diamond-shaped penalty. The corners of the diamond sit on the axes, encouraging solutions where some weights are exactly zero.</p>}
                {surfaceType === 'elasticnet' && <p><strong>Elastic Net</strong> combines both penalties, creating a rounded diamond. This balances sparsity with stability.</p>}
                <p>Try increasing λ to see how the surface changes!</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
