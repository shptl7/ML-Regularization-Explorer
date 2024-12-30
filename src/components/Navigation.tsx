import React from 'react';
import { Brain, FlaskConical, Layers, Mountain, HelpCircle, BookOpen, BarChart3, Menu, X, Trophy, GraduationCap, Sliders, Wand2, Map, ChevronDown } from 'lucide-react';

export type Page = 'home' | 'comparison' | 'deepdive' | 'boundary' | 'landscape' | 'quiz' | 'resources' | 'augmentation' | 'optimizer' | 'tutorial' | 'challenge' | 'atlas';

const META: Record<Page, { label: string; icon: React.ReactNode }> = {
  home: { label: 'Home', icon: <Brain size={16} /> },
  tutorial: { label: 'Tutorial', icon: <GraduationCap size={16} /> },
  comparison: { label: 'Comparison Lab', icon: <FlaskConical size={16} /> },
  deepdive: { label: 'Deep Dive', icon: <Layers size={16} /> },
  boundary: { label: 'Boundary Playground', icon: <BarChart3 size={16} /> },
  landscape: { label: 'Loss Landscape', icon: <Mountain size={16} /> },
  augmentation: { label: 'Data Augmentation', icon: <Wand2 size={16} /> },
  optimizer: { label: 'LR Schedules', icon: <Sliders size={16} /> },
  challenge: { label: 'Challenge Mode', icon: <Trophy size={16} /> },
  quiz: { label: 'Quiz', icon: <HelpCircle size={16} /> },
  resources: { label: 'Resources', icon: <BookOpen size={16} /> },
  atlas: { label: 'Dataset Atlas', icon: <Map size={16} /> },
};

// Top-level structure: a few direct links + two grouped menus keeps the bar uncluttered.
const DIRECT_LEFT: Page[] = ['home', 'tutorial'];
const GROUPS: { key: string; label: string; items: Page[] }[] = [
  { key: 'explore', label: 'Explore', items: ['comparison', 'deepdive', 'boundary', 'landscape', 'augmentation', 'optimizer', 'atlas'] },
  { key: 'practice', label: 'Practice', items: ['challenge', 'quiz'] },
];
const DIRECT_RIGHT: Page[] = ['resources'];

export default function Navigation({ current, onChange }: { current: Page; onChange: (p: Page) => void }) {
  const [open, setOpen] = React.useState(false); // mobile sheet
  const [menu, setMenu] = React.useState<string | null>(null); // open desktop group

  const go = (p: Page) => { onChange(p); setMenu(null); setOpen(false); };

  // Close an open dropdown on Escape (keyboard accessibility)
  React.useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menu]);

  const directBtn = (p: Page) => (
    <button
      key={p}
      onClick={() => go(p)}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-[13px] font-medium transition-all duration-150
        ${current === p ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink hover:bg-line/60'}`}
    >
      {META[p].icon}
      {META[p].label}
    </button>
  );

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-card border-b border-line">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <button onClick={() => go('home')} className="flex items-center gap-2.5 shrink-0">
          <div className="w-7 h-7 rounded-sm bg-ink flex items-center justify-center">
            <Brain size={15} className="text-paper" />
          </div>
          <span className="hidden sm:inline font-display text-lg font-semibold tracking-tight text-ink">
            Reg<span className="text-accent">·</span>Explorer
          </span>
        </button>

        {/* Desktop nav */}
        <div className="hidden lg:flex items-center gap-0.5">
          {DIRECT_LEFT.map(directBtn)}

          {GROUPS.map(group => {
            const groupActive = group.items.includes(current);
            const isOpen = menu === group.key;
            return (
              <div key={group.key} className="relative">
                <button
                  onClick={() => setMenu(isOpen ? null : group.key)}
                  aria-haspopup="true"
                  aria-expanded={isOpen}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-sm text-[13px] font-medium transition-all duration-150
                    ${groupActive ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink hover:bg-line/60'}`}
                >
                  {group.label}
                  <ChevronDown size={13} className={`transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setMenu(null)} />
                    <div className="absolute right-0 top-full mt-1.5 w-56 glass-card rounded-sm p-1 z-50 shadow-lg">
                      <div className="caption px-2.5 py-1.5">{group.label}</div>
                      {group.items.map(p => (
                        <button
                          key={p}
                          onClick={() => go(p)}
                          className={`flex items-center gap-2.5 w-full px-2.5 py-2 rounded-sm text-[13px] font-medium text-left transition-colors
                            ${current === p ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink hover:bg-line/60'}`}
                        >
                          {META[p].icon}
                          {META[p].label}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            );
          })}

          {DIRECT_RIGHT.map(directBtn)}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation menu"
          className="lg:hidden p-2 rounded-sm hover:bg-line/60 text-ink-soft"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile sheet — grouped with captions */}
      {open && (
        <div className="lg:hidden bg-card border-t border-line py-3 px-4 space-y-3 max-h-[80vh] overflow-y-auto">
          <div className="space-y-0.5">
            {DIRECT_LEFT.map(mobileItem(current, go))}
          </div>
          {GROUPS.map(group => (
            <div key={group.key} className="space-y-0.5">
              <div className="caption px-3 pt-1">{group.label}</div>
              {group.items.map(mobileItem(current, go))}
            </div>
          ))}
          <div className="space-y-0.5">
            {DIRECT_RIGHT.map(mobileItem(current, go))}
          </div>
        </div>
      )}
    </nav>
  );
}

function mobileItem(current: Page, go: (p: Page) => void) {
  return (p: Page) => (
    <button
      key={p}
      onClick={() => go(p)}
      className={`flex items-center gap-2 w-full px-3 py-2.5 rounded-sm text-sm font-medium transition-all
        ${current === p ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink hover:bg-line/60'}`}
    >
      {META[p].icon}
      {META[p].label}
    </button>
  );
}
