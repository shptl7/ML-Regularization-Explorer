import React from 'react';
import { CheckCircle, XCircle, ArrowRight, RotateCcw, Trophy, Brain } from 'lucide-react';

interface Question {
  id: number;
  type: 'multiple-choice' | 'visual-identify' | 'predict-outcome';
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  visual?: () => React.ReactNode;
}

const QUESTIONS: Question[] = [
  {
    id: 1, type: 'multiple-choice', difficulty: 'easy', category: 'Basics',
    question: 'What is the primary goal of regularization in machine learning?',
    options: ['Increase training speed', 'Prevent overfitting', 'Increase model complexity', 'Reduce training data needs'],
    correct: 1,
    explanation: 'Regularization techniques are designed to prevent overfitting by constraining the model, helping it generalize better to unseen data rather than memorizing the training set.',
  },
  {
    id: 2, type: 'multiple-choice', difficulty: 'easy', category: 'L1 vs L2',
    question: 'Which regularization technique is more likely to produce sparse models (weights exactly equal to zero)?',
    options: ['L2 (Ridge)', 'L1 (Lasso)', 'Dropout', 'Early Stopping'],
    correct: 1,
    explanation: 'L1 regularization (Lasso) adds |w| penalty, which has a diamond-shaped constraint region. The corners of this diamond sit on the axes, making it likely that some weights become exactly zero, creating sparse models.',
  },
  {
    id: 3, type: 'multiple-choice', difficulty: 'medium', category: 'L2',
    question: 'What shape is the constraint region for L2 regularization in 2D weight space?',
    options: ['Diamond', 'Circle', 'Square', 'Triangle'],
    correct: 1,
    explanation: 'L2 regularization adds w² penalty, which creates a circular (spherical in higher dimensions) constraint region. This means all weight directions are penalized equally.',
  },
  {
    id: 4, type: 'multiple-choice', difficulty: 'medium', category: 'Dropout',
    question: 'During inference (test time), how does Dropout behave?',
    options: ['Neurons are still randomly dropped', 'All neurons are active, weights are scaled', 'Only half the neurons are used', 'Dropout is reversed'],
    correct: 1,
    explanation: 'During inference, all neurons are active. With inverted dropout (most common), weights are scaled during training so no adjustment is needed at test time. This effectively averages predictions from many sub-networks.',
  },
  {
    id: 5, type: 'multiple-choice', difficulty: 'easy', category: 'Basics',
    question: 'What does the bias-variance tradeoff tell us?',
    options: [
      'Bias and variance are always equal',
      'Reducing bias always increases variance and vice versa',
      'More complex models always perform better',
      'Simple models always generalize better'
    ],
    correct: 1,
    explanation: 'The bias-variance tradeoff states that reducing one typically increases the other. Regularization helps find the sweet spot — enough complexity to capture patterns (low bias) while avoiding overfitting (low variance).',
  },
  {
    id: 6, type: 'multiple-choice', difficulty: 'medium', category: 'Elastic Net',
    question: 'What does Elastic Net combine?',
    options: ['L1 and Dropout', 'L1 and L2 penalties', 'L2 and Early Stopping', 'Dropout and Weight Decay'],
    correct: 1,
    explanation: 'Elastic Net linearly combines L1 and L2 penalties with a mixing parameter α. When α=1, it\'s pure L1; when α=0, it\'s pure L2. This gives the benefits of feature selection (L1) with the stability of L2.',
  },
  {
    id: 7, type: 'multiple-choice', difficulty: 'hard', category: 'Weight Decay',
    question: 'With the Adam optimizer, are L2 regularization and weight decay equivalent?',
    options: ['Yes, always equivalent', 'No, they are different with adaptive optimizers', 'Only for learning rate > 0.01', 'Depends on the batch size'],
    correct: 1,
    explanation: 'With SGD, L2 and weight decay are equivalent. But with Adam and other adaptive optimizers, the adaptive learning rates scale the L2 gradient differently, making them NOT equivalent. This is why AdamW (Adam with decoupled weight decay) was proposed.',
  },
  {
    id: 8, type: 'multiple-choice', difficulty: 'medium', category: 'Early Stopping',
    question: 'What metric does early stopping typically monitor?',
    options: ['Training loss only', 'Training accuracy only', 'Validation loss', 'Number of parameters'],
    correct: 2,
    explanation: 'Early stopping monitors the validation loss (or another validation metric). When it starts increasing while training loss continues to decrease, it indicates overfitting has begun, and training should stop.',
  },
  {
    id: 9, type: 'multiple-choice', difficulty: 'hard', category: 'Theory',
    question: 'For linear models, early stopping has been shown to be equivalent to which regularization?',
    options: ['L1 regularization', 'L2 regularization', 'Dropout', 'No regularization'],
    correct: 1,
    explanation: 'For linear models, early stopping implicitly constrains the model in a way that is mathematically equivalent to L2 regularization. The number of training iterations acts like the inverse of the regularization strength.',
  },
  {
    id: 10, type: 'multiple-choice', difficulty: 'hard', category: 'Dropout',
    question: 'A network layer has 10 neurons with 50% dropout. How many different sub-networks can be formed?',
    options: ['10', '20', '100', '1024'],
    correct: 3,
    explanation: 'With 10 neurons and each having 2 states (active/dropped), there are 2^10 = 1024 possible sub-networks. This is why dropout is described as training an exponential number of models simultaneously.',
  },
  {
    id: 11, type: 'multiple-choice', difficulty: 'easy', category: 'Basics',
    question: 'What happens when you use too much regularization?',
    options: ['The model overfits', 'The model underfits', 'Training becomes faster', 'The model memorizes training data'],
    correct: 1,
    explanation: 'Too much regularization constrains the model excessively, preventing it from learning the underlying patterns. This leads to underfitting — high bias, where both training and validation errors are high.',
  },
  {
    id: 12, type: 'multiple-choice', difficulty: 'medium', category: 'L1',
    question: 'Why is L1 regularization useful for feature selection?',
    options: [
      'It makes training faster',
      'It drives irrelevant feature weights to exactly zero',
      'It increases model accuracy',
      'It reduces the learning rate'
    ],
    correct: 1,
    explanation: 'L1 regularization tends to drive weights to exactly zero due to the geometry of its constraint region (diamond shape). Features with zero weights are effectively removed, performing automatic feature selection.',
  },
];

