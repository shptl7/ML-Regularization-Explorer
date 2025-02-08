import React from 'react';
import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react';
import Slider from '../components/Slider';
import DecisionBoundaryCanvas from '../components/DecisionBoundaryCanvas';
import { DATASETS, shuffleData, type DatasetName, type DataPoint } from '../engine/datasets';
import DrawableCanvas from '../components/DrawableCanvas';
import type { DatasetChoice } from '../components/DatasetSelector';
import { trainNetwork, predictGrid, getAllWeights, type RegType } from '../engine/network';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const REG_COLORS: Record<RegType, string> = {
  none: '#8c8578',
  l1: '#7a9b76',
  l2: '#2e4057',
  elasticnet: '#5e7e86',
  dropout: '#c46a4a',
  weight_decay: '#b8a56b',
  early_stopping: '#6b4f42',
};

const REG_NAMES: Record<RegType, string> = {
  none: 'None',
  l1: 'L1',
  l2: 'L2',
  elasticnet: 'Elastic Net',
  dropout: 'Dropout',
  weight_decay: 'Weight Decay',
  early_stopping: 'Early Stop',
};

export default function BoundaryPlayground() {
  const [dataset, setDataset] = React.useState<DatasetChoice>('moons');
  const [customData, setCustomData] = React.useState<DataPoint[]>([]);
  const [noise, setNoise] = React.useState(0.15);
  const [nPoints] = React.useState(200);
  const [regType, setRegType] = React.useState<RegType>('none');
  const [lambda, setLambda] = React.useState(0.01);
  const [dropoutRate, setDropoutRate] = React.useState(0.3);
  const [lr, setLr] = React.useState(0.1);
  const [hiddenSize, setHiddenSize] = React.useState(16);

  const [currentEpoch, setCurrentEpoch] = React.useState(0);
  const [maxEpoch] = React.useState(150);
  const [isPlaying, setIsPlaying] = React.useState(false);

  // Pre-compute all epochs
  const { allData, epochSnapshots } = React.useMemo(() => {
    const all = dataset === 'custom' ? shuffleData(customData, 42) : DATASETS[dataset].generate(nPoints, noise, 42);
    const split = Math.floor(all.length * 0.7);
    const train = all.slice(0, split);
    const val = all.slice(split);

    // Train and capture snapshots at various epochs
    const snapshots: { epoch: number; predictions: number[][]; trainLoss: number; valLoss: number; trainAcc: number; valAcc: number; weights: number[] }[] = [];
    const checkpoints = [0, 1, 2, 3, 5, 8, 10, 15, 20, 25, 30, 40, 50, 60, 75, 100, 125, 150];

    for (const ep of checkpoints) {
      if (ep > maxEpoch) break;
      if (ep === 0) {
        snapshots.push({
          epoch: 0,
          predictions: Array(50).fill(null).map(() => Array(50).fill(0.5)),
          trainLoss: 0.693,
          valLoss: 0.693,
          trainAcc: 0.5,
          valAcc: 0.5,
          weights: [],
        });
        continue;
      }

      const config = {
        learningRate: lr,
        lambda: (regType !== 'dropout' && regType !== 'early_stopping') ? lambda : 0,
        dropoutRate: regType === 'dropout' ? dropoutRate : 0,
        l1Ratio: 0.5,
        epochs: ep,
        hiddenLayers: [hiddenSize, hiddenSize],
        regType,
        earlyStopping: regType === 'early_stopping' ? { patience: 15 } : undefined,
      };

      const result = trainNetwork(train, val, config, 42);
      const predictions = predictGrid(result.weights, [-1.8, 1.8], [-1.8, 1.8], 50);
      snapshots.push({
        epoch: ep,
        predictions,
        trainLoss: result.trainLosses[result.trainLosses.length - 1],
        valLoss: result.valLosses[result.valLosses.length - 1],
        trainAcc: result.trainAccs[result.trainAccs.length - 1],
        valAcc: result.valAccs[result.valAccs.length - 1],
        weights: getAllWeights(result.weights),
      });
    }

    return { allData: all, epochSnapshots: snapshots };
  }, [dataset, noise, nPoints, regType, lambda, dropoutRate, lr, hiddenSize, maxEpoch, customData]);

  // Find the closest snapshot for current epoch
  const currentSnapshot = React.useMemo(() => {
    let best = epochSnapshots[0];
    for (const s of epochSnapshots) {
      if (s.epoch <= currentEpoch) best = s;
      else break;
    }
    return best;
  }, [epochSnapshots, currentEpoch]);

  // Auto-play
  React.useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setCurrentEpoch(prev => {
        if (prev >= maxEpoch) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 80);
    return () => clearInterval(timer);
  }, [isPlaying, maxEpoch]);

  const lossData = React.useMemo(() => {
    return epochSnapshots.filter(s => s.epoch <= currentEpoch).map(s => ({
      epoch: s.epoch,
      train: s.trainLoss,
      val: s.valLoss,
    }));
  }, [epochSnapshots, currentEpoch]);

  const accData = React.useMemo(() => {
    return epochSnapshots.filter(s => s.epoch <= currentEpoch).map(s => ({
      epoch: s.epoch,
      train: s.trainAcc * 100,
      val: s.valAcc * 100,
    }));
  }, [epochSnapshots, currentEpoch]);

  return (
    <div className="pt-16 min-h-screen px-4 pb-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-6">
          <div className="caption mb-2">Epoch by Epoch</div>
          <h1 className="text-3xl font-bold text-ink mb-2">Decision Boundary Playground</h1>
          <p className="text-dark-200 text-sm">Watch how the decision boundary evolves during training with different regularization</p>
          <div className="flex justify-center mt-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-sm border border-line bg-card text-[11px] font-mono uppercase tracking-wide text-ink-soft">
              <span className={`w-1.5 h-1.5 rounded-full ${isPlaying ? 'bg-contour-green status-dot' : 'bg-ink-soft/50'}`} />
              {isPlaying ? `Training · epoch ${currentEpoch} / ${maxEpoch}` : currentEpoch > 0 ? `Epoch ${currentEpoch} / ${maxEpoch}` : 'Ready'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Controls */}
          <div className="glass-card rounded-xl p-4 space-y-4">
            <div>
              <h3 className="text-xs font-bold text-white uppercase mb-2">Dataset</h3>
              <div className="grid grid-cols-2 gap-1">
                {Object.entries(DATASETS).filter(([, ds]) => ds.classes === 2).map(([key, ds]) => (
                  <button
                    key={key}
                    onClick={() => { setDataset(key as DatasetName); setCurrentEpoch(0); setIsPlaying(false); }}
                    className={`px-2 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      dataset === key
                        ? 'bg-ink/10 text-ink'
                        : 'text-dark-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {ds.icon} {ds.name}
                  </button>
                ))}
                <button
                  onClick={() => { setDataset('custom'); setCurrentEpoch(0); setIsPlaying(false); }}
                  className={`px-2 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1 ${
                    dataset === 'custom' ? 'bg-ink/10 text-ink' : 'text-dark-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  ✎ Custom
                </button>
              </div>
              {dataset === 'custom' && (
                <div className="mt-3">
                  <DrawableCanvas data={customData} onChange={d => { setCustomData(d); setCurrentEpoch(0); }} width={230} height={190} />
                </div>
              )}
            </div>

            <div>
              <h3 className="text-xs font-bold text-white uppercase mb-2">Regularization</h3>
              <div className="space-y-1">
                {(['none', 'l1', 'l2', 'elasticnet', 'dropout', 'weight_decay', 'early_stopping'] as RegType[]).map(rt => (
                  <button
                    key={rt}
                    onClick={() => { setRegType(rt); setCurrentEpoch(0); setIsPlaying(false); }}
                    className={`flex items-center gap-2 w-full px-2 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      regType === rt
                        ? 'bg-white/10 text-white'
                        : 'text-dark-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: REG_COLORS[rt] }} />
                    {REG_NAMES[rt]}
                  </button>
                ))}
              </div>
            </div>

            <Slider label="Noise" value={noise} min={0.05} max={0.4} step={0.01} onChange={v => { setNoise(v); setCurrentEpoch(0); }} format={v => v.toFixed(2)} />
            <Slider label="Learning Rate" value={lr} min={0.01} max={0.3} step={0.01} onChange={v => { setLr(v); setCurrentEpoch(0); }} format={v => v.toFixed(2)} color="cyan" />
            <Slider label="Hidden Neurons" value={hiddenSize} min={4} max={32} step={2} onChange={v => { setHiddenSize(v); setCurrentEpoch(0); }} color="purple" />

            {(regType === 'l1' || regType === 'l2' || regType === 'elasticnet' || regType === 'weight_decay') && (
              <Slider label="λ" value={lambda} min={0.001} max={0.1} step={0.001} onChange={v => { setLambda(v); setCurrentEpoch(0); }} format={v => v.toFixed(3)} color="green" />
            )}
            {regType === 'dropout' && (
              <Slider label="Dropout" value={dropoutRate} min={0.1} max={0.7} step={0.05} onChange={v => { setDropoutRate(v); setCurrentEpoch(0); }} format={v => `${(v * 100).toFixed(0)}%`} color="purple" />
            )}
          </div>

          {/* Main visualization */}
          <div className="lg:col-span-3 space-y-4">
            {/* Playback */}
            <div className="glass-card rounded-xl p-4">
              <div className="flex items-center gap-3 mb-3">
                <button
                  onClick={() => { setCurrentEpoch(0); setIsPlaying(false); }}
                  className="p-2 rounded-lg hover:bg-white/10 text-dark-200 hover:text-white transition-all"
                >
                  <RotateCcw size={16} />
                </button>
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="p-2 rounded-lg bg-ink/10 text-ink hover:bg-ink/15 transition-all"
                >
                  {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                </button>
                <button
                  onClick={() => setCurrentEpoch(Math.min(currentEpoch + 10, maxEpoch))}
                  className="p-2 rounded-lg hover:bg-white/10 text-dark-200 hover:text-white transition-all"
                >
                  <SkipForward size={16} />
                </button>

                <div className="flex-1 relative">
                  <input
                    type="range"
                    min={0}
                    max={maxEpoch}
                    value={currentEpoch}
                    onChange={e => setCurrentEpoch(parseInt(e.target.value))}
                    className="w-full slider-custom"
                  />
                </div>

                <div className="text-sm font-mono font-bold text-white min-w-[100px] text-right">
                  Epoch {currentEpoch} <span className="text-dark-300">/ {maxEpoch}</span>
                </div>
              </div>

              {/* Decision Boundary */}
              <div className="flex flex-col items-center">
                <DecisionBoundaryCanvas
                  data={allData}
                  predictions={currentSnapshot.predictions}
                  width={500}
                  height={400}
                  xRange={[-1.8, 1.8]}
                  yRange={[-1.8, 1.8]}
                  showLegend={true}
                />

                {/* Stats bar */}
                <div className="flex gap-4 mt-3 text-xs">
                  <div className="glass-card-light rounded-lg px-3 py-1.5">
                    <span className="text-dark-300">Train Acc: </span>
                    <span className="font-mono font-bold text-green-400">{(currentSnapshot.trainAcc * 100).toFixed(1)}%</span>
                  </div>
                  <div className="glass-card-light rounded-lg px-3 py-1.5">
                    <span className="text-dark-300">Val Acc: </span>
                    <span className="font-mono font-bold text-ink">{(currentSnapshot.valAcc * 100).toFixed(1)}%</span>
                  </div>
                  <div className="glass-card-light rounded-lg px-3 py-1.5">
                    <span className="text-dark-300">Gap: </span>
                    <span className={`font-mono font-bold ${
                      Math.abs(currentSnapshot.trainAcc - currentSnapshot.valAcc) > 0.1 ? 'text-red-400' : 'text-green-400'
                    }`}>
                      {((currentSnapshot.trainAcc - currentSnapshot.valAcc) * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="glass-card-light rounded-lg px-3 py-1.5">
                    <span className="text-dark-300">Reg: </span>
                    <span className="font-mono font-bold" style={{ color: REG_COLORS[regType] }}>{REG_NAMES[regType]}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="glass-card rounded-xl p-4">
                <div className="text-xs font-medium text-dark-200 mb-2">Loss Curves</div>
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={lossData} accessibilityLayer>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(46,64,87,0.10)" />
                    <XAxis dataKey="epoch" tick={{ fontSize: 10, fill: '#5a554c' }} />
                    <YAxis tick={{ fontSize: 10, fill: '#5a554c' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2dccf', borderRadius: '6px', fontSize: '11px' }} />
                    <Line type="monotone" dataKey="train" stroke="#7a9b76" strokeWidth={2} dot={false} name="Train" isAnimationActive={false} />
                    <Line type="monotone" dataKey="val" stroke="#2e4057" strokeWidth={2} strokeDasharray="5 5" dot={false} name="Validation" isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="glass-card rounded-xl p-4">
                <div className="text-xs font-medium text-dark-200 mb-2">Accuracy</div>
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={accData} accessibilityLayer>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(46,64,87,0.10)" />
                    <XAxis dataKey="epoch" tick={{ fontSize: 10, fill: '#5a554c' }} />
                    <YAxis tick={{ fontSize: 10, fill: '#5a554c' }} domain={[0, 100]} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2dccf', borderRadius: '6px', fontSize: '11px' }} />
                    <Line type="monotone" dataKey="train" stroke="#7a9b76" strokeWidth={2} dot={false} name="Train %" isAnimationActive={false} />
                    <Line type="monotone" dataKey="val" stroke="#2e4057" strokeWidth={2} strokeDasharray="5 5" dot={false} name="Val %" isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
