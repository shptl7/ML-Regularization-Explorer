import React from 'react';
import { Brain, FlaskConical, Layers, Mountain, HelpCircle, BookOpen, BarChart3, Menu, X, Trophy, GraduationCap, Sliders, Wand2 } from 'lucide-react';

export type Page = 'home' | 'comparison' | 'deepdive' | 'boundary' | 'landscape' | 'quiz' | 'resources' | 'augmentation' | 'optimizer' | 'tutorial' | 'challenge';

const NAV_ITEMS: { id: Page; label: string; icon: React.ReactNode; group?: string }[] = [
  { id: 'home', label: 'Home', icon: <Brain size={18} /> },
  { id: 'tutorial', label: 'Tutorial', icon: <GraduationCap size={18} />, group: 'learn' },
  { id: 'comparison', label: 'Comparison Lab', icon: <FlaskConical size={18} />, group: 'explore' },
  { id: 'deepdive', label: 'Deep Dive', icon: <Layers size={18} />, group: 'explore' },
  { id: 'boundary', label: 'Boundary', icon: <BarChart3 size={18} />, group: 'explore' },
  { id: 'landscape', label: 'Landscape', icon: <Mountain size={18} />, group: 'explore' },
  { id: 'augmentation', label: 'Augmentation', icon: <Wand2 size={18} />, group: 'advanced' },
  { id: 'optimizer', label: 'LR Schedules', icon: <Sliders size={18} />, group: 'advanced' },
  { id: 'challenge', label: 'Challenge', icon: <Trophy size={18} />, group: 'practice' },
  { id: 'quiz', label: 'Quiz', icon: <HelpCircle size={18} />, group: 'practice' },
  { id: 'resources', label: 'Resources', icon: <BookOpen size={18} /> },
];

export default function Navigation({ current, onChange }: { current: Page; onChange: (p: Page) => void }) {
  const [open, setOpen] = React.useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <button onClick={() => onChange('home')} className="flex items-center gap-2 font-bold text-lg">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <Brain size={16} className="text-white" />
          </div>
          <span className="hidden sm:inline gradient-text">RegExplorer</span>
        </button>

        {/* Desktop nav */}
        <div className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => onChange(item.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200
                ${current === item.id
                  ? 'bg-blue-500/15 text-blue-400'
                  : 'text-dark-200 hover:text-white hover:bg-white/5'}`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setOpen(!open)}
          className="lg:hidden p-2 rounded-lg hover:bg-white/5 text-dark-200"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="lg:hidden glass-card border-t border-white/5 py-2 px-4">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => { onChange(item.id); setOpen(false); }}
              className={`flex items-center gap-2 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-all
                ${current === item.id
                  ? 'bg-blue-500/15 text-blue-400'
                  : 'text-dark-200 hover:text-white hover:bg-white/5'}`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </nav>
  );
}
