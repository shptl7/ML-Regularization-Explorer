import React from 'react';
import { Play } from 'lucide-react';
import Slider from '../components/Slider';
import { DATASETS, shuffleData, type DataPoint } from '../engine/datasets';
import DatasetSelector, { type DatasetChoice } from '../components/DatasetSelector';
import DrawableCanvas from '../components/DrawableCanvas';
import { trainNetwork, predictGrid, getAllWeights } from '../engine/network';
import { generateLRSchedule, type SchedulerType, type SchedulerConfig } from '../engine/optimizers';
import DecisionBoundaryCanvas from '../components/DecisionBoundaryCanvas';
import WeightHistogram from '../components/WeightHistogram';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const SCHEDULERS: { id: SchedulerType; name: string; desc: string }[] = [
  { id: 'constant', name: 'Constant', desc: 'Fixed learning rate throughout training' },
  { id: 'step', name: 'Step Decay', desc: 'Reduce LR by factor every N epochs' },
  { id: 'exponential', name: 'Exponential', desc: 'Multiply LR by decay factor each epoch' },
  { id: 'cosine', name: 'Cosine Annealing', desc: 'Smooth cosine decay to minimum' },
  { id: 'warmup_cosine', name: 'Warmup + Cosine', desc: 'Linear warmup then cosine decay' },
  { id: 'cyclic', name: 'Cyclic', desc: 'Oscillate between min and max LR' },
];

