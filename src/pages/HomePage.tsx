import React from 'react';
import { FlaskConical, Layers, BarChart3, Mountain, HelpCircle, BookOpen, ArrowRight, Sparkles, Zap, Shield, Eye, Trophy, GraduationCap, Wand2, Sliders } from 'lucide-react';
import type { Page } from '../components/Navigation';

const TECHNIQUES = [
  { name: 'L1 (Lasso)', color: 'bg-green-500', desc: 'Drives weights to zero → sparse models', icon: '📐' },
  { name: 'L2 (Ridge)', color: 'bg-blue-500', desc: 'Shrinks weights → smooth solutions', icon: '🔵' },
  { name: 'Elastic Net', color: 'bg-cyan-500', desc: 'Best of both L1 and L2', icon: '🔗' },
  { name: 'Dropout', color: 'bg-purple-500', desc: 'Random neuron deactivation', icon: '🎲' },
  { name: 'Weight Decay', color: 'bg-yellow-500', desc: 'Direct weight penalty in optimizer', icon: '⚖️' },
  { name: 'Early Stopping', color: 'bg-red-500', desc: 'Stop training at the right time', icon: '🛑' },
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
      <section className="relative pt-24 pb-16 px-4 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
          <div className="absolute top-40 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-cyan-500/3 rounded-full blur-3xl" />
        </div>

        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-card text-xs font-medium text-dark-100 mb-6 animate-fade-in-up">
            <Sparkles size={14} className="text-yellow-400" />
            Interactive ML Education
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black tracking-tight mb-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <span className="text-white">ML Regularization</span>
            <br />
            <span className="gradient-text">Explorer</span>
          </h1>

          <p className="text-lg sm:text-xl text-dark-200 max-w-2xl mx-auto mb-8 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            See how regularization techniques actually prevent overfitting —
            <span className="text-white font-medium"> visually and interactively</span>
          </p>

          <div className="flex flex-wrap justify-center gap-3 mb-12 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <button
              onClick={() => onNavigate('comparison')}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl font-semibold text-white shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 transition-all hover:scale-105 flex items-center gap-2"
            >
              <FlaskConical size={18} />
              Open Comparison Lab
              <ArrowRight size={16} />
            </button>
            <button
              onClick={() => onNavigate('boundary')}
              className="px-6 py-3 glass-card rounded-xl font-semibold text-dark-100 hover:text-white hover:bg-white/10 transition-all flex items-center gap-2"
            >
              <BarChart3 size={18} />
              Try Decision Boundary
            </button>
          </div>

          {/* Key concepts */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
            {[
              { icon: <Eye size={20} />, title: 'Visualize', desc: 'See the effect on weights, boundaries & loss' },
              { icon: <Zap size={20} />, title: 'Interact', desc: 'Adjust parameters and see instant results' },
              { icon: <Shield size={20} />, title: 'Understand', desc: 'Learn when and why to use each technique' },
            ].map(item => (
              <div key={item.title} className="glass-card-light rounded-xl p-4 text-center">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-white/5 text-blue-400 mb-2">
                  {item.icon}
                </div>
                <div className="text-sm font-semibold text-white">{item.title}</div>
                <div className="text-xs text-dark-200 mt-1">{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Techniques Overview */}
      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-white text-center mb-2">Regularization Techniques</h2>
          <p className="text-dark-200 text-center mb-8 text-sm">Explore each technique with interactive visualizations</p>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {TECHNIQUES.map(t => (
              <button
                key={t.name}
                onClick={() => onNavigate('deepdive')}
                className="glass-card rounded-xl p-4 text-center hover:bg-white/5 transition-all hover:scale-105 group cursor-pointer"
              >
                <div className="text-2xl mb-2">{t.icon}</div>
                <div className="text-sm font-semibold text-white mb-1">{t.name}</div>
                <div className="text-[10px] text-dark-300 leading-tight">{t.desc}</div>
                <div className={`w-full h-0.5 ${t.color} rounded-full mt-3 opacity-40 group-hover:opacity-100 transition-opacity`} />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-white text-center mb-2">Interactive Features</h2>
          <p className="text-dark-200 text-center mb-8 text-sm">Everything you need to master regularization</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f, i) => (
              <button
                key={f.id}
                onClick={() => onNavigate(f.id)}
                className="glass-card rounded-xl p-5 text-left hover:bg-white/5 transition-all group cursor-pointer animate-fade-in-up"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} mb-3 shadow-lg`}>
                  <span className="text-white">{f.icon}</span>
                </div>
                <h3 className="font-bold text-white mb-1 group-hover:text-blue-400 transition-colors">{f.title}</h3>
                <p className="text-xs text-dark-200 leading-relaxed">{f.desc}</p>
                <div className="flex items-center gap-1 text-xs text-dark-300 mt-3 group-hover:text-blue-400 transition-colors">
                  Explore <ArrowRight size={12} />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Bias-Variance Section */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto glass-card rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-white text-center mb-6">The Bias-Variance Tradeoff</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div className="space-y-3">
              <div className="text-4xl">🎯</div>
              <h3 className="font-semibold text-orange-400">Underfitting</h3>
              <p className="text-xs text-dark-200">High bias, low variance. Model is too simple to capture patterns.</p>
              <div className="text-xs font-mono text-dark-300">Too much regularization</div>
            </div>
            <div className="space-y-3">
              <div className="text-4xl">✨</div>
              <h3 className="font-semibold text-green-400">Sweet Spot</h3>
              <p className="text-xs text-dark-200">Balanced bias and variance. Model generalizes well.</p>
              <div className="text-xs font-mono text-dark-300">Just right</div>
            </div>
            <div className="space-y-3">
              <div className="text-4xl">🌊</div>
              <h3 className="font-semibold text-red-400">Overfitting</h3>
              <p className="text-xs text-dark-200">Low bias, high variance. Model memorizes noise.</p>
              <div className="text-xs font-mono text-dark-300">No regularization</div>
            </div>
          </div>
          <div className="mt-6 mx-auto max-w-md">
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
    ctx.strokeStyle = '#f97316';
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
    ctx.strokeStyle = '#3b82f6';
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
    ctx.strokeStyle = '#22c55e';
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
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(sweetX, pad.t);
    ctx.lineTo(sweetX, pad.t + ch);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#22c55e';
    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Sweet Spot', sweetX, pad.t + ch + 15);

    // Labels
    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f97316';
    ctx.fillText('Bias²', w - 65, pad.t + 15);
    ctx.fillStyle = '#3b82f6';
    ctx.fillText('Variance', w - 65, pad.t + 30);
    ctx.fillStyle = '#22c55e';
    ctx.fillText('Total', w - 65, pad.t + 45);

    // Axes
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.l, pad.t);
    ctx.lineTo(pad.l, pad.t + ch);
    ctx.lineTo(pad.l + cw, pad.t + ch);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.font = '9px JetBrains Mono, monospace';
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
