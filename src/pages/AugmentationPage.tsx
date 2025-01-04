import React from 'react';
import { Shuffle } from 'lucide-react';
import Slider from '../components/Slider';
import DecisionBoundaryCanvas from '../components/DecisionBoundaryCanvas';
import { DATASETS, shuffleData, type DataPoint } from '../engine/datasets';
import DatasetSelector, { type DatasetChoice } from '../components/DatasetSelector';
import DrawableCanvas from '../components/DrawableCanvas';
import { augmentData, mixupData, type AugmentationType } from '../engine/augmentation';
import { trainNetwork, predictGrid, getAllWeights } from '../engine/network';
import WeightHistogram from '../components/WeightHistogram';

const AUG_TYPES: { id: AugmentationType; name: string; desc: string; icon: string }[] = [
  { id: 'none', name: 'None', desc: 'Original data only', icon: '📊' },
  { id: 'noise', name: 'Noise', desc: 'Add random perturbations', icon: '🌫️' },
  { id: 'rotation', name: 'Rotation', desc: 'Random rotations', icon: '🔄' },
  { id: 'scaling', name: 'Scaling', desc: 'Random scaling', icon: '📏' },
  { id: 'cutout', name: 'Cutout', desc: 'Random feature dropout', icon: '✂️' },
  { id: 'mixup', name: 'Mixup', desc: 'Blend samples together', icon: '🔀' },
];

