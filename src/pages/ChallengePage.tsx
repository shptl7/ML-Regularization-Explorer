import React from 'react';
import { Trophy, RotateCcw, Clock, Zap, CheckCircle, XCircle } from 'lucide-react';
import DecisionBoundaryCanvas from '../components/DecisionBoundaryCanvas';
import WeightHistogram from '../components/WeightHistogram';
import { generateMoons, generateSpiral, generateCircles, generateBlobs } from '../engine/datasets';
import { trainNetwork, predictGrid, getAllWeights, type RegType } from '../engine/network';



const REG_OPTIONS: { id: RegType; name: string }[] = [
  { id: 'none', name: 'No Regularization' },
  { id: 'l1', name: 'L1 (Lasso)' },
  { id: 'l2', name: 'L2 (Ridge)' },
  { id: 'dropout', name: 'Dropout' },
  { id: 'early_stopping', name: 'Early Stopping' },
];

function generateChallenge(seed: number): {
  regType: RegType;
  trainData: any[];
  valData: any[];
  predictions: number[][];
  weights: any[];
} {
  const datasets = [generateMoons, generateSpiral, generateCircles, generateBlobs];
  const datasetFn = datasets[seed % datasets.length];
  const data = datasetFn(150, 0.12 + (seed % 5) * 0.02, seed);
  const trainData = data.slice(0, 100);
  const valData = data.slice(100);

  const regTypes: RegType[] = ['none', 'l1', 'l2', 'dropout', 'early_stopping'];
  const regType = regTypes[seed % regTypes.length];

  const config = {
    learningRate: 0.1,
    lambda: regType === 'l1' || regType === 'l2' ? 0.02 + (seed % 3) * 0.01 : 0,
    dropoutRate: regType === 'dropout' ? 0.3 + (seed % 3) * 0.1 : 0,
    l1Ratio: 0.5,
    epochs: 100,
    hiddenLayers: [16, 16],
    regType,
    earlyStopping: regType === 'early_stopping' ? { patience: 15 } : undefined,
  };

  const result = trainNetwork(trainData, valData, config, seed);
  const predictions = predictGrid(result.weights, [-1.8, 1.8], [-1.8, 1.8], 50);

  return { regType, trainData, valData, predictions, weights: result.weights };
}