export default function OptimizerPage() {
  const [schedulerType, setSchedulerType] = React.useState<SchedulerType>('constant');
  const [initialLR, setInitialLR] = React.useState(0.1);
  const [minLR, setMinLR] = React.useState(0.001);
  const [gamma, setGamma] = React.useState(0.5);
  const [stepSize, setStepSize] = React.useState(30);
  const [warmupEpochs, setWarmupEpochs] = React.useState(10);
  const [totalEpochs, setTotalEpochs] = React.useState(100);
  const [lambda, setLambda] = React.useState(0.01);
  const [useWeightDecay, setUseWeightDecay] = React.useState(false);
  const [isTraining, setIsTraining] = React.useState(false);
  const [dataset, setDataset] = React.useState<DatasetChoice>('moons');
  const [noise, setNoise] = React.useState(0.15);
  const [nPoints, setNPoints] = React.useState(200);
  const [customData, setCustomData] = React.useState<DataPoint[]>([]);

  // Generate LR schedule preview
  const scheduleConfig: SchedulerConfig = {
    type: schedulerType,
    initialLR,
    minLR,
    gamma,
    stepSize,
    warmupEpochs,
    totalEpochs,
    maxLR: initialLR * 3,
  };
  const lrSchedule = React.useMemo(() => generateLRSchedule(scheduleConfig), [scheduleConfig]);

  // Training data
  const { trainData, valData, allData } = React.useMemo(() => {
    const data = dataset === 'custom' ? shuffleData(customData, 42) : DATASETS[dataset].generate(nPoints, noise, 42);
    const s = Math.max(1, Math.floor(data.length * 0.7));
    return { trainData: data.slice(0, s), valData: data.slice(s), allData: data };
  }, [dataset, nPoints, noise, customData]);

  // Train model
  const [results, setResults] = React.useState<{
    trainLosses: number[];
    valLosses: number[];
    trainAccs: number[];
    valAccs: number[];
    predictions: number[][];
    weights: any;
  } | null>(null);

  const runTraining = () => {
    setIsTraining(true);
    setTimeout(() => {
      // Simple training with the configured LR
      const config = {
        learningRate: initialLR,
        lambda: useWeightDecay ? lambda : 0,
        dropoutRate: 0,
        l1Ratio: 0.5,
        epochs: totalEpochs,
        hiddenLayers: [16, 16],
        regType: useWeightDecay ? 'weight_decay' as const : 'none' as const,
      };

      const result = trainNetwork(trainData, valData, config, 42);
      const predictions = predictGrid(result.weights, [-1.8, 1.8], [-1.8, 1.8], 50);

      setResults({ ...result, predictions });
      setIsTraining(false);
    }, 50);
  };

  // Chart data
  const lrChartData = lrSchedule.map(d => ({ epoch: d.epoch, lr: d.lr }));
  const lossChartData = results?.trainLosses.map((loss, i) => ({
    epoch: i + 1,
    train: loss,
    val: results.valLosses[i],
  })) ?? [];

  return (
    <div className="pt-16 min-h-screen px-4 pb-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-6">
          <div className="caption mb-2">Schedules</div>
          <h1 className="text-3xl font-bold text-ink mb-2">Learning Rate Schedules</h1>
          <p className="text-dark-200 text-sm">Explore how learning rate scheduling affects training dynamics</p>
        </div>

        {/* Scheduler selector */}
        <div className="flex flex-wrap justify-center gap-2 mb-6">
          {SCHEDULERS.map(s => (
            <button
              key={s.id}
              onClick={() => setSchedulerType(s.id)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                schedulerType === s.id
                  ? 'glass-card text-white shadow-lg border-ink/25'
                  : 'text-dark-200 hover:text-white hover:bg-white/5'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Controls */}
          <div className="space-y-4">
            <div className="glass-card rounded-xl p-4 space-y-4">
              <h3 className="text-sm font-bold text-white">Schedule Parameters</h3>
              <DatasetSelector value={dataset} onChange={(d) => { setDataset(d); setResults(null); }} allowCustom className="mt-3" />
              {dataset === 'custom' ? (
                <div className="mt-3">
                  <DrawableCanvas data={customData} onChange={(d) => { setCustomData(d); setResults(null); }} width={240} height={200} />
                </div>
              ) : (
                <div className="space-y-2 mt-3">
                  <Slider label="Noise" value={noise} min={0.02} max={0.4} step={0.01} onChange={v => { setNoise(v); setResults(null); }} format={v => v.toFixed(2)} />
                  <Slider label="Points" value={nPoints} min={60} max={300} step={20} onChange={v => { setNPoints(v); setResults(null); }} />
                </div>
              )}
              <div className="h-px bg-line" />

              <Slider
                label="Initial LR"
                value={initialLR}
                min={0.001}
                max={0.5}
                step={0.001}
                onChange={setInitialLR}
                format={v => v.toFixed(3)}
                color="blue"
              />

              {(schedulerType === 'cosine' || schedulerType === 'warmup_cosine' || schedulerType === 'cyclic') && (
                <Slider
                  label="Min LR"
                  value={minLR}
                  min={0}
                  max={initialLR}
                  step={0.0001}
                  onChange={setMinLR}
                  format={v => v.toFixed(4)}
                  color="cyan"
                />
              )}

              {(schedulerType === 'step' || schedulerType === 'exponential') && (
                <Slider
                  label="Decay Factor (γ)"
                  value={gamma}
                  min={0.1}
                  max={0.9}
                  step={0.05}
                  onChange={setGamma}
                  format={v => v.toFixed(2)}
                  color="purple"
                />
              )}

              {(schedulerType === 'step' || schedulerType === 'cyclic') && (
                <Slider
                  label="Step Size"
                  value={stepSize}
                  min={5}
                  max={50}
                  step={5}
                  onChange={setStepSize}
                  color="green"
                />
              )}

              {schedulerType === 'warmup_cosine' && (
                <Slider
                  label="Warmup Epochs"
                  value={warmupEpochs}
                  min={1}
                  max={30}
                  step={1}
                  onChange={setWarmupEpochs}
                  color="orange"
                />
              )}

              <Slider
                label="Total Epochs"
                value={totalEpochs}
                min={20}
                max={200}
                step={10}
                onChange={setTotalEpochs}
              />

              <div className="h-px bg-line" />

              <div className="flex items-center justify-between gap-3">
                <span className="caption">Enable Weight Decay</span>
                <button
                  role="switch"
                  aria-checked={useWeightDecay}
                  aria-label="Enable weight decay"
                  onClick={() => setUseWeightDecay(v => !v)}
                  className="swiss-switch"
                />
              </div>

              {useWeightDecay && (
                <Slider
                  label="Weight Decay λ"
                  value={lambda}
                  min={0.0001}
                  max={0.1}
                  step={0.0001}
                  onChange={setLambda}
                  format={v => v.toFixed(4)}
                  color="yellow"
                />
              )}

              <button
                onClick={runTraining}
                disabled={isTraining}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-accent rounded-xl font-semibold text-sm text-white shadow-lg hover:shadow-blue-500/30 transition-all disabled:opacity-50"
              >
                {isTraining ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Play size={16} />
                )}
                {isTraining ? 'Training...' : 'Train Model'}
              </button>
            </div>

            {/* Description */}
            <div className="glass-card rounded-xl p-4">
              <h3 className="text-sm font-bold text-white mb-2">
                {SCHEDULERS.find(s => s.id === schedulerType)?.name}
              </h3>
              <p className="text-xs text-dark-200 leading-relaxed">
                {SCHEDULERS.find(s => s.id === schedulerType)?.desc}
              </p>
              {schedulerType === 'warmup_cosine' && (
                <p className="text-xs text-ink mt-2">
                  💡 Warmup helps stabilize training in the early stages when gradients can be unstable.
                </p>
              )}
              {schedulerType === 'cyclic' && (
                <p className="text-xs text-ink mt-2">
                  💡 Cyclic LR can help escape local minima and find better solutions.
                </p>
              )}
            </div>
          </div>

          {/* Visualizations */}
          <div className="lg:col-span-2 space-y-4">
            {/* LR Schedule */}
            <div className="glass-card rounded-xl p-4">
              <div className="text-xs font-medium text-dark-200 mb-2">Learning Rate Schedule</div>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={lrChartData} accessibilityLayer>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(46,64,87,0.10)" />
                  <XAxis dataKey="epoch" tick={{ fontSize: 10, fill: '#5a554c' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#5a554c' }} tickFormatter={v => v.toFixed(3)} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2dccf', borderRadius: '6px', fontSize: '11px' }}
                    formatter={(value) => [Number(value).toFixed(5), 'LR']}
                  />
                  <Line type="monotone" dataKey="lr" stroke="#2e4057" strokeWidth={2} dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Training results */}
            {results && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="glass-card rounded-xl p-4">
                    <div className="text-xs font-medium text-dark-200 mb-2">Loss Curves</div>
                    <ResponsiveContainer width="100%" height={160}>
                      <LineChart data={lossChartData} accessibilityLayer>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(46,64,87,0.10)" />
                        <XAxis dataKey="epoch" tick={{ fontSize: 9, fill: '#5a554c' }} />
                        <YAxis tick={{ fontSize: 9, fill: '#5a554c' }} />
                        <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2dccf', borderRadius: '6px', fontSize: '10px' }} />
                        <Line type="monotone" dataKey="train" stroke="#7a9b76" strokeWidth={2} dot={false} name="Train" isAnimationActive={false} />
                        <Line type="monotone" dataKey="val" stroke="#2e4057" strokeWidth={2} strokeDasharray="5 5" dot={false} name="Val" isAnimationActive={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="glass-card rounded-xl p-4">
                    <div className="text-xs font-medium text-dark-200 mb-2">Decision Boundary</div>
                    <DecisionBoundaryCanvas
                      data={allData}
                      predictions={results.predictions}
                      width={260}
                      height={160}
                      xRange={[-1.8, 1.8]}
                      yRange={[-1.8, 1.8]}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="glass-card rounded-xl p-3 text-center">
                    <div className="text-[10px] text-dark-400 uppercase">Final Train Acc</div>
                    <div className="text-lg font-bold text-green-400">
                      {(results.trainAccs[results.trainAccs.length - 1] * 100).toFixed(1)}%
                    </div>
                  </div>
                  <div className="glass-card rounded-xl p-3 text-center">
                    <div className="text-[10px] text-dark-400 uppercase">Final Val Acc</div>
                    <div className="text-lg font-bold text-ink">
                      {(results.valAccs[results.valAccs.length - 1] * 100).toFixed(1)}%
                    </div>
                  </div>
                  <div className="glass-card rounded-xl p-3 text-center">
                    <div className="text-[10px] text-dark-400 uppercase">Overfit Gap</div>
                    <div className={`text-lg font-bold ${
                      Math.abs(results.trainAccs[results.trainAccs.length - 1] - results.valAccs[results.valAccs.length - 1]) > 0.1
                        ? 'text-red-400' : 'text-green-400'
                    }`}>
                      {((results.trainAccs[results.trainAccs.length - 1] - results.valAccs[results.valAccs.length - 1]) * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>

                <div className="glass-card rounded-xl p-4">
                  <WeightHistogram
                    weights={getAllWeights(results.weights)}
                    color="#2e4057"
                    width={600}
                    height={120}
                    title="Weight Distribution"
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
