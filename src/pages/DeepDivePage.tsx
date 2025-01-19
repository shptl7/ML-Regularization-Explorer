import React from 'react';
import { ChevronRight, Check, X as XIcon, Info, TrendingDown, Zap } from 'lucide-react';
import Slider from '../components/Slider';
import DecisionBoundaryCanvas from '../components/DecisionBoundaryCanvas';
import WeightHistogram from '../components/WeightHistogram';
import { DATASETS, shuffleData, type DataPoint } from '../engine/datasets';
import DatasetSelector, { type DatasetChoice } from '../components/DatasetSelector';
import DrawableCanvas from '../components/DrawableCanvas';
import { trainNetwork, predictGrid, getAllWeights, type RegType } from '../engine/network';

interface Technique {
  id: RegType;
  name: string;
  icon: string;
  color: string;
  colorHex: string;
  tagline: string;
  explanation: string;
  formula: string;
  whenToUse: string[];
  pros: string[];
  cons: string[];
  keyInsight: string;
  defaultLambda: number;
  defaultDropout: number;
}

const TECHNIQUES: Technique[] = [
  {
    id: 'l1', name: 'L1 Regularization (Lasso)', icon: '📐', color: 'green', colorHex: '#7a9b76',
    tagline: 'Drives weights to exactly zero, creating sparse models',
    explanation: 'L1 regularization adds the sum of absolute values of weights to the loss function. This creates a penalty that has a sharp diamond-shaped constraint region, which tends to push weight values to exactly zero. The result is a sparse model where irrelevant features are effectively removed.',
    formula: 'L_total = L_data + λ Σ|w_i|',
    whenToUse: ['Feature selection is important', 'You suspect many features are irrelevant', 'You want interpretable models', 'High-dimensional sparse data'],
    pros: ['Automatic feature selection', 'Produces sparse, interpretable models', 'Works well with many irrelevant features'],
    cons: ['Unstable with correlated features', 'Non-differentiable at zero', 'May underperform L2 when all features matter'],
    keyInsight: 'The diamond-shaped constraint region has corners on the axes, making it likely that the optimal solution sits at a corner where some weights are exactly zero.',
    defaultLambda: 0.02, defaultDropout: 0.3,
  },
  {
    id: 'l2', name: 'L2 Regularization (Ridge)', icon: '🔵', color: 'blue', colorHex: '#2e4057',
    tagline: 'Shrinks all weights towards zero without eliminating any',
    explanation: 'L2 regularization adds the sum of squared weights to the loss function. This creates a circular constraint region that shrinks weights proportionally. Unlike L1, it rarely drives weights to exactly zero — instead, it distributes the penalty evenly, creating smaller but non-zero weights.',
    formula: 'L_total = L_data + λ Σw_i²',
    whenToUse: ['Most features contribute to the prediction', 'You want to prevent large weights', 'Features are correlated', 'General-purpose regularization'],
    pros: ['Handles correlated features well', 'Always has a unique solution', 'Differentiable everywhere', 'Most commonly used technique'],
    cons: ['Doesn\'t perform feature selection', 'All features retained (no sparsity)', 'May not work if truly irrelevant features exist'],
    keyInsight: 'The circular constraint region means the optimal point is found by projecting onto a sphere — weights shrink proportionally but none become exactly zero.',
    defaultLambda: 0.02, defaultDropout: 0.3,
  },
  {
    id: 'elasticnet', name: 'Elastic Net', icon: '🔗', color: 'cyan', colorHex: '#5e7e86',
    tagline: 'Combines L1 and L2 for the best of both worlds',
    explanation: 'Elastic Net linearly combines L1 and L2 penalties, controlled by a mixing parameter. This lets you get feature selection (from L1) while maintaining the stability of L2. It\'s particularly useful when features are correlated — L1 alone would randomly select one, while Elastic Net selects groups.',
    formula: 'L_total = L_data + λ(α|w| + (1-α)w²)',
    whenToUse: ['Correlated feature groups exist', 'You want sparse but stable solutions', 'Neither pure L1 nor L2 is ideal', 'Genomic/text data with grouped features'],
    pros: ['Gets sparsity AND handles correlations', 'Flexible with the mixing ratio', 'Groups correlated features together'],
    cons: ['Extra hyperparameter to tune (α)', 'Slightly more complex to implement', 'Computational overhead'],
    keyInsight: 'The mixing parameter α controls the shape of the constraint region: α=1 is a diamond (L1), α=0 is a circle (L2), and intermediate values create a rounded diamond.',
    defaultLambda: 0.02, defaultDropout: 0.3,
  },
  {
    id: 'dropout', name: 'Dropout', icon: '🎲', color: 'purple', colorHex: '#c46a4a',
    tagline: 'Randomly disables neurons to prevent co-adaptation',
    explanation: 'During training, each neuron is randomly "dropped" with a probability p. This forces the network to learn redundant representations — no single neuron can rely on any other. At test time, all neurons are active but weights are scaled. This effectively trains an ensemble of sub-networks.',
    formula: 'h_i = m_i · f(x), m_i ~ Bernoulli(1-p)',
    whenToUse: ['Deep neural networks', 'Network has excess capacity', 'Co-adaptation is a concern', 'You want implicit model averaging'],
    pros: ['Very effective for deep networks', 'Easy to implement', 'Acts as ensemble averaging', 'Works with any architecture'],
    cons: ['Slower training convergence', 'Not well-suited for small datasets', 'Adds noise to training', 'Needs careful rate tuning'],
    keyInsight: 'Dropout is equivalent to training an exponential number of sub-networks simultaneously and averaging their predictions. A 10-neuron layer with 50% dropout trains 2^10 = 1024 different sub-networks!',
    defaultLambda: 0.01, defaultDropout: 0.3,
  },
  {
    id: 'weight_decay', name: 'Weight Decay', icon: '⚖️', color: 'yellow', colorHex: '#b8a56b',
    tagline: 'Directly shrinks weights in the optimizer update step',
    explanation: 'Weight decay multiplies all weights by a factor slightly less than 1 at each update step. While similar to L2, it\'s applied differently: L2 adds the penalty to the loss and gradient, while weight decay modifies the weight update directly. With Adam optimizer, these are NOT equivalent — decoupled weight decay (AdamW) is often preferred.',
    formula: 'w ← w(1 - ηλ) - η∇L',
    whenToUse: ['Using adaptive optimizers (Adam)', 'Want simpler implementation', 'When L2 interacts poorly with optimizer', 'Modern deep learning practice'],
    pros: ['Cleaner interaction with adaptive optimizers', 'Simple to implement', 'Standard practice in modern ML', 'Decoupled from loss function'],
    cons: ['Subtly different from L2 with Adam', 'Can interact with learning rate schedule', 'Less interpretable than L2'],
    keyInsight: 'With SGD, weight decay and L2 are identical. But with Adam, L2 regularization is scaled by the adaptive learning rate, weakening its effect. Weight decay avoids this issue.',
    defaultLambda: 0.02, defaultDropout: 0.3,
  },
  {
    id: 'early_stopping', name: 'Early Stopping', icon: '🛑', color: 'red', colorHex: '#6b4f42',
    tagline: 'Stop training when validation loss begins to increase',
    explanation: 'Early stopping monitors the validation loss during training and stops when it starts increasing (while training loss continues to decrease). This prevents the model from memorizing training data. It\'s one of the simplest and most effective regularization techniques.',
    formula: 'Stop when val_loss[t] > val_loss[t-p] for patience p',
    whenToUse: ['As a safety net alongside other techniques', 'Limited computational budget', 'Simple baseline regularization', 'When overfitting timing matters'],
    pros: ['No hyperparameters in the model', 'Easy to implement and understand', 'Works with any training procedure', 'Free — you get it by monitoring training'],
    cons: ['Need a validation set', 'Patience parameter needs tuning', 'May stop too early with noisy validation', 'Can\'t resume training easily'],
    keyInsight: 'Early stopping is equivalent to L2 regularization in linear models — stopping training early implicitly constrains the model complexity, similar to explicitly penalizing large weights.',
    defaultLambda: 0.01, defaultDropout: 0.3,
  },
];

