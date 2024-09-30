import { useState, useEffect, useCallback } from 'react';

export interface ProgressState {
  visitedPages: string[];
  completedQuiz: boolean;
  quizScore: number;
  exploredTechniques: string[];
  totalTimeSpent: number; // in seconds
  firstVisit: number;
  lastVisit: number;
  achievements: string[];
}

const STORAGE_KEY = 'ml-reg-explorer-progress';

const defaultProgress: ProgressState = {
  visitedPages: [],
  completedQuiz: false,
  quizScore: 0,
  exploredTechniques: [],
  totalTimeSpent: 0,
  firstVisit: Date.now(),
  lastVisit: Date.now(),
  achievements: [],
};

export function useProgress() {
  const [progress, setProgress] = useState<ProgressState>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return { ...defaultProgress, ...JSON.parse(stored) };
      }
    } catch {}
    return defaultProgress;
  });

  // Save to localStorage whenever progress changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {}
  }, [progress]);

  // Track time spent
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => ({
        ...prev,
        totalTimeSpent: prev.totalTimeSpent + 1,
        lastVisit: Date.now(),
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const visitPage = useCallback((page: string) => {
    setProgress(prev => {
      if (prev.visitedPages.includes(page)) return prev;
      const newVisited = [...prev.visitedPages, page];
      const achievements = [...prev.achievements];
      
      // Achievement: First Steps
      if (newVisited.length === 1 && !achievements.includes('first_steps')) {
        achievements.push('first_steps');
      }
      
      // Achievement: Explorer
      if (newVisited.length >= 5 && !achievements.includes('explorer')) {
        achievements.push('explorer');
      }
      
      // Achievement: Completionist
      if (newVisited.length >= 7 && !achievements.includes('completionist')) {
        achievements.push('completionist');
      }

      return { ...prev, visitedPages: newVisited, achievements };
    });
  }, []);

  const exploreTechnique = useCallback((technique: string) => {
    setProgress(prev => {
      if (prev.exploredTechniques.includes(technique)) return prev;
      const newExplored = [...prev.exploredTechniques, technique];
      const achievements = [...prev.achievements];
      
      // Achievement: Technique Master
      if (newExplored.length >= 6 && !achievements.includes('technique_master')) {
        achievements.push('technique_master');
      }

      return { ...prev, exploredTechniques: newExplored, achievements };
    });
  }, []);

  const completeQuiz = useCallback((score: number, total: number) => {
    setProgress(prev => {
      const achievements = [...prev.achievements];
      
      // Achievement: Quiz Taker
      if (!achievements.includes('quiz_taker')) {
        achievements.push('quiz_taker');
      }
      
      // Achievement: Quiz Master
      if (score / total >= 0.9 && !achievements.includes('quiz_master')) {
        achievements.push('quiz_master');
      }
      
      // Achievement: Perfect Score
      if (score === total && !achievements.includes('perfect_score')) {
        achievements.push('perfect_score');
      }

      return {
        ...prev,
        completedQuiz: true,
        quizScore: Math.max(prev.quizScore, score),
        achievements,
      };
    });
  }, []);

  const resetProgress = useCallback(() => {
    setProgress({ ...defaultProgress, firstVisit: Date.now(), lastVisit: Date.now() });
  }, []);

  const getCompletionPercentage = useCallback(() => {
    const totalPages = 7;
    const totalTechniques = 6;
    const pageWeight = 0.4;
    const techniqueWeight = 0.4;
    const quizWeight = 0.2;

    const pageCompletion = progress.visitedPages.length / totalPages;
    const techniqueCompletion = progress.exploredTechniques.length / totalTechniques;
    const quizCompletion = progress.completedQuiz ? 1 : 0;

    return Math.round(
      (pageCompletion * pageWeight + techniqueCompletion * techniqueWeight + quizCompletion * quizWeight) * 100
    );
  }, [progress]);

  return {
    progress,
    visitPage,
    exploreTechnique,
    completeQuiz,
    resetProgress,
    getCompletionPercentage,
  };
}

export const ACHIEVEMENTS: Record<string, { name: string; icon: string; description: string }> = {
  first_steps: { name: 'First Steps', icon: '👣', description: 'Visit your first page' },
  explorer: { name: 'Explorer', icon: '🧭', description: 'Visit 5 different pages' },
  completionist: { name: 'Completionist', icon: '🏅', description: 'Visit all pages' },
  technique_master: { name: 'Technique Master', icon: '🎓', description: 'Explore all 6 techniques' },
  quiz_taker: { name: 'Quiz Taker', icon: '📝', description: 'Complete the quiz' },
  quiz_master: { name: 'Quiz Master', icon: '🧠', description: 'Score 90%+ on the quiz' },
  perfect_score: { name: 'Perfect Score', icon: '💯', description: 'Get 100% on the quiz' },
};
