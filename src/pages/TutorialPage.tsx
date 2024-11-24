import React from 'react';
import { ChevronRight, ChevronLeft, Check, Play, BookOpen, Target, Lightbulb } from 'lucide-react';
import type { Page } from '../components/Navigation';

interface Step {
  id: string;
  title: string;
  content: React.ReactNode;
  action?: { label: string; page?: Page };
}

const TUTORIAL_STEPS: Step[] = [
  {
    id: 'welcome',
    title: 'Welcome to the Regularization Explorer!',
    content: (
      <div className="space-y-4">
        <p>This interactive guide will help you understand regularization — one of the most important concepts in machine learning.</p>
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
          <h4 className="font-bold text-blue-400 flex items-center gap-2">
            <Target size={16} /> What you'll learn
          </h4>
          <ul className="text-sm text-dark-100 mt-2 space-y-1">
            <li>• Why models overfit and how to prevent it</li>
            <li>• How L1, L2, Dropout, and other techniques work</li>
            <li>• When to use each regularization method</li>
            <li>• How to visualize regularization effects</li>
          </ul>
        </div>
        <p className="text-sm text-dark-300">Estimated time: 10-15 minutes</p>
      </div>
    ),
  },
  {
    id: 'overfitting',
    title: 'The Overfitting Problem',
    content: (
      <div className="space-y-4">
        <p>Imagine you're trying to draw a line through some data points. A simple line might miss some points, but it captures the general trend.</p>
        <div className="grid grid-cols-2 gap-4 my-4">
          <div className="bg-dark-700/50 rounded-xl p-4 text-center">
            <div className="text-3xl mb-2">📈</div>
            <div className="text-sm font-bold text-green-400">Good Fit</div>
            <div className="text-xs text-dark-300">Captures the pattern</div>
          </div>
          <div className="bg-dark-700/50 rounded-xl p-4 text-center">
            <div className="text-3xl mb-2">🌊</div>
            <div className="text-sm font-bold text-red-400">Overfit</div>
            <div className="text-xs text-dark-300">Memorizes every point</div>
          </div>
        </div>
        <p><strong>Overfitting</strong> happens when a model learns the training data too well — including the noise and random fluctuations. It performs great on training data but fails on new data.</p>
        <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-4">
          <h4 className="font-bold text-orange-400 flex items-center gap-2">
            <Lightbulb size={16} /> Key Insight
          </h4>
          <p className="text-sm text-dark-100 mt-1">
            A model that memorizes isn't learning — it's just copying. We want models that <em>generalize</em> to new data.
          </p>
        </div>
      </div>
    ),
    action: { label: 'See it in action', page: 'boundary' },
  },
  {
    id: 'bias-variance',
    title: 'The Bias-Variance Tradeoff',
    content: (
      <div className="space-y-4">
        <p>Every model's error can be broken down into two components:</p>
        <div className="grid grid-cols-2 gap-4 my-4">
          <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-4">
            <div className="font-bold text-orange-400">Bias</div>
            <p className="text-xs text-dark-200 mt-1">Error from overly simplistic assumptions. High bias = underfitting.</p>
          </div>
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
            <div className="font-bold text-blue-400">Variance</div>
            <p className="text-xs text-dark-200 mt-1">Error from sensitivity to small changes. High variance = overfitting.</p>
          </div>
        </div>
        <p>The tradeoff: reducing one often increases the other. Regularization helps us find the sweet spot.</p>
        <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4 text-center">
          <div className="text-sm">
            <span className="text-orange-400">High Bias</span>
            <span className="text-dark-400 mx-2">←</span>
            <span className="text-green-400 font-bold">Sweet Spot</span>
            <span className="text-dark-400 mx-2">→</span>
            <span className="text-blue-400">High Variance</span>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'regularization-intro',
    title: 'What is Regularization?',
    content: (
      <div className="space-y-4">
        <p><strong>Regularization</strong> adds constraints to the model during training that prevent it from becoming too complex.</p>
        <p>Think of it as adding a "simplicity tax" — the model is penalized for having large, complex weights.</p>
        <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-4">
          <div className="font-mono text-sm text-center text-purple-400">
            Total Loss = Data Loss + λ × Complexity Penalty
          </div>
        </div>
        <p>The parameter <strong>λ (lambda)</strong> controls how much we penalize complexity:</p>
        <ul className="text-sm space-y-2 text-dark-100">
          <li>• <strong>λ = 0:</strong> No regularization (risk of overfitting)</li>
          <li>• <strong>λ small:</strong> Light regularization</li>
          <li>• <strong>λ large:</strong> Strong regularization (risk of underfitting)</li>
        </ul>
      </div>
    ),
    action: { label: 'Try the Comparison Lab', page: 'comparison' },
  },
  {
    id: 'l1-l2',
    title: 'L1 vs L2 Regularization',
    content: (
      <div className="space-y-4">
        <p>The two most common regularization techniques differ in how they measure "complexity":</p>
        <div className="grid grid-cols-2 gap-4 my-4">
          <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4">
            <div className="font-bold text-green-400">L1 (Lasso)</div>
            <div className="font-mono text-xs text-dark-300 mt-1">Penalty = Σ|w|</div>
            <p className="text-xs text-dark-200 mt-2">
              Uses absolute values. Creates <strong>sparse models</strong> by driving some weights to exactly zero.
            </p>
            <div className="mt-2 text-xs text-green-400">✓ Feature selection</div>
          </div>
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
            <div className="font-bold text-blue-400">L2 (Ridge)</div>
            <div className="font-mono text-xs text-dark-300 mt-1">Penalty = Σw²</div>
            <p className="text-xs text-dark-200 mt-2">
              Uses squared values. <strong>Shrinks all weights</strong> toward zero but doesn't eliminate any.
            </p>
            <div className="mt-2 text-xs text-blue-400">✓ Smooth solutions</div>
          </div>
        </div>
        <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-4">
          <div className="font-bold text-cyan-400">Elastic Net</div>
          <p className="text-xs text-dark-200 mt-1">Combines both L1 and L2. Best of both worlds!</p>
        </div>
      </div>
    ),
    action: { label: 'Deep dive into techniques', page: 'deepdive' },
  },
  {
    id: 'dropout',
    title: 'Dropout: Neural Network Regularization',
    content: (
      <div className="space-y-4">
        <p>Dropout is a clever technique for deep neural networks:</p>
        <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-4">
          <p className="text-sm text-dark-100">
            During training, randomly "drop" (deactivate) neurons with some probability. This prevents neurons from relying too much on each other.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2 my-4 text-center text-xs">
          <div className="bg-dark-700/50 rounded-lg p-2">
            <div className="text-2xl mb-1">🧠</div>
            <div className="text-dark-200">Full network</div>
          </div>
          <div className="bg-dark-700/50 rounded-lg p-2">
            <div className="text-2xl mb-1">🎲</div>
            <div className="text-dark-200">Random dropout</div>
          </div>
          <div className="bg-dark-700/50 rounded-lg p-2">
            <div className="text-2xl mb-1">💪</div>
            <div className="text-dark-200">Robust features</div>
          </div>
        </div>
        <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-4">
          <h4 className="font-bold text-orange-400 flex items-center gap-2">
            <Lightbulb size={16} /> Fun fact
          </h4>
          <p className="text-sm text-dark-100 mt-1">
            A layer with 10 neurons and 50% dropout effectively trains 2<sup>10</sup> = 1,024 different sub-networks simultaneously!
          </p>
        </div>
      </div>
    ),
  },
  {
    id: 'early-stopping',
    title: 'Early Stopping: Know When to Stop',
    content: (
      <div className="space-y-4">
        <p>Sometimes the simplest technique is the best: just stop training before overfitting starts!</p>
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
          <p className="text-sm text-dark-100">
            <strong>Early stopping</strong> monitors the validation loss. When it starts increasing (while training loss keeps decreasing), we stop training.
          </p>
        </div>
        <div className="my-4 text-center">
          <div className="inline-block bg-dark-700/50 rounded-xl p-4">
            <div className="text-xs text-dark-300 mb-2">Typical Loss Curves</div>
            <div className="flex items-end gap-1 h-16">
              {[8, 6, 4, 3, 2.5, 2, 1.8, 1.6, 1.5, 1.4].map((h, i) => (
                <div key={i} className="w-4 bg-green-500/50 rounded-t" style={{ height: `${h * 8}px` }} />
              ))}
            </div>
            <div className="text-[10px] text-green-400 mt-1">Training loss ↓</div>
            <div className="flex items-end gap-1 h-12 mt-2">
              {[8, 5, 3.5, 3, 2.8, 3, 3.5, 4, 4.5, 5].map((h, i) => (
                <div key={i} className={`w-4 rounded-t ${i >= 5 ? 'bg-red-500/50' : 'bg-blue-500/50'}`} style={{ height: `${h * 6}px` }} />
              ))}
            </div>
            <div className="text-[10px] text-blue-400 mt-1">Validation loss: ↓ then <span className="text-red-400">↑ (stop here!)</span></div>
          </div>
        </div>
        <p className="text-sm text-dark-300">Early stopping is free — you're already tracking validation loss!</p>
      </div>
    ),
  },
  {
    id: 'choosing',
    title: 'Choosing the Right Technique',
    content: (
      <div className="space-y-4">
        <p>Here's a quick guide for choosing regularization:</p>
        <div className="space-y-2">
          <div className="flex items-start gap-3 bg-dark-700/30 rounded-lg p-3">
            <span className="text-green-400 mt-0.5">→</span>
            <div>
              <div className="text-sm font-bold text-white">Many irrelevant features?</div>
              <div className="text-xs text-dark-300">Use <span className="text-green-400">L1</span> for automatic feature selection</div>
            </div>
          </div>
          <div className="flex items-start gap-3 bg-dark-700/30 rounded-lg p-3">
            <span className="text-blue-400 mt-0.5">→</span>
            <div>
              <div className="text-sm font-bold text-white">Correlated features?</div>
              <div className="text-xs text-dark-300">Use <span className="text-blue-400">L2</span> or <span className="text-cyan-400">Elastic Net</span></div>
            </div>
          </div>
          <div className="flex items-start gap-3 bg-dark-700/30 rounded-lg p-3">
            <span className="text-purple-400 mt-0.5">→</span>
            <div>
              <div className="text-sm font-bold text-white">Deep neural network?</div>
              <div className="text-xs text-dark-300">Use <span className="text-purple-400">Dropout</span> + <span className="text-yellow-400">Weight Decay</span></div>
            </div>
          </div>
          <div className="flex items-start gap-3 bg-dark-700/30 rounded-lg p-3">
            <span className="text-red-400 mt-0.5">→</span>
            <div>
              <div className="text-sm font-bold text-white">Quick baseline?</div>
              <div className="text-xs text-dark-300">Always use <span className="text-red-400">Early Stopping</span> as a safety net</div>
            </div>
          </div>
        </div>
      </div>
    ),
    action: { label: 'See the Resources', page: 'resources' },
  },
  {
    id: 'practice',
    title: 'Time to Practice!',
    content: (
      <div className="space-y-4">
        <p>You now have the knowledge to understand regularization. Here's what to do next:</p>
        <div className="space-y-3">
          <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-xl p-4">
            <div className="font-bold text-white flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center">1</span>
              Try the Comparison Lab
            </div>
            <p className="text-xs text-dark-200 mt-1">Compare techniques side-by-side on different datasets</p>
          </div>
          <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-xl p-4">
            <div className="font-bold text-white flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-purple-500 text-white text-xs flex items-center justify-center">2</span>
              Watch the Decision Boundary
            </div>
            <p className="text-xs text-dark-200 mt-1">See overfitting happen in real-time during training</p>
          </div>
          <div className="bg-gradient-to-r from-pink-500/10 to-orange-500/10 border border-pink-500/20 rounded-xl p-4">
            <div className="font-bold text-white flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-pink-500 text-white text-xs flex items-center justify-center">3</span>
              Take the Quiz
            </div>
            <p className="text-xs text-dark-200 mt-1">Test your understanding and reinforce learning</p>
          </div>
        </div>
        <div className="text-center pt-4">
          <p className="text-sm text-dark-300">🎉 Congratulations on completing the tutorial!</p>
        </div>
      </div>
    ),
    action: { label: 'Start Exploring', page: 'comparison' },
  },
];

export default function TutorialPage({ onNavigate }: { onNavigate: (p: Page) => void }) {
  const [currentStep, setCurrentStep] = React.useState(0);
  const [completedSteps, setCompletedSteps] = React.useState<Set<number>>(new Set());

  const step = TUTORIAL_STEPS[currentStep];
  const progress = ((currentStep + 1) / TUTORIAL_STEPS.length) * 100;

  const goNext = () => {
    setCompletedSteps(prev => new Set([...prev, currentStep]));
    if (currentStep < TUTORIAL_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const goPrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <div className="pt-16 min-h-screen px-4 pb-8">
      <div className="max-w-2xl mx-auto">
        {/* Progress bar */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-dark-300">Tutorial Progress</span>
            <span className="text-xs font-mono text-white">{currentStep + 1} / {TUTORIAL_STEPS.length}</span>
          </div>
          <div className="w-full h-2 bg-dark-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          {/* Step indicators */}
          <div className="flex justify-between mt-2">
            {TUTORIAL_STEPS.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentStep(i)}
                className={`w-6 h-6 rounded-full text-xs font-bold transition-all ${
                  i === currentStep
                    ? 'bg-blue-500 text-white scale-110'
                    : completedSteps.has(i)
                    ? 'bg-green-500/30 text-green-400'
                    : 'bg-dark-600 text-dark-300 hover:bg-dark-500'
                }`}
              >
                {completedSteps.has(i) ? <Check size={12} className="mx-auto" /> : i + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Content card */}
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-white/5">
            <div className="flex items-center gap-3 mb-1">
              <BookOpen size={20} className="text-blue-400" />
              <span className="text-xs text-dark-300">Step {currentStep + 1}</span>
            </div>
            <h2 className="text-xl font-bold text-white">{step.title}</h2>
          </div>

          <div className="p-6 text-dark-100 leading-relaxed">
            {step.content}
          </div>

          <div className="p-4 border-t border-white/5 flex items-center justify-between">
            <button
              onClick={goPrev}
              disabled={currentStep === 0}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-dark-300 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <div className="flex items-center gap-2">
              {step.action && (
                <button
                  onClick={() => step.action?.page && onNavigate(step.action.page)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-white/5 text-blue-400 hover:bg-blue-500/20 transition-colors"
                >
                  <Play size={14} />
                  {step.action.label}
                </button>
              )}

              <button
                onClick={goNext}
                disabled={currentStep === TUTORIAL_STEPS.length - 1}
                className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg text-sm font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:shadow-lg hover:shadow-blue-500/20"
              >
                {currentStep === TUTORIAL_STEPS.length - 1 ? 'Complete' : 'Next'}
                {currentStep < TUTORIAL_STEPS.length - 1 && <ChevronRight size={16} />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