export default function AugmentationPage() {
  const [augType, setAugType] = React.useState<AugmentationType>('none');
  const [strength, setStrength] = React.useState(0.3);
  const [mixupAlpha, setMixupAlpha] = React.useState(0.2);
  const [seed, setSeed] = React.useState(42);

  // Generate base data
  const [dataset, setDataset] = React.useState<DatasetChoice>('moons');
  const [noise, setNoise] = React.useState(0.1);
  const [nPoints, setNPoints] = React.useState(100);
  const [customData, setCustomData] = React.useState<DataPoint[]>([]);
  const baseData = React.useMemo(
    () => (dataset === 'custom' ? shuffleData(customData, 42) : DATASETS[dataset].generate(nPoints, noise, 42)),
    [dataset, nPoints, noise, customData]
  );
  const split = React.useMemo(() => Math.max(1, Math.floor(baseData.length * 0.7)), [baseData]);
  const trainBase = React.useMemo(() => baseData.slice(0, split), [baseData, split]);
  const valData = React.useMemo(() => baseData.slice(split), [baseData, split]);

  // Apply augmentation
  const augmentedData = React.useMemo(() => {
    if (augType === 'none') return trainBase;
    if (augType === 'mixup') {
      const { points } = mixupData(trainBase, mixupAlpha, seed);
      return points;
    }
    return augmentData(trainBase, { type: augType, strength }, seed);
  }, [trainBase, augType, strength, mixupAlpha, seed]);

  // Train models
  const results = React.useMemo(() => {
    const config = {
      learningRate: 0.1,
      lambda: 0,
      dropoutRate: 0,
      l1Ratio: 0.5,
      epochs: 80,
      hiddenLayers: [16, 16],
      regType: 'none' as const,
    };

    // Train without augmentation
    const noAug = trainNetwork(trainBase, valData, config, 42);
    const noAugPred = predictGrid(noAug.weights, [-1.8, 1.8], [-1.8, 1.8], 50);

    // Train with augmentation
    const withAug = trainNetwork(augmentedData, valData, config, 42);
    const withAugPred = predictGrid(withAug.weights, [-1.8, 1.8], [-1.8, 1.8], 50);

    return {
      noAug: { ...noAug, predictions: noAugPred },
      withAug: { ...withAug, predictions: withAugPred },
    };
  }, [trainBase, valData, augmentedData]);

  return (
    <div className="pt-16 min-h-screen px-4 pb-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-6">
          <div className="caption mb-2">Implicit Regularization</div>
          <h1 className="text-3xl font-bold text-ink mb-2">Data Augmentation</h1>
          <p className="text-dark-200 text-sm">See how augmentation improves generalization without explicit regularization</p>
        </div>

        <div className="flex justify-center mb-4">
          <DatasetSelector value={dataset} onChange={setDataset} allowCustom />
        </div>

        {/* Augmentation type selector */}
        <div className="flex flex-wrap justify-center gap-2 mb-6">
          {AUG_TYPES.map(aug => (
            <button
              key={aug.id}
              onClick={() => setAugType(aug.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                augType === aug.id
                  ? 'glass-card text-white shadow-lg'
                  : 'text-dark-200 hover:text-white hover:bg-white/5'
              }`}
            >
              {aug.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Controls */}
          <div className="space-y-4">
            <div className="glass-card rounded-xl p-4">
              <h3 className="text-sm font-bold text-white mb-3">Augmentation Settings</h3>
              {dataset === 'custom' ? (
                <div className="mb-3">
                  <DrawableCanvas data={customData} onChange={setCustomData} width={240} height={200} />
                </div>
              ) : (
                <div className="space-y-2 mb-3">
                  <Slider label="Noise" value={noise} min={0.02} max={0.4} step={0.01} onChange={setNoise} format={v => v.toFixed(2)} />
                  <Slider label="Points" value={nPoints} min={60} max={200} step={20} onChange={setNPoints} />
                </div>
              )}
              
              {augType !== 'none' && augType !== 'mixup' && (
                <Slider
                  label="Strength"
                  value={strength}
                  min={0.1}
                  max={0.8}
                  step={0.05}
                  onChange={setStrength}
                  format={v => v.toFixed(2)}
                  color="purple"
                  tooltip="How much to augment the data"
                />
              )}

              {augType === 'mixup' && (
                <Slider
                  label="Mixup Alpha"
                  value={mixupAlpha}
                  min={0.1}
                  max={0.5}
                  step={0.05}
                  onChange={setMixupAlpha}
                  format={v => v.toFixed(2)}
                  color="cyan"
                  tooltip="Beta distribution parameter for mixing ratio"
                />
              )}

              <div className="mt-4 flex items-center gap-2">
                <button
                  onClick={() => setSeed(s => s + 1)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-dark-600 hover:bg-dark-500 text-dark-200 hover:text-white text-xs font-medium transition-colors"
                >
                  <Shuffle size={14} />
                  Resample
                </button>
                <span className="text-xs text-dark-400">Seed: {seed}</span>
              </div>
            </div>

            {/* Explanation */}
            <div className="glass-card rounded-xl p-4">
              <h3 className="text-sm font-bold text-white mb-2">
                {AUG_TYPES.find(a => a.id === augType)?.name}
              </h3>
              <p className="text-xs text-dark-200 leading-relaxed">
                {augType === 'none' && 'No augmentation applied. The model sees only the original training data, which can lead to overfitting on small datasets.'}
                {augType === 'noise' && 'Adds small random perturbations to the input features. This makes the model robust to small variations and prevents memorizing exact positions.'}
                {augType === 'rotation' && 'Applies random rotations to the data points around the origin. Useful when the problem is rotation-invariant.'}
                {augType === 'scaling' && 'Randomly scales data points closer to or further from the origin. Helps with scale-invariant problems.'}
                {augType === 'cutout' && 'Randomly zeros out some features during training. Similar to dropout but applied to input features rather than hidden units.'}
                {augType === 'mixup' && 'Creates "virtual" training examples by linearly combining pairs of samples and their labels. This creates smoother decision boundaries.'}
              </p>
            </div>

            {/* Stats comparison */}
            <div className="glass-card rounded-xl p-4">
              <h3 className="text-sm font-bold text-white mb-3">Results Comparison</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-dark-300">Original Data Points</span>
                  <span className="text-xs font-mono text-white">{trainBase.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-dark-300">Augmented Data Points</span>
                  <span className="text-xs font-mono text-purple-400">{augmentedData.length}</span>
                </div>
                <div className="h-px bg-white/5" />
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="bg-dark-700/50 rounded-lg p-2">
                    <div className="text-[10px] text-orange-400">No Aug Val Acc</div>
                    <div className="text-sm font-bold text-white">
                      {(results.noAug.valAccs[results.noAug.valAccs.length - 1] * 100).toFixed(1)}%
                    </div>
                  </div>
                  <div className="bg-dark-700/50 rounded-lg p-2">
                    <div className="text-[10px] text-green-400">With Aug Val Acc</div>
                    <div className="text-sm font-bold text-white">
                      {(results.withAug.valAccs[results.withAug.valAccs.length - 1] * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Visualizations */}
          <div className="lg:col-span-2 space-y-4">
            {/* Data visualization */}
            <div className="grid grid-cols-2 gap-4">
              <div className="glass-card rounded-xl p-4">
                <div className="text-xs font-medium text-orange-400 mb-2">Original Training Data</div>
                <DecisionBoundaryCanvas
                  data={trainBase}
                  width={280}
                  height={220}
                  xRange={[-1.8, 1.8]}
                  yRange={[-1.8, 1.8]}
                  showLegend
                />
              </div>
              <div className="glass-card rounded-xl p-4">
                <div className="text-xs font-medium text-purple-400 mb-2">
                  {augType === 'none' ? 'Same as Original' : `Augmented (${AUG_TYPES.find(a => a.id === augType)?.name})`}
                </div>
                <DecisionBoundaryCanvas
                  data={augmentedData}
                  width={280}
                  height={220}
                  xRange={[-1.8, 1.8]}
                  yRange={[-1.8, 1.8]}
                  showLegend
                />
              </div>
            </div>

            {/* Decision boundaries */}
            <div className="grid grid-cols-2 gap-4">
              <div className="glass-card rounded-xl p-4">
                <div className="text-xs font-medium text-orange-400 mb-2">Trained Without Augmentation</div>
                <DecisionBoundaryCanvas
                  data={[...trainBase, ...valData]}
                  predictions={results.noAug.predictions}
                  width={280}
                  height={220}
                  xRange={[-1.8, 1.8]}
                  yRange={[-1.8, 1.8]}
                />
                <div className="mt-2 text-xs text-dark-300 text-center">
                  Train: {(results.noAug.trainAccs[results.noAug.trainAccs.length - 1] * 100).toFixed(1)}% | 
                  Val: {(results.noAug.valAccs[results.noAug.valAccs.length - 1] * 100).toFixed(1)}%
                </div>
              </div>
              <div className="glass-card rounded-xl p-4">
                <div className="text-xs font-medium text-green-400 mb-2">Trained With Augmentation</div>
                <DecisionBoundaryCanvas
                  data={[...trainBase, ...valData]}
                  predictions={results.withAug.predictions}
                  width={280}
                  height={220}
                  xRange={[-1.8, 1.8]}
                  yRange={[-1.8, 1.8]}
                />
                <div className="mt-2 text-xs text-dark-300 text-center">
                  Train: {(results.withAug.trainAccs[results.withAug.trainAccs.length - 1] * 100).toFixed(1)}% | 
                  Val: {(results.withAug.valAccs[results.withAug.valAccs.length - 1] * 100).toFixed(1)}%
                </div>
              </div>
            </div>

            {/* Weight distributions */}
            <div className="grid grid-cols-2 gap-4">
              <div className="glass-card rounded-xl p-4">
                <WeightHistogram
                  weights={getAllWeights(results.noAug.weights)}
                  color="#8c8578"
                  width={280}
                  height={100}
                  title="Weights — No Augmentation"
                />
              </div>
              <div className="glass-card rounded-xl p-4">
                <WeightHistogram
                  weights={getAllWeights(results.withAug.weights)}
                  color="#7a9b76"
                  width={280}
                  height={100}
                  title="Weights — With Augmentation"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