export default function ChallengePage() {
  const [score, setScore] = React.useState(0);
  const [round, setRound] = React.useState(1);
  const [seed, setSeed] = React.useState(() => Math.floor(Math.random() * 1000));
  const [selectedAnswer, setSelectedAnswer] = React.useState<RegType | null>(null);
  const [showResult, setShowResult] = React.useState(false);
  const [streak, setStreak] = React.useState(0);
  const [timeLeft, setTimeLeft] = React.useState(30);
  const [isTimerActive, setIsTimerActive] = React.useState(true);
  const [gameOver, setGameOver] = React.useState(false);
  const [totalRounds, setTotalRounds] = React.useState(0);
  const [correctRounds, setCorrectRounds] = React.useState(0);

  // Generate challenge
  const challenge = React.useMemo(() => generateChallenge(seed), [seed]);
  const allData = [...challenge.trainData, ...challenge.valData];
  const weights = getAllWeights(challenge.weights);

  // Timer
  React.useEffect(() => {
    if (!isTimerActive || gameOver || showResult) return;
    if (timeLeft <= 0) {
      handleAnswer(null);
      return;
    }
    const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, isTimerActive, gameOver, showResult]);

  const handleAnswer = (answer: RegType | null) => {
    setSelectedAnswer(answer);
    setShowResult(true);
    setIsTimerActive(false);
    setTotalRounds(t => t + 1);

    const isCorrect = answer === challenge.regType;
    if (isCorrect) {
      const timeBonus = Math.floor(timeLeft / 3);
      const streakBonus = Math.min(streak, 5);
      const points = 10 + timeBonus + streakBonus * 2;
      setScore(s => s + points);
      setStreak(s => s + 1);
      setCorrectRounds(c => c + 1);
    } else {
      setStreak(0);
    }
  };

  const nextRound = () => {
    if (round >= 10) {
      setGameOver(true);
      return;
    }
    setRound(r => r + 1);
    setSeed(s => s + 7);
    setSelectedAnswer(null);
    setShowResult(false);
    setTimeLeft(30);
    setIsTimerActive(true);
  };

  const restart = () => {
    setScore(0);
    setRound(1);
    setSeed(Math.floor(Math.random() * 1000));
    setSelectedAnswer(null);
    setShowResult(false);
    setStreak(0);
    setTimeLeft(30);
    setIsTimerActive(true);
    setGameOver(false);
    setTotalRounds(0);
    setCorrectRounds(0);
  };

  if (gameOver) {
    const accuracy = totalRounds > 0 ? (correctRounds / totalRounds * 100).toFixed(0) : 0;
    return (
      <div className="pt-16 min-h-screen px-4 pb-8 flex items-center justify-center">
        <div className="glass-card rounded-2xl p-8 max-w-md text-center animate-fade-in-up">
          <div className="text-6xl mb-4">
            {Number(accuracy) >= 80 ? '🏆' : Number(accuracy) >= 60 ? '🎉' : Number(accuracy) >= 40 ? '💪' : '📚'}
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">Challenge Complete!</h2>
          <div className="text-5xl font-black gradient-text mb-2">{score}</div>
          <p className="text-dark-300 mb-4">points</p>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-dark-700/50 rounded-xl p-3">
              <div className="text-[10px] text-dark-400 uppercase">Accuracy</div>
              <div className="text-xl font-bold text-white">{accuracy}%</div>
            </div>
            <div className="bg-dark-700/50 rounded-xl p-3">
              <div className="text-[10px] text-dark-400 uppercase">Best Streak</div>
              <div className="text-xl font-bold text-yellow-400">{streak}🔥</div>
            </div>
          </div>

          <p className="text-sm text-dark-200 mb-6">
            {Number(accuracy) >= 80 ? 'Outstanding! You really know your regularization!' :
             Number(accuracy) >= 60 ? 'Great job! Keep practicing to master all techniques.' :
             Number(accuracy) >= 40 ? 'Good effort! Try reviewing the Deep Dive section.' :
             'Keep learning! Check out the Tutorial for a refresher.'}
          </p>

          <button
            onClick={restart}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl font-semibold text-white mx-auto hover:scale-105 transition-transform"
          >
            <RotateCcw size={18} />
            Play Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-16 min-h-screen px-4 pb-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Trophy className="text-yellow-400" size={24} />
              Challenge Mode
            </h1>
            <p className="text-sm text-dark-300">Identify the regularization technique used</p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className="text-xs text-dark-400">Score</div>
              <div className="text-2xl font-bold gradient-text">{score}</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-dark-400">Streak</div>
              <div className="text-xl font-bold text-yellow-400">{streak}🔥</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-dark-400">Round</div>
              <div className="text-xl font-bold text-white">{round}/10</div>
            </div>
          </div>
        </div>

        {/* Timer */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-dark-300 flex items-center gap-1">
              <Clock size={12} /> Time remaining
            </span>
            <span className={`text-sm font-mono font-bold ${timeLeft <= 10 ? 'text-red-400' : 'text-white'}`}>
              {timeLeft}s
            </span>
          </div>
          <div className="w-full h-2 bg-dark-700 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ${
                timeLeft <= 10 ? 'bg-red-500' : timeLeft <= 20 ? 'bg-yellow-500' : 'bg-green-500'
              }`}
              style={{ width: `${(timeLeft / 30) * 100}%` }}
            />
          </div>
        </div>

        {/* Challenge */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Visualization */}
          <div className="space-y-4">
            <div className="glass-card rounded-xl p-4">
              <div className="text-sm font-medium text-white mb-3">Decision Boundary</div>
              <DecisionBoundaryCanvas
                data={allData}
                predictions={challenge.predictions}
                width={380}
                height={300}
                xRange={[-1.8, 1.8]}
                yRange={[-1.8, 1.8]}
                showLegend
              />
            </div>

            <div className="glass-card rounded-xl p-4">
              <WeightHistogram
                weights={weights}
                color="#3b82f6"
                width={380}
                height={100}
                title="Weight Distribution"
              />
            </div>
          </div>

          {/* Answer options */}
          <div className="space-y-4">
            <div className="glass-card rounded-xl p-4">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Zap className="text-yellow-400" size={20} />
                Which technique was used?
              </h3>

              <div className="space-y-2">
                {REG_OPTIONS.map(opt => {
                  const isSelected = selectedAnswer === opt.id;
                  const isCorrect = opt.id === challenge.regType;
                  let style = 'border-white/10 hover:border-white/20 hover:bg-white/5';

                  if (showResult) {
                    if (isCorrect) style = 'border-green-500/50 bg-green-500/10';
                    else if (isSelected && !isCorrect) style = 'border-red-500/50 bg-red-500/10';
                    else style = 'border-white/5 opacity-50';
                  } else if (isSelected) {
                    style = 'border-blue-500/50 bg-blue-500/10';
                  }

                  return (
                    <button
                      key={opt.id}
                      onClick={() => !showResult && handleAnswer(opt.id)}
                      disabled={showResult}
                      className={`flex items-center justify-between w-full p-4 rounded-xl border transition-all ${style}`}
                    >
                      <span className="text-sm font-medium text-white">{opt.name}</span>
                      {showResult && isCorrect && <CheckCircle size={18} className="text-green-400" />}
                      {showResult && isSelected && !isCorrect && <XCircle size={18} className="text-red-400" />}
                    </button>
                  );
                })}
              </div>

              {showResult && (
                <div className="mt-4 p-4 rounded-xl bg-dark-700/50">
                  {selectedAnswer === challenge.regType ? (
                    <div className="text-green-400 font-bold flex items-center gap-2">
                      <CheckCircle size={16} /> Correct! +{10 + Math.floor(timeLeft / 3) + Math.min(streak - 1, 5) * 2} points
                    </div>
                  ) : (
                    <div className="text-red-400 font-bold flex items-center gap-2">
                      <XCircle size={16} /> Wrong! The answer was {REG_OPTIONS.find(o => o.id === challenge.regType)?.name}
                    </div>
                  )}
                  <p className="text-xs text-dark-300 mt-2">
                    {challenge.regType === 'none' && 'No regularization was used — notice the potentially overfit boundary and large weights.'}
                    {challenge.regType === 'l1' && 'L1 regularization creates sparse weights — look for many weights near zero.'}
                    {challenge.regType === 'l2' && 'L2 regularization shrinks all weights — the histogram should be more compact around zero.'}
                    {challenge.regType === 'dropout' && 'Dropout prevents co-adaptation — boundaries tend to be smoother.'}
                    {challenge.regType === 'early_stopping' && 'Early stopping prevents overfitting by stopping training early.'}
                  </p>

                  <button
                    onClick={nextRound}
                    className="mt-4 w-full py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl font-semibold text-white hover:shadow-lg hover:shadow-blue-500/20 transition-all"
                  >
                    {round >= 10 ? 'See Results' : 'Next Round →'}
                  </button>
                </div>
              )}
            </div>

            {/* Hints */}
            <div className="glass-card rounded-xl p-4">
              <h4 className="text-xs font-bold text-dark-300 uppercase mb-2">Hints</h4>
              <ul className="text-xs text-dark-200 space-y-1">
                <li>• <span className="text-green-400">L1</span>: Look for sparse weights (many near zero)</li>
                <li>• <span className="text-blue-400">L2</span>: Weights clustered around zero but none exactly zero</li>
                <li>• <span className="text-orange-400">None</span>: Large weights, potentially complex boundary</li>
                <li>• <span className="text-purple-400">Dropout</span>: Smoother boundaries, distributed weights</li>
                <li>• <span className="text-red-400">Early Stop</span>: May look similar to light regularization</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
