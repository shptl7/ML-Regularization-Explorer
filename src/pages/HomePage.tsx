import React from 'react';
import { FlaskConical, Layers, BarChart3, Mountain, HelpCircle, BookOpen, ArrowRight, Zap, Shield, Eye, Trophy, GraduationCap, Wand2, Sliders } from 'lucide-react';
import type { Page } from '../components/Navigation';

const TECHNIQUES = [
  { name: 'L1 (Lasso)', colorHex: '#7a9b76', desc: 'Drives weights to zero → sparse models' },
  { name: 'L2 (Ridge)', colorHex: '#2e4057', desc: 'Shrinks weights → smooth solutions' },
  { name: 'Elastic Net', colorHex: '#5e7e86', desc: 'Best of both L1 and L2' },
  { name: 'Dropout', colorHex: '#c46a4a', desc: 'Random neuron deactivation' },
  { name: 'Weight Decay', colorHex: '#b8a56b', desc: 'Direct weight penalty in optimizer' },
  { name: 'Early Stopping', colorHex: '#6b4f42', desc: 'Stop training at the right time' },
];

const FEATURES: { id: Page; title: string; desc: string; icon: React.ReactNode; color: string }[] = [
  { id: 'tutorial', title: 'Interactive Tutorial', desc: 'Step-by-step guide to understanding regularization from scratch', icon: <GraduationCap size={24} />, color: 'from-emerald-500 to-teal-500' },
  { id: 'comparison', title: 'Comparison Lab', desc: 'Side-by-side comparison of up to 4 regularization techniques with live training', icon: <FlaskConical size={24} />, color: 'from-blue-500 to-cyan-500' },
  { id: 'deepdive', title: 'Technique Deep Dive', desc: 'Visual explanations of each method with math, pros/cons, and interactive demos', icon: <Layers size={24} />, color: 'from-green-500 to-emerald-500' },
  { id: 'boundary', title: 'Decision Boundary', desc: 'Watch decision boundaries form in real-time with different regularization', icon: <BarChart3 size={24} />, color: 'from-purple-500 to-pink-500' },
  { id: 'landscape', title: 'Loss Landscape', desc: 'See how regularization reshapes the loss surface geometry', icon: <Mountain size={24} />, color: 'from-orange-500 to-red-500' },
  { id: 'augmentation', title: 'Data Augmentation', desc: 'Learn how augmentation acts as implicit regularization', icon: <Wand2 size={24} />, color: 'from-violet-500 to-purple-500' },
  { id: 'optimizer', title: 'LR Schedules', desc: 'Explore learning rate scheduling and its interaction with regularization', icon: <Sliders size={24} />, color: 'from-cyan-500 to-blue-500' },
  { id: 'challenge', title: 'Challenge Mode', desc: 'Test your skills by identifying regularization from visualizations', icon: <Trophy size={24} />, color: 'from-yellow-500 to-orange-500' },
  { id: 'quiz', title: 'Quiz', desc: 'Test your understanding with multiple choice questions', icon: <HelpCircle size={24} />, color: 'from-pink-500 to-rose-500' },
  { id: 'resources', title: 'Resources', desc: 'Cheat sheets, formulas, and external references', icon: <BookOpen size={24} />, color: 'from-amber-500 to-yellow-500' },
];

