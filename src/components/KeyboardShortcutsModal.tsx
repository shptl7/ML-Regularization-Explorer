import React from 'react';
import { X, Keyboard } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { category: 'Navigation', items: [
    { keys: ['H'], description: 'Go to Home' },
    { keys: ['C'], description: 'Go to Comparison Lab' },
    { keys: ['D'], description: 'Go to Deep Dive' },
    { keys: ['B'], description: 'Go to Boundary Playground' },
    { keys: ['L'], description: 'Go to Loss Landscape' },
    { keys: ['Q'], description: 'Go to Quiz' },
    { keys: ['R'], description: 'Go to Resources' },
  ]},
  { category: 'Actions', items: [
    { keys: ['Space'], description: 'Play/Pause animation' },
    { keys: ['Enter'], description: 'Train model' },
    { keys: ['Esc'], description: 'Reset / Close modal' },
    { keys: ['Shift', '?'], description: 'Show this help' },
  ]},
  { category: 'Comparison Lab', items: [
    { keys: ['1'], description: 'Show 2 panels' },
    { keys: ['2'], description: 'Show 3 panels' },
    { keys: ['3'], description: 'Show 4 panels' },
  ]},
];

export default function KeyboardShortcutsModal({ isOpen, onClose }: Props) {
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative glass-card rounded-2xl p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto animate-fade-in-up">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <Keyboard size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Keyboard Shortcuts</h2>
              <p className="text-xs text-dark-300">Navigate faster with your keyboard</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/10 text-dark-300 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6">
          {SHORTCUTS.map(category => (
            <div key={category.category}>
              <h3 className="text-xs font-bold text-dark-300 uppercase mb-3">{category.category}</h3>
              <div className="space-y-2">
                {category.items.map((shortcut, i) => (
                  <div key={i} className="flex items-center justify-between py-1.5">
                    <span className="text-sm text-dark-100">{shortcut.description}</span>
                    <div className="flex gap-1">
                      {shortcut.keys.map((key, j) => (
                        <React.Fragment key={key}>
                          {j > 0 && <span className="text-dark-400 text-xs">+</span>}
                          <kbd className="px-2 py-1 bg-dark-700 rounded text-xs font-mono text-white border border-white/10">
                            {key}
                          </kbd>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-white/5 text-center">
          <p className="text-xs text-dark-400">
            Press <kbd className="px-1.5 py-0.5 bg-dark-700 rounded text-[10px] font-mono">Esc</kbd> to close
          </p>
        </div>
      </div>
    </div>
  );
}
