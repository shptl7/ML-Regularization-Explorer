import React from 'react';
import Navigation, { type Page } from './components/Navigation';
import KeyboardShortcutsModal from './components/KeyboardShortcutsModal';
import HomePage from './pages/HomePage';
import ComparisonLab from './pages/ComparisonLab';
import DeepDivePage from './pages/DeepDivePage';
import BoundaryPlayground from './pages/BoundaryPlayground';
import LossLandscape from './pages/LossLandscape';
import QuizPage from './pages/QuizPage';
import ResourcesPage from './pages/ResourcesPage';
import AugmentationPage from './pages/AugmentationPage';
import OptimizerPage from './pages/OptimizerPage';
import TutorialPage from './pages/TutorialPage';
import ChallengePage from './pages/ChallengePage';
import AtlasPage from './pages/AtlasPage';
import WelcomeTour from './components/WelcomeTour';
import { useKeyboardShortcuts } from './hooks/useKeyboard';
import { useProgress } from './hooks/useProgress';

const PAGES: Page[] = ['home', 'tutorial', 'comparison', 'deepdive', 'boundary', 'landscape', 'augmentation', 'optimizer', 'atlas', 'challenge', 'quiz', 'resources'];
const pageFromHash = (): Page => {
  const h = window.location.hash.replace(/^#\/?/, '');
  return (PAGES as string[]).includes(h) ? (h as Page) : 'home';
};

export default function App() {
  const [page, setPage] = React.useState<Page>(pageFromHash);
  const [showShortcuts, setShowShortcuts] = React.useState(false);
  const { visitPage } = useProgress();

  // The URL hash is the single source of truth, so pages are deep-linkable and
  // the browser back/forward buttons work.
  const navigate = React.useCallback((p: Page) => {
    if (pageFromHash() === p) {
      setPage(p); // already at this hash — just ensure state matches
    } else {
      window.location.hash = p; // triggers the hashchange sync below
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  React.useEffect(() => {
    const sync = () => {
      const p = pageFromHash();
      setPage(p);
      visitPage(p);
    };
    sync(); // honor a deep link on first load
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, [visitPage]);

  // Keyboard shortcuts
  useKeyboardShortcuts([
    { key: 'h', description: 'Home', action: () => navigate('home') },
    { key: 'c', description: 'Comparison', action: () => navigate('comparison') },
    { key: 'd', description: 'Deep Dive', action: () => navigate('deepdive') },
    { key: 'b', description: 'Boundary', action: () => navigate('boundary') },
    { key: 'l', description: 'Landscape', action: () => navigate('landscape') },
    { key: 'q', description: 'Quiz', action: () => navigate('quiz') },
    { key: 'r', description: 'Resources', action: () => navigate('resources') },
    { key: 'a', description: 'Augmentation', action: () => navigate('augmentation') },
    { key: 'o', description: 'Optimizer', action: () => navigate('optimizer') },
    { key: 't', description: 'Tutorial', action: () => navigate('tutorial') },
    { key: 'g', description: 'Challenge', action: () => navigate('challenge') },
    { key: '?', shift: true, description: 'Show shortcuts', action: () => setShowShortcuts(true) },
    { key: 'Escape', description: 'Close modal', action: () => setShowShortcuts(false) },
  ]);

  return (
    <div className="min-h-screen bg-dark-900 text-white">
      <Navigation current={page} onChange={navigate} />
      
      {page === 'home' && <HomePage onNavigate={navigate} />}
      {page === 'comparison' && <ComparisonLab />}
      {page === 'deepdive' && <DeepDivePage />}
      {page === 'boundary' && <BoundaryPlayground />}
      {page === 'landscape' && <LossLandscape />}
      {page === 'quiz' && <QuizPage />}
      {page === 'resources' && <ResourcesPage />}
      {page === 'augmentation' && <AugmentationPage />}
      {page === 'optimizer' && <OptimizerPage />}
      {page === 'tutorial' && <TutorialPage onNavigate={navigate} />}
      {page === 'challenge' && <ChallengePage />}
      {page === 'atlas' && <AtlasPage />}

      <KeyboardShortcutsModal isOpen={showShortcuts} onClose={() => setShowShortcuts(false)} />

      {/* Keyboard shortcut hint */}
      <div className="fixed bottom-4 right-4 z-40">
        <button
          onClick={() => setShowShortcuts(true)}
          className="px-3 py-1.5 glass-card rounded-lg text-xs text-dark-300 hover:text-white transition-colors"
        >
          Press <kbd className="px-1 py-0.5 bg-dark-600 rounded text-[10px] font-mono mx-1">?</kbd> for shortcuts
        </button>
      </div>

      <WelcomeTour onGetStarted={() => navigate('comparison')} />
    </div>
  );
}
