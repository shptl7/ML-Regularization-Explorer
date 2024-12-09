
import { Trophy, Clock, Target, Star, X } from 'lucide-react';
import { useProgress, ACHIEVEMENTS } from '../hooks/useProgress';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function ProgressDisplay({ isOpen, onClose }: Props) {
  const { progress, getCompletionPercentage, resetProgress } = useProgress();

  if (!isOpen) return null;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins >= 60) {
      const hours = Math.floor(mins / 60);
      return `${hours}h ${mins % 60}m`;
    }
    return `${mins}m ${secs}s`;
  };

  const completion = getCompletionPercentage();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative glass-card rounded-2xl p-6 max-w-md w-full max-h-[80vh] overflow-y-auto animate-fade-in-up">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center">
              <Trophy size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Your Progress</h2>
              <p className="text-xs text-dark-300">Track your learning journey</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/10 text-dark-300 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Completion */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-dark-200">Overall Progress</span>
            <span className="text-sm font-bold text-white">{completion}%</span>
          </div>
          <div className="w-full h-3 bg-dark-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full transition-all duration-500"
              style={{ width: `${completion}%` }}
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-dark-700/50 rounded-xl p-3 text-center">
            <Target size={16} className="text-blue-400 mx-auto mb-1" />
            <div className="text-lg font-bold text-white">{progress.visitedPages.length}/11</div>
            <div className="text-[10px] text-dark-400">Pages Visited</div>
          </div>
          <div className="bg-dark-700/50 rounded-xl p-3 text-center">
            <Star size={16} className="text-yellow-400 mx-auto mb-1" />
            <div className="text-lg font-bold text-white">{progress.achievements.length}</div>
            <div className="text-[10px] text-dark-400">Achievements</div>
          </div>
          <div className="bg-dark-700/50 rounded-xl p-3 text-center">
            <Clock size={16} className="text-green-400 mx-auto mb-1" />
            <div className="text-lg font-bold text-white">{formatTime(progress.totalTimeSpent)}</div>
            <div className="text-[10px] text-dark-400">Time Spent</div>
          </div>
        </div>

        {/* Achievements */}
        <div className="mb-6">
          <h3 className="text-sm font-bold text-white mb-3">Achievements</h3>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(ACHIEVEMENTS).map(([id, achievement]) => {
              const unlocked = progress.achievements.includes(id);
              return (
                <div
                  key={id}
                  className={`rounded-xl p-3 transition-all ${
                    unlocked 
                      ? 'bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/20' 
                      : 'bg-dark-700/30 opacity-50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{achievement.icon}</span>
                    <div>
                      <div className={`text-xs font-bold ${unlocked ? 'text-white' : 'text-dark-400'}`}>
                        {achievement.name}
                      </div>
                      <div className="text-[10px] text-dark-400">{achievement.description}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quiz Score */}
        {progress.completedQuiz && (
          <div className="mb-6 bg-purple-500/10 border border-purple-500/20 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-purple-400">Quiz Best Score</span>
              <span className="text-xl font-bold text-white">{progress.quizScore}/12</span>
            </div>
          </div>
        )}

        {/* Reset */}
        <button
          onClick={() => {
            if (confirm('Are you sure you want to reset all progress?')) {
              resetProgress();
              onClose();
            }
          }}
          className="w-full py-2 rounded-lg border border-red-500/30 text-red-400 text-xs font-medium hover:bg-red-500/10 transition-colors"
        >
          Reset Progress
        </button>
      </div>
    </div>
  );
}