export default function DeepDivePage() {
  const [selectedId, setSelectedId] = React.useState<RegType>('l1');
  const [lambda, setLambda] = React.useState(0.02);
  const [dropoutRate, setDropoutRate] = React.useState(0.3);
  const [showFormula, setShowFormula] = React.useState(true);
  const [dataset, setDataset] = React.useState<DatasetChoice>('moons');
  const [noise, setNoise] = React.useState(0.15);
  const [nPoints, setNPoints] = React.useState(200);
  const [customData, setCustomData] = React.useState<DataPoint[]>([]);
  const [sweeping, setSweeping] = React.useState(false);
  const sweepRef = React.useRef<number | undefined>(undefined);

  const technique = TECHNIQUES.find(t => t.id === selectedId)!;

  // Generate comparison: no reg vs selected reg
  const data = React.useMemo(
    () => (dataset === 'custom' ? shuffleData(customData, 42) : DATASETS[dataset].generate(nPoints, noise, 42)),
    [dataset, nPoints, noise, customData]
  );
  const split = React.useMemo(() => Math.max(1, Math.floor(data.length * 0.7)), [data]);
  const trainData = React.useMemo(() => data.slice(0, split), [data, split]);
  const valData = React.useMemo(() => data.slice(split), [data, split]);

  const results = React.useMemo(() => {
    if (trainData.length < 2 || valData.length < 1) return null;
    const baseConfig = {
      learningRate: 0.1,
      lambda: 0,
      dropoutRate: 0,
      l1Ratio: 0.5,
      epochs: 120,
      hiddenLayers: [16, 16],
      regType: 'none' as RegType,
    };

    const regConfig = {
      ...baseConfig,
      regType: selectedId,
      lambda: selectedId !== 'dropout' && selectedId !== 'early_stopping' ? lambda : 0,
      dropoutRate: selectedId === 'dropout' ? dropoutRate : 0,
      earlyStopping: selectedId === 'early_stopping' ? { patience: 15 } : undefined,
    };

    const noReg = trainNetwork(trainData, valData, baseConfig, 42);
    const withReg = trainNetwork(trainData, valData, regConfig, 42);

    return {
      noReg: { ...noReg, predictions: predictGrid(noReg.weights, [-1.8, 1.8], [-1.8, 1.8], 50) },
      withReg: { ...withReg, predictions: predictGrid(withReg.weights, [-1.8, 1.8], [-1.8, 1.8], 50) },
    };
  }, [selectedId, lambda, dropoutRate, trainData, valData]);

  const usesLambda = selectedId === 'l1' || selectedId === 'l2' || selectedId === 'elasticnet' || selectedId === 'weight_decay';

  // Animate λ from 0 → max: the boundary smooths, weights shrink, sparsity climbs live.
  const runSweep = () => {
    setSweeping(true);
    const LMIN = 0.001;
    const LMAX = 0.1;
    const STEPS = 28;
    let i = 0;
    window.clearInterval(sweepRef.current);
    setLambda(LMIN);
    sweepRef.current = window.setInterval(() => {
      i += 1;
      setLambda(Math.min(LMAX, LMIN + (LMAX - LMIN) * (i / STEPS)));
      if (i >= STEPS) {
        window.clearInterval(sweepRef.current);
        setSweeping(false);
      }
    }, 90);
  };
  React.useEffect(() => () => window.clearInterval(sweepRef.current), []);

  return (
    <div className="pt-16 min-h-screen px-4 pb-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-6">
          <div className="caption mb-2">Field Guide</div>
          <h1 className="text-3xl font-bold text-ink mb-2">Technique Deep Dive</h1>
          <p className="text-dark-200 text-sm">Learn each regularization method in depth with visual explanations</p>
        </div>

        {/* Technique Selector */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {TECHNIQUES.map(t => (
            <button
              key={t.id}
              onClick={() => { setSelectedId(t.id); setLambda(t.defaultLambda); setDropoutRate(t.defaultDropout); }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                selectedId === t.id
                  ? 'glass-card text-white shadow-lg scale-105'
                  : 'text-dark-200 hover:text-white hover:bg-white/5'
              }`}
              style={selectedId === t.id ? { borderColor: t.colorHex + '40' } : {}}
            >
              <span className="inline-block w-2.5 h-2.5 rounded-sm" style={{ background: t.colorHex }} />
              <span className="hidden sm:inline">{t.name.split(' (')[0]}</span>
              <span className="sm:hidden">{t.id.toUpperCase()}</span>
            </button>
          ))}
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Explanation */}
          <div className="lg:col-span-2 space-y-4">
            <div className="glass-card rounded-xl p-6">
              <div className="flex items-center gap-3 mb-3">
                <span className="inline-block w-6 h-6 rounded-sm" style={{ background: technique.colorHex }} />
                <div>
                  <h2 className="text-xl font-bold text-white">{technique.name}</h2>
                  <p className="text-sm" style={{ color: technique.colorHex }}>{technique.tagline}</p>
                </div>
              </div>

              <p className="text-sm text-dark-100 leading-relaxed mb-4">{technique.explanation}</p>

              {/* Formula */}
              <button
                onClick={() => setShowFormula(!showFormula)}
                className="flex items-center gap-2 text-xs font-medium text-dark-200 hover:text-white transition-colors mb-2"
              >
                <ChevronRight size={14} className={`transition-transform ${showFormula ? 'rotate-90' : ''}`} />
                Mathematical Formula
              </button>
              {showFormula && (
                <div className="bg-dark-800 rounded-lg p-4 font-mono text-sm text-center mb-4" style={{ color: technique.colorHex }}>
                  {technique.formula}
                </div>
              )}

              {/* Key Insight */}
              <div className="bg-blue-500/5 border border-blue-500/10 rounded-lg p-4 mb-4">
                <div className="flex items-start gap-2">
                  <Zap size={16} className="text-ink mt-0.5 shrink-0" />
                  <div>
                    <span className="text-xs font-bold text-ink uppercase">Key Insight</span>
                    <p className="text-sm text-dark-100 mt-1">{technique.keyInsight}</p>
                  </div>
                </div>
              </div>

              {/* When to use */}
              <div className="mb-4">
                <h4 className="text-sm font-bold text-white flex items-center gap-2 mb-2">
                  <Info size={14} /> When to Use
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {technique.whenToUse.map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-dark-100">
                      <ChevronRight size={12} style={{ color: technique.colorHex }} /> {item}
                    </div>
                  ))}
                </div>
              </div>

              {/* Pros and Cons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-bold text-green-400 flex items-center gap-2 mb-2">
                    <Check size={14} /> Advantages
                  </h4>
                  <div className="space-y-1.5">
                    {technique.pros.map((item, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-dark-100">
                        <Check size={12} className="text-green-400 mt-0.5 shrink-0" /> {item}
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-red-400 flex items-center gap-2 mb-2">
                    <XIcon size={14} /> Limitations
                  </h4>
                  <div className="space-y-1.5">
                    {technique.cons.map((item, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-dark-100">
                        <XIcon size={12} className="text-red-400 mt-0.5 shrink-0" /> {item}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Interactive Demo */}
          <div className="space-y-4">
            {/* Controls */}
            <div className="glass-card rounded-xl p-4">
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                <TrendingDown size={14} /> Live Demo
              </h3>
              <DatasetSelector value={dataset} onChange={setDataset} allowCustom className="mb-3" />
              {dataset === 'custom' ? (
                <div className="mb-3">
                  <DrawableCanvas data={customData} onChange={setCustomData} width={252} height={200} />
                </div>
              ) : (
                <div className="space-y-2 mb-3">
                  <Slider label="Noise" value={noise} min={0.02} max={0.4} step={0.01} onChange={setNoise} format={v => v.toFixed(2)} />
                  <Slider label="Points" value={nPoints} min={60} max={300} step={20} onChange={setNPoints} />
                </div>
              )}
              {(selectedId === 'l1' || selectedId === 'l2' || selectedId === 'elasticnet' || selectedId === 'weight_decay') && (
                <Slider
                  label="λ (strength)"
                  value={lambda}
                  min={0.001}
                  max={0.1}
                  step={0.001}
                  onChange={setLambda}
                  format={v => v.toFixed(3)}
                  color={technique.color}
                />
              )}
              {usesLambda && (
                <button
                  onClick={runSweep}
                  disabled={sweeping}
                  className="btn w-full mt-2 flex items-center justify-center gap-1.5 disabled:opacity-50"
                  style={{ fontSize: 12, padding: '7px 12px' }}
                >
                  {sweeping ? 'Sweeping λ…' : 'Sweep λ (0 → max)'}
                </button>
              )}
              {selectedId === 'dropout' && (
                <Slider
                  label="Dropout Rate"
                  value={dropoutRate}
                  min={0.1}
                  max={0.7}
                  step={0.05}
                  onChange={setDropoutRate}
                  format={v => `${(v * 100).toFixed(0)}%`}
                  color="purple"
                />
              )}
              {selectedId === 'early_stopping' && (
                <div className="text-xs text-dark-200">
                  Patience is set to 15 epochs. Watch how training stops before overfitting occurs.
                </div>
              )}
            </div>

            {results ? (<>
            {/* No Reg vs With Reg */}
            <div className="glass-card rounded-xl p-4">
              <div className="text-xs font-medium text-orange-400 mb-2">❌ No Regularization</div>
              <DecisionBoundaryCanvas
                data={[...trainData, ...valData]}
                predictions={results.noReg.predictions}
                width={280}
                height={200}
                xRange={[-1.8, 1.8]}
                yRange={[-1.8, 1.8]}
              />
              <div className="flex gap-2 mt-2 text-xs">
                <span className="text-dark-300">Train: <span className="text-white font-mono">{(results.noReg.trainAccs[results.noReg.trainAccs.length - 1] * 100).toFixed(1)}%</span></span>
                <span className="text-dark-300">Val: <span className="text-white font-mono">{(results.noReg.valAccs[results.noReg.valAccs.length - 1] * 100).toFixed(1)}%</span></span>
              </div>
            </div>

            <div className="glass-card rounded-xl p-4">
              <div className="text-xs font-medium mb-2" style={{ color: technique.colorHex }}>✅ With {technique.name.split(' (')[0]}</div>
              <DecisionBoundaryCanvas
                data={[...trainData, ...valData]}
                predictions={results.withReg.predictions}
                width={280}
                height={200}
                xRange={[-1.8, 1.8]}
                yRange={[-1.8, 1.8]}
              />
              <div className="flex gap-2 mt-2 text-xs">
                <span className="text-dark-300">Train: <span className="text-white font-mono">{(results.withReg.trainAccs[results.withReg.trainAccs.length - 1] * 100).toFixed(1)}%</span></span>
                <span className="text-dark-300">Val: <span className="text-white font-mono">{(results.withReg.valAccs[results.withReg.valAccs.length - 1] * 100).toFixed(1)}%</span></span>
                {results.withReg.stoppedEarly && <span className="text-red-400">Stopped at epoch {results.withReg.epoch}</span>}
              </div>
            </div>

            {/* Weight comparison */}
            <div className="glass-card rounded-xl p-4">
              <WeightHistogram
                weights={getAllWeights(results.noReg.weights)}
                color="#8c8578"
                width={280}
                height={80}
                title="Weights — No Reg"
              />
              <div className="mt-3">
                <WeightHistogram
                  weights={getAllWeights(results.withReg.weights)}
                  color={technique.colorHex}
                  width={280}
                  height={80}
                  title={`Weights — ${technique.name.split(' (')[0]}`}
                />
              </div>
            </div>
            </>) : (
              <div className="glass-card rounded-xl p-6 text-center text-sm text-ink-soft">
                Draw a few points of each class on the canvas to train.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