export default function HomePage({ onNavigate }: { onNavigate: (p: Page) => void }) {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative pt-20 pb-12 px-4 overflow-hidden border-b border-line">
        {/* Topographic contour backdrop — the app framed as a map of the model */}
        <ContourField />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="flex items-center justify-center gap-2 mb-6 animate-fade-in-up">
            <ContourGlyph />
            <span className="caption">An Interactive Atlas of Regularization</span>
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight mb-5 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            ML Regularization
            <br />
            Explorer
          </h1>

          <p className="text-lg sm:text-xl text-ink-soft max-w-2xl mx-auto mb-9 leading-relaxed animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            See how regularization actually prevents overfitting — reframed as a
            <span className="text-ink font-medium"> map of the model</span>: decision boundaries
            drawn like contour lines, loss surfaces shaded like terrain relief.
          </p>

          <div className="flex flex-wrap justify-center gap-3 mb-14 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <button
              onClick={() => onNavigate('comparison')}
              className="px-6 py-3 bg-accent hover:bg-[#cf4c1f] rounded-sm font-semibold uppercase tracking-wide transition-colors flex items-center gap-2"
              style={{ color: '#fff' }}
            >
              <FlaskConical size={18} />
              Open Comparison Lab
              <ArrowRight size={16} />
            </button>
            <button
              onClick={() => onNavigate('boundary')}
              className="px-6 py-3 rounded-sm border border-ink text-ink hover:bg-ink hover:text-paper font-semibold uppercase tracking-wide transition-colors flex items-center gap-2"
            >
              <BarChart3 size={18} />
              Try Decision Boundary
            </button>
          </div>

          {/* Key concepts — a single figure with hairline dividers */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-line border border-line rounded-md overflow-hidden max-w-3xl mx-auto animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
            {[
              { icon: <Eye size={18} />, title: 'Visualize', desc: 'See the effect on weights, boundaries & loss' },
              { icon: <Zap size={18} />, title: 'Interact', desc: 'Adjust parameters and see instant results' },
              { icon: <Shield size={18} />, title: 'Understand', desc: 'Learn when and why to use each technique' },
            ].map((item, i) => (
              <div key={item.title} className="bg-card p-5 text-left">
                <div className="flex items-center justify-between mb-3">
                  <div className="inline-flex items-center justify-center w-9 h-9 rounded-sm bg-ink text-paper">
                    {item.icon}
                  </div>
                  <span className="font-mono text-[10px] text-dark-300">0{i + 1}</span>
                </div>
                <div className="text-sm font-semibold text-ink">{item.title}</div>
                <div className="text-xs text-ink-soft mt-1 leading-relaxed">{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Techniques Overview */}
      <section className="py-14 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8">
            <div className="caption mb-2">01 — Techniques</div>
            <h2 className="text-3xl font-bold text-ink">Regularization Techniques</h2>
            <p className="text-ink-soft text-sm mt-1">Explore each technique with interactive visualizations</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {TECHNIQUES.map(t => (
              <button
                key={t.name}
                onClick={() => onNavigate('deepdive')}
                className="glass-card rounded-md p-4 text-left hover:bg-line/40 transition-colors group cursor-pointer"
              >
                <div className="w-6 h-1.5 mb-3" style={{ background: t.colorHex }} />
                <div className="text-sm font-semibold text-ink mb-1">{t.name}</div>
                <div className="text-[10px] text-dark-300 leading-tight">{t.desc}</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-14 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8">
            <div className="caption mb-2">02 — Toolkit</div>
            <h2 className="text-3xl font-bold text-ink">Interactive Features</h2>
            <p className="text-ink-soft text-sm mt-1">Everything you need to master regularization</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f, i) => (
              <button
                key={f.id}
                onClick={() => onNavigate(f.id)}
                className="glass-card rounded-xl p-5 text-left hover:bg-white/5 transition-all group cursor-pointer animate-fade-in-up"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="inline-flex items-center justify-center w-11 h-11 rounded-sm bg-ink mb-3">
                  <span className="text-paper">{f.icon}</span>
                </div>
                <h3 className="font-bold text-ink mb-1 group-hover:text-accent transition-colors">{f.title}</h3>
                <p className="text-xs text-dark-200 leading-relaxed">{f.desc}</p>
                <div className="flex items-center gap-1 text-xs text-dark-300 mt-3 group-hover:text-ink transition-colors">
                  Explore <ArrowRight size={12} />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Bias-Variance Section */}
      <section className="py-14 px-4">
        <div className="max-w-4xl mx-auto glass-card rounded-md p-8">
          <div className="text-center mb-8">
            <div className="caption mb-2">03 — Theory</div>
            <h2 className="text-3xl font-bold text-ink">The Bias-Variance Tradeoff</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-line border border-line rounded-md overflow-hidden">
            {[
              { variant: 'flat' as const, color: '#b8a56b', title: 'Underfitting', desc: 'High bias, low variance. Model is too simple to capture patterns.', note: 'Too much regularization' },
              { variant: 'balanced' as const, color: '#7a9b76', title: 'Sweet Spot', desc: 'Balanced bias and variance. Model generalizes well.', note: 'Just right' },
              { variant: 'jagged' as const, color: '#c46a4a', title: 'Overfitting', desc: 'Low bias, high variance. Model memorizes noise.', note: 'No regularization' },
            ].map(s => (
              <div key={s.title} className="bg-card p-5 text-center space-y-2">
                <TerrainLine variant={s.variant} color={s.color} />
                <h3 className="font-semibold" style={{ color: s.color }}>{s.title}</h3>
                <p className="text-xs text-ink-soft leading-relaxed">{s.desc}</p>
                <div className="caption pt-1">{s.note}</div>
              </div>
            ))}
          </div>
          <div className="mt-8 mx-auto max-w-md">
            <BiasVarianceDiagram />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-white/5 text-center text-dark-300 text-xs">
        <p>ML Regularization Explorer — Interactive Machine Learning Education</p>
        <p className="mt-1">Built for learning. All training happens in your browser.</p>
      </footer>
    </div>
  );
}

function BiasVarianceDiagram() {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 400, h = 160;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, w, h);

    const pad = { l: 40, r: 20, t: 20, b: 30 };
    const cw = w - pad.l - pad.r;
    const ch = h - pad.t - pad.b;

    // Draw bias curve (decreasing)
    ctx.beginPath();
    ctx.strokeStyle = '#c46a4a';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 100; i++) {
      const x = pad.l + (i / 100) * cw;
      const y = pad.t + ch * (0.1 + 0.7 * Math.exp(-i / 25));
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Draw variance curve (increasing)
    ctx.beginPath();
    ctx.strokeStyle = '#2e4057';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 100; i++) {
      const x = pad.l + (i / 100) * cw;
      const y = pad.t + ch * (0.8 - 0.7 * (1 - Math.exp(-i / 30)));
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Draw total error (U-shape)
    ctx.beginPath();
    ctx.strokeStyle = '#7a9b76';
    ctx.lineWidth = 2.5;
    for (let i = 0; i <= 100; i++) {
      const x = pad.l + (i / 100) * cw;
      const bias = 0.1 + 0.7 * Math.exp(-i / 25);
      const variance = 0.8 - 0.7 * (1 - Math.exp(-i / 30));
      const y = pad.t + ch * ((bias + (1 - variance)) / 2 + 0.05);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Sweet spot vertical line
    const sweetX = pad.l + 0.35 * cw;
    ctx.strokeStyle = 'rgba(35,32,28,0.18)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(sweetX, pad.t);
    ctx.lineTo(sweetX, pad.t + ch);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#7a9b76';
    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Sweet Spot', sweetX, pad.t + ch + 15);

    // Labels
    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#c46a4a';
    ctx.fillText('Bias²', w - 65, pad.t + 15);
    ctx.fillStyle = '#2e4057';
    ctx.fillText('Variance', w - 65, pad.t + 30);
    ctx.fillStyle = '#7a9b76';
    ctx.fillText('Total', w - 65, pad.t + 45);

    // Axes
    ctx.strokeStyle = 'rgba(35,32,28,0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.l, pad.t);
    ctx.lineTo(pad.l, pad.t + ch);
    ctx.lineTo(pad.l + cw, pad.t + ch);
    ctx.stroke();

    ctx.fillStyle = 'rgba(90,85,76,0.85)';
    ctx.font = '9px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Model Complexity →', pad.l + cw / 2, h - 3);

    ctx.save();
    ctx.translate(10, pad.t + ch / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Error →', 0, 0);
    ctx.restore();

  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '400px', height: '160px', maxWidth: '100%' }}
      className="mx-auto"
    />
  );
}

// Faint topographic contour rings behind the hero — two "hills" of a loss landscape
function ContourField() {
  const hills = [
    { cx: 430, cy: 250, n: 7, base: 30, gx: 42, gy: 30, rot: -14 },
    { cx: 1010, cy: 300, n: 8, base: 24, gx: 34, gy: 26, rot: 12 },
  ];
  return (
    <svg
      className="absolute inset-0 h-full w-full pointer-events-none"
      viewBox="0 0 1440 560"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {hills.flatMap((h, hi) =>
        Array.from({ length: h.n }).map((_, i) => (
          <ellipse
            key={`${hi}-${i}`}
            cx={h.cx}
            cy={h.cy}
            rx={h.base + i * h.gx}
            ry={h.base + i * h.gy}
            transform={`rotate(${h.rot} ${h.cx} ${h.cy})`}
            fill="none"
            stroke="#e2dccf"
            strokeWidth={1}
            opacity={Math.max(0.12, 0.6 - i * 0.07)}
          />
        ))
      )}
    </svg>
  );
}

// Tiny terrain profile: flat (underfit) → gentle (balanced) → jagged (overfit)
function TerrainLine({ variant, color }: { variant: 'flat' | 'balanced' | 'jagged'; color: string }) {
  const d =
    variant === 'flat'
      ? 'M2,20 C 26,18 60,18 86,20'
      : variant === 'balanced'
      ? 'M2,24 C 24,6 60,6 86,24'
      : 'M2,24 L14,9 L23,21 L33,7 L43,23 L53,9 L64,22 L74,8 L86,21';
  return (
    <svg width="88" height="28" viewBox="0 0 88 28" fill="none" aria-hidden="true" className="mx-auto">
      <path d={d} stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Small concentric-ring glyph used as a map marker in captions
function ContourGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="text-ink-soft">
      <circle cx="8" cy="8" r="2" fill="none" stroke="currentColor" strokeWidth="1" />
      <circle cx="8" cy="8" r="4.6" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.6" />
      <circle cx="8" cy="8" r="7.2" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.32" />
    </svg>
  );
}
