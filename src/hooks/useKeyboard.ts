import { useEffect, useCallback } from 'react';

export interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  action: () => void;
  description: string;
}

export function useKeyboardShortcuts(shortcuts: KeyboardShortcut[]) {
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Don't trigger if typing in an input
    if (
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLTextAreaElement ||
      event.target instanceof HTMLSelectElement
    ) {
      return;
    }

    for (const shortcut of shortcuts) {
      const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase();
      const ctrlMatch = shortcut.ctrl ? (event.ctrlKey || event.metaKey) : !event.ctrlKey && !event.metaKey;
      const shiftMatch = shortcut.shift ? event.shiftKey : !event.shiftKey;
      const altMatch = shortcut.alt ? event.altKey : !event.altKey;

      if (keyMatch && ctrlMatch && shiftMatch && altMatch) {
        event.preventDefault();
        shortcut.action();
        return;
      }
    }
  }, [shortcuts]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}

// Common shortcuts for the app
export function getGlobalShortcuts(navigate: (page: string) => void, actions: {
  togglePlay?: () => void;
  reset?: () => void;
  train?: () => void;
}): KeyboardShortcut[] {
  return [
    { key: 'h', description: 'Go to Home', action: () => navigate('home') },
    { key: 'c', description: 'Go to Comparison Lab', action: () => navigate('comparison') },
    { key: 'd', description: 'Go to Deep Dive', action: () => navigate('deepdive') },
    { key: 'b', description: 'Go to Boundary Playground', action: () => navigate('boundary') },
    { key: 'l', description: 'Go to Loss Landscape', action: () => navigate('landscape') },
    { key: 'q', description: 'Go to Quiz', action: () => navigate('quiz') },
    { key: 'r', description: 'Go to Resources', action: () => navigate('resources') },
    { key: '?', shift: true, description: 'Show Keyboard Shortcuts', action: () => {
      // This will be handled by the modal
    }},
    ...(actions.togglePlay ? [{ key: ' ', description: 'Play/Pause Animation', action: actions.togglePlay }] : []),
    ...(actions.reset ? [{ key: 'Escape', description: 'Reset', action: actions.reset }] : []),
    ...(actions.train ? [{ key: 'Enter', description: 'Train Model', action: actions.train }] : []),
  ];
}