export default function QuizPage() {
  const [currentQ, setCurrentQ] = React.useState(0);
  const [selectedAnswer, setSelectedAnswer] = React.useState<number | null>(null);
  const [showExplanation, setShowExplanation] = React.useState(false);
  const [score, setScore] = React.useState(0);
  const [answered, setAnswered] = React.useState<boolean[]>(new Array(QUESTIONS.length).fill(false));
  const [isComplete, setIsComplete] = React.useState(false);


  const question = QUESTIONS[currentQ];

  const handleAnswer = (idx: number) => {
    if (showExplanation) return;
    setSelectedAnswer(idx);
    setShowExplanation(true);
    if (idx === question.correct) {
      setScore(s => s + 1);
    }
    const newAnswered = [...answered];
    newAnswered[currentQ] = true;
    setAnswered(newAnswered);
  };

  const nextQuestion = () => {
    if (currentQ < QUESTIONS.length - 1) {
      setCurrentQ(currentQ + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      setIsComplete(true);
    }
  };

  const restart = () => {
    setCurrentQ(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setScore(0);
    setAnswered(new Array(QUESTIONS.length).fill(false));
    setIsComplete(false);
  };

  const difficultyColors = { easy: 'text-green-400 bg-green-500/10', medium: 'text-yellow-400 bg-yellow-500/10', hard: 'text-red-400 bg-red-500/10' };

  if (isComplete) {
    const pct = (score / QUESTIONS.length) * 100;
    return (
      <div className="pt-16 min-h-screen px-4 pb-8 flex items-center justify-center">
        <div className="glass-card rounded-2xl p-8 max-w-lg text-center animate-fade-in-up">
          <div className="text-6xl mb-4">
            {pct >= 90 ? '🏆' : pct >= 70 ? '🎉' : pct >= 50 ? '💪' : '📚'}
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">Quiz Complete!</h2>
          <div className="text-5xl font-black gradient-text mb-4">
            {score}/{QUESTIONS.length}
          </div>
          <p className="text-dark-200 mb-2">
            {pct >= 90 ? 'Outstanding! You\'re a regularization expert!' :
             pct >= 70 ? 'Great job! You have a solid understanding.' :
             pct >= 50 ? 'Good effort! Review the explanations to strengthen your understanding.' :
             'Keep learning! Check out the Deep Dive section for more details.'}
          </p>
          <div className="text-sm text-dark-300 mb-6">Score: {pct.toFixed(0)}%</div>
          <button
            onClick={restart}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl font-semibold text-white mx-auto hover:scale-105 transition-transform"
          >
            <RotateCcw size={18} /> Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-16 min-h-screen px-4 pb-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-white mb-2">
            <Brain className="inline mr-2" size={28} />
            Regularization Quiz
          </h1>
          <p className="text-dark-200 text-sm">Test your understanding of regularization techniques</p>
        </div>

        {/* Progress bar */}
        <div className="glass-card rounded-xl p-4 mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-dark-200">Progress</span>
            <span className="text-xs font-mono text-white">{currentQ + 1} / {QUESTIONS.length}</span>
          </div>
          <div className="w-full h-2 bg-dark-600 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full transition-all duration-300"
              style={{ width: `${((currentQ + (showExplanation ? 1 : 0)) / QUESTIONS.length) * 100}%` }}
            />
          </div>
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-dark-300">
              Score: <span className="text-green-400 font-bold">{score}</span>
            </span>
            <div className="flex gap-1">
              {QUESTIONS.map((_, i) => (
                <div
                  key={i}
                  className={`w-2 h-2 rounded-full transition-all ${
                    i === currentQ ? 'bg-blue-400 scale-125' :
                    answered[i] ? 'bg-green-500' : 'bg-dark-500'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Question Card */}
        <div className="glass-card rounded-xl overflow-hidden">
          <div className="p-6 border-b border-white/5">
            <div className="flex items-center gap-2 mb-3">
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${difficultyColors[question.difficulty]}`}>
                {question.difficulty}
              </span>
              <span className="text-xs text-dark-300">{question.category}</span>
            </div>

            <h2 className="text-lg font-bold text-white leading-relaxed">{question.question}</h2>
          </div>

          {/* Visual if present */}
          {question.visual && (
            <div className="p-4 border-b border-white/5 flex justify-center">
              {question.visual()}
            </div>
          )}

          {/* Options */}
          <div className="p-4 space-y-2">
            {question.options.map((opt, idx) => {
              const isSelected = selectedAnswer === idx;
              const isCorrect = idx === question.correct;
              let style = 'border-white/5 hover:border-white/15 hover:bg-white/5';

              if (showExplanation) {
                if (isCorrect) style = 'border-green-500/50 bg-green-500/10';
                else if (isSelected && !isCorrect) style = 'border-red-500/50 bg-red-500/10';
                else style = 'border-white/5 opacity-50';
              } else if (isSelected) {
                style = 'border-blue-500/50 bg-blue-500/10';
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleAnswer(idx)}
                  disabled={showExplanation}
                  className={`flex items-center gap-3 w-full p-4 rounded-xl border text-left transition-all ${style}`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 ${
                    showExplanation && isCorrect ? 'bg-green-500 text-white' :
                    showExplanation && isSelected && !isCorrect ? 'bg-red-500 text-white' :
                    'bg-dark-600 text-dark-200'
                  }`}>
                    {showExplanation ? (
                      isCorrect ? <CheckCircle size={16} /> : isSelected ? <XCircle size={16} /> : String.fromCharCode(65 + idx)
                    ) : String.fromCharCode(65 + idx)}
                  </div>
                  <span className="text-sm text-white">{opt}</span>
                </button>
              );
            })}
          </div>

          {/* Explanation */}
          {showExplanation && (
            <div className="p-4 border-t border-white/5">
              <div className={`rounded-xl p-4 ${selectedAnswer === question.correct ? 'bg-green-500/5 border border-green-500/10' : 'bg-orange-500/5 border border-orange-500/10'}`}>
                <div className="flex items-center gap-2 mb-2">
                  {selectedAnswer === question.correct ? (
                    <><CheckCircle size={16} className="text-green-400" /><span className="text-sm font-bold text-green-400">Correct!</span></>
                  ) : (
                    <><XCircle size={16} className="text-orange-400" /><span className="text-sm font-bold text-orange-400">Not quite</span></>
                  )}
                </div>
                <p className="text-sm text-dark-100 leading-relaxed">{question.explanation}</p>
              </div>

              <button
                onClick={nextQuestion}
                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl font-semibold text-sm text-white mt-4 mx-auto hover:scale-105 transition-transform"
              >
                {currentQ < QUESTIONS.length - 1 ? (
                  <>Next Question <ArrowRight size={16} /></>
                ) : (
                  <>See Results <Trophy size={16} /></>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
