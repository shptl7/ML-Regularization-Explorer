import React from 'react';
import { Play, Settings, ChevronDown, ChevronUp, Bookmark, Pencil } from 'lucide-react';
import Slider from '../components/Slider';
import DecisionBoundaryCanvas from '../components/DecisionBoundaryCanvas';
import WeightHistogram from '../components/WeightHistogram';
import PresetGallery from '../components/PresetGallery';
import ExportButton from '../components/ExportButton';
import CodeExport from '../components/CodeExport';
import type { PyConfig } from '../engine/pytorch';
import ArchitectureEditor from '../components/ArchitectureEditor';
import DrawableCanvas from '../components/DrawableCanvas';
import GradientFlowChart from '../components/GradientFlowChart';
import { DATASETS, type DatasetName, type DataPoint } from '../engine/datasets';
import { getAllWeights, classify, type RegType, type TrainingResult } from '../engine/network';
import TrainerWorker from '../engine/trainer.worker?worker&inline';
import type { TrainResult } from '../engine/trainer.worker';
import ConfusionMatrix from '../components/ConfusionMatrix';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

type DatasetChoice = DatasetName | 'custom';

// Earthy, map-like data palette (accent orange is reserved for the primary action)
const REG_OPTIONS: { id: RegType; name: string; color: string; colorHex: string }[] = [
  { id: 'none', name: 'No Regularization', color: 'stone', colorHex: '#8c8578' },
  { id: 'l1', name: 'L1 (Lasso)', color: 'green', colorHex: '#7a9b76' },
  { id: 'l2', name: 'L2 (Ridge)', color: 'depth', colorHex: '#2e4057' },
  { id: 'elasticnet', name: 'Elastic Net', color: 'teal', colorHex: '#5e7e86' },
  { id: 'dropout', name: 'Dropout', color: 'terracotta', colorHex: '#c46a4a' },
  { id: 'weight_decay', name: 'Weight Decay', color: 'sand', colorHex: '#b8a56b' },
  { id: 'early_stopping', name: 'Early Stopping', color: 'umber', colorHex: '#6b4f42' },
];

interface SlotConfig {
  regType: RegType;
  lambda: number;
  dropoutRate: number;
  l1Ratio: number;
}



export default function ComparisonLab() {
  const [dataset, setDataset] = React.useState<DatasetChoice>('moons');
  const [noise, setNoise] = React.useState(0.15);
  const [nPoints, setNPoints] = React.useState(200);
  const [epochs, setEpochs] = React.useState(100);
  const [lr, setLr] = React.useState(0.1);
  const [optimizer, setOptimizer] = React.useState<'sgd' | 'adam' | 'adamw'>('sgd');
  const [hiddenLayers, setHiddenLayers] = React.useState<number[]>([16, 16]);
  const [numSlots, setNumSlots] = React.useState(3);
  const [showSettings, setShowSettings] = React.useState(false);
  const [showPresets, setShowPresets] = React.useState(false);
  const [customData, setCustomData] = React.useState<DataPoint[]>([]);

  const [slots, setSlots] = React.useState<SlotConfig[]>([
    { regType: 'none', lambda: 0.01, dropoutRate: 0.3, l1Ratio: 0.5 },
    { regType: 'l1', lambda: 0.01, dropoutRate: 0.3, l1Ratio: 0.5 },
    { regType: 'l2', lambda: 0.01, dropoutRate: 0.3, l1Ratio: 0.5 },
    { regType: 'dropout', lambda: 0.01, dropoutRate: 0.3, l1Ratio: 0.5 },
  ]);

  const [results, setResults] = React.useState<(TrainingResult & { predictions: number[][]; confidence: number[][] })[] | null>(null);
  const [isTraining, setIsTraining] = React.useState(false);
  const [liveEpoch, setLiveEpoch] = React.useState(0);
  const runIdRef = React.useRef(0);
  const workersRef = React.useRef<Worker[]>([]);
  const onResultRef = React.useRef<((m: TrainResult) => void) | null>(null);

  // Generate data (or use the custom drawn dataset)
  const { trainData, valData } = React.useMemo(() => {
    let all: DataPoint[];
    if (dataset === 'custom') {
      // Deterministic shuffle so both classes are represented in train and val
      all = [...customData];
      let s = 42;
      for (let i = all.length - 1; i > 0; i--) {
        s = (s * 16807) % 2147483647;
        const j = Math.floor((s / 2147483647) * (i + 1));
        [all[i], all[j]] = [all[j], all[i]];
      }
    } else {
      all = DATASETS[dataset].generate(nPoints, noise, 42);
    }
    const split = Math.max(1, Math.floor(all.length * 0.7));
    return { trainData: all.slice(0, split), valData: all.slice(split) };
  }, [dataset, noise, nPoints, customData]);

  const allData = React.useMemo(() => [...trainData, ...valData], [trainData, valData]);
  const nClasses = dataset !== 'custom' ? DATASETS[dataset].classes : 2;
  const pyConfigs = slots.slice(0, numSlots).map(s => ({
    name: REG_OPTIONS.find(o => o.id === s.regType)!.name,
    cfg: { hiddenLayers, lr, epochs, numClasses: nClasses, regType: s.regType, lambda: s.lambda, dropoutRate: s.dropoutRate, l1Ratio: s.l1Ratio, optimizer } as PyConfig,
  }));

  const runTraining = React.useCallback(() => {
    // Need enough data to train (relevant for the custom drawing mode)
    if (trainData.length < 2 || valData.length < 1) {
      setResults(null);
      return;
    }
    const pool = workersRef.current;
    if (!pool.length) return; // workers not ready yet

    const activeSlots = slots.slice(0, numSlots);
    const configs = activeSlots.map(slot => ({
      learningRate: lr,
      lambda: slot.lambda,
      dropoutRate: slot.dropoutRate,
      l1Ratio: slot.l1Ratio,
      epochs,
      hiddenLayers,
      regType: slot.regType,
      numClasses: nClasses,
      optimizer,
      earlyStopping: slot.regType === 'early_stopping' ? { patience: 15 } : undefined,
    }));

    const runId = ++runIdRef.current;
    setIsTraining(true);
    setLiveEpoch(0);

    // ~20 checkpoints so boundaries + curves visibly settle (skipped for reduced motion)
    const reduceMotion = typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let checkpoints: number[] | undefined;
    if (!reduceMotion && epochs > 1) {
      const steps = Math.min(20, epochs);
      checkpoints = [];
      for (let s = 1; s <= steps; s++) {
        const ep = Math.max(1, Math.round((epochs * s) / steps));
        if (checkpoints[checkpoints.length - 1] !== ep) checkpoints.push(ep);
      }
    }

    // Results stream back from the worker pool (one worker per slot) — the UI never blocks.
    let maxEp = 0;
    let finals = 0;
    const needed = activeSlots.length;
    onResultRef.current = (msg: TrainResult) => {
      if (runIdRef.current !== runId) return; // a newer run superseded this one
      const i = Number(msg.id);
      setResults(prev => {
        const next = prev ? prev.slice() : [];
        next[i] = { ...msg.result, predictions: msg.cls, confidence: msg.conf };
        return next;
      });
      if (msg.ep > maxEp) { maxEp = msg.ep; setLiveEpoch(maxEp); }
      if (msg.final) { finals += 1; if (finals >= needed) setIsTraining(false); }
    };

    activeSlots.forEach((_, i) => {
      pool[i].postMessage({
        id: String(i),
        train: trainData,
        val: valData,
        config: configs[i],
        seed: 42 + i,
        bounds: [-1.8, 1.8, -1.8, 1.8],
        resolution: 50,
        checkpoints,
      });
    });
  }, [slots, numSlots, trainData, valData, lr, epochs, hiddenLayers, nClasses, optimizer]);

  // A small pool of trainers (one per slot) lives for the page's lifetime.
  React.useEffect(() => {
    const pool: Worker[] = [];
    for (let i = 0; i < 4; i++) {
      const w = new TrainerWorker();
      w.onmessage = (e: MessageEvent<TrainResult>) => onResultRef.current?.(e.data);
      pool.push(w);
    }
    workersRef.current = pool;
    return () => { pool.forEach(w => w.terminate()); workersRef.current = []; };
  }, []);

  // Apply a preset from the gallery: update global controls + the first slot's technique
  const applyPreset = React.useCallback((config: Record<string, any>) => {
    if (config.dataset) setDataset(config.dataset as DatasetChoice);
    if (typeof config.noise === 'number') setNoise(config.noise);
    if (typeof config.epochs === 'number') setEpochs(config.epochs);
    if (Array.isArray(config.hiddenLayers)) setHiddenLayers(config.hiddenLayers);
    setSlots(prev => {
      const next = [...prev];
      next[0] = {
        regType: (config.regType ?? 'l2') as RegType,
        lambda: typeof config.lambda === 'number' ? config.lambda : 0.01,
        dropoutRate: typeof config.dropoutRate === 'number' ? config.dropoutRate : 0.3,
        l1Ratio: typeof config.l1Ratio === 'number' ? config.l1Ratio : 0.5,
      };
      // Keep a "no regularization" baseline in the second slot for contrast
      next[1] = { ...next[1], regType: 'none' };
      return next;
    });
    setShowPresets(false);
  }, []);

  // Snapshot of the current comparison, used by the Export button
  const exportData = React.useMemo(() => {
    if (!results) return undefined;
    return {
      dataset,
      noise,
      epochs,
      learningRate: lr,
      hiddenLayers,
      results: results.map((r, i) => ({
        technique: slots[i]?.regType,
        lambda: slots[i]?.lambda,
        finalTrainAcc: r.trainAccs[r.trainAccs.length - 1],
        finalValAcc: r.valAccs[r.valAccs.length - 1],
        finalTrainLoss: r.trainLosses[r.trainLosses.length - 1],
        finalValLoss: r.valLosses[r.valLosses.length - 1],
        epochsRun: r.epoch,
        stoppedEarly: r.stoppedEarly,
      })),
    };
  }, [results, dataset, noise, epochs, lr, hiddenLayers, slots]);

  const updateSlot = (index: number, updates: Partial<SlotConfig>) => {
    setSlots(prev => prev.map((s, i) => i === index ? { ...s, ...updates } : s));
  };

  // Auto-train on mount
  React.useEffect(() => {
    runTraining();
  }, []);

  // Prepare chart data
  const lossChartData = React.useMemo(() => {
    if (!results) return [];
    const maxLen = Math.max(...results.map(r => r.trainLosses.length));
    const data = [];
    for (let i = 0; i < maxLen; i++) {
      const point: any = { epoch: i + 1 };
      results.forEach((r, idx) => {
        if (i < r.trainLosses.length) {
          point[`train_${idx}`] = r.trainLosses[i];
          point[`val_${idx}`] = r.valLosses[i];
        }
      });
      data.push(point);
    }
    return data;
  }, [results, slots]);

  return (
    <div className="pt-16 min-h-screen px-4 pb-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-6">
          <div className="caption mb-2">Side by Side</div>
          <h1 className="text-3xl font-bold text-ink mb-2">Comparison Lab</h1>
          <p className="text-dark-200 text-sm">Compare regularization techniques side-by-side on the same dataset</p>
          <div className="flex justify-center mt-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-sm border border-line bg-card text-[11px] font-mono uppercase tracking-wide text-ink-soft">
              <span className={`w-1.5 h-1.5 rounded-full ${isTraining ? 'bg-contour-green status-dot' : 'bg-ink-soft/50'}`} />
              {isTraining ? `Training · epoch ${liveEpoch} / ${epochs}` : results ? `Mapped · ${epochs} epochs · ${numSlots} models` : 'Idle'}
            </span>
          </div>
        </div>

        {/* Controls Bar */}
        <div className="glass-card rounded-xl p-4 mb-6">
          <div className="flex flex-wrap items-center gap-3">
            {/* Dataset selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-dark-200">Dataset:</span>
              <div className="flex gap-1">
                {Object.entries(DATASETS).map(([key, ds]) => (
                  <button
                    key={key}
                    onClick={() => setDataset(key as DatasetName)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      dataset === key
                        ? 'bg-ink text-paper border border-ink'
                        : 'text-dark-200 hover:text-white hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    {ds.icon} {ds.name}
                  </button>
                ))}
                <button
                  onClick={() => setDataset('custom')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1 ${
                    dataset === 'custom'
                      ? 'bg-ink text-paper border border-ink'
                      : 'text-dark-200 hover:text-white hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <Pencil size={12} /> Custom
                </button>
              </div>
            </div>

            <div className="flex-1" />

            {/* Presets */}
            <button
              onClick={() => setShowPresets(!showPresets)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                showPresets ? 'bg-yellow-500/20 text-yellow-400' : 'text-dark-200 hover:text-white hover:bg-white/5'
              }`}
            >
              <Bookmark size={14} /> Presets
            </button>

            {/* Export current comparison */}
            <ExportButton data={exportData} filename="regularization-comparison" />

            <CodeExport configs={pyConfigs} />

            {/* Slots count */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-dark-200">Compare:</span>
              {[2, 3, 4].map(n => (
                <button
                  key={n}
                  onClick={() => setNumSlots(n)}
                  className={`w-7 h-7 rounded-lg text-xs font-bold transition-all ${
                    numSlots === n ? 'bg-ink text-paper' : 'text-dark-300 hover:text-ink hover:bg-line/60'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowSettings(!showSettings)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-dark-200 hover:text-white hover:bg-white/5 transition-all"
            >
              <Settings size={14} />
              {showSettings ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>

            <button
              onClick={runTraining}
              disabled={isTraining}
              className="flex items-center gap-2 px-5 py-2 bg-accent hover:bg-[#cf4c1f] rounded-sm font-semibold text-sm uppercase tracking-wide transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ color: '#fff' }}
            >
              {isTraining ? (
                <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                <Play size={16} />
              )}
              {isTraining ? 'Training…' : 'Train All'}
            </button>
          </div>

          {/* Advanced Settings */}
          {showSettings && (
            <div className="mt-4 pt-4 border-t border-white/5 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <Slider label="Noise" value={noise} min={0.01} max={0.5} step={0.01} onChange={setNoise} format={v => v.toFixed(2)} />
                <Slider label="Points" value={nPoints} min={50} max={400} step={10} onChange={setNPoints} />
                <Slider label="Epochs" value={epochs} min={20} max={300} step={10} onChange={setEpochs} />
                <Slider label="Learning Rate" value={lr} min={0.01} max={0.5} step={0.01} onChange={setLr} format={v => v.toFixed(2)} color="cyan" />
              </div>
              <div className="flex items-center gap-3 border-t border-white/5 pt-4">
                <span className="caption">Optimizer</span>
                <div className="flex gap-1">
                  {(['sgd', 'adam', 'adamw'] as const).map(o => (
                    <button
                      key={o}
                      onClick={() => setOptimizer(o)}
                      aria-pressed={optimizer === o}
                      className={`px-3 py-1 rounded-sm text-xs font-medium transition-all ${
                        optimizer === o ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink hover:bg-line/60 border border-line'
                      }`}
                    >
                      {o.toUpperCase()}
                    </button>
                  ))}
                </div>
                <span className="text-[11px] text-ink-soft">Try L2 with Adam vs AdamW</span>
              </div>
              <div className="border-t border-white/5 pt-4">
                <ArchitectureEditor layers={hiddenLayers} onChange={setHiddenLayers} />
              </div>
            </div>
          )}
        </div>

        {/* Preset Gallery panel */}
        {showPresets && (
          <div className="glass-card rounded-xl p-4 mb-6">
            <PresetGallery
              onSelect={applyPreset}
              currentConfig={{ dataset, noise, epochs, hiddenLayers, ...slots[0] }}
            />
          </div>
        )}

        {/* Custom dataset drawing */}
        {dataset === 'custom' && (
          <div className="glass-card rounded-xl p-4 mb-6">
            <div className="flex flex-col items-center gap-3">
              <p className="text-xs text-dark-300 text-center max-w-md">
                Draw your own dataset — pick a class, then click or drag on the canvas. Add at least a few points of
                each class, then hit <span className="text-ink font-medium">Train All</span>.
              </p>
              <DrawableCanvas data={customData} onChange={setCustomData} width={360} height={360} />
            </div>
          </div>
        )}

        {/* Slot Configs + Results */}
        <div className="grid gap-4 mb-6" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
          {slots.slice(0, numSlots).map((slot, idx) => {
            const regOpt = REG_OPTIONS.find(o => o.id === slot.regType)!;
            const result = results?.[idx];
            const weights = result ? getAllWeights(result.weights) : [];

            return (
              <div key={idx} className="glass-card rounded-xl overflow-hidden">
                {/* Slot header */}
                <div className="p-3 border-b border-white/5">
                  <select
                    value={slot.regType}
                    onChange={e => updateSlot(idx, { regType: e.target.value as RegType })}
                    className="w-full bg-dark-700 text-white text-sm font-semibold rounded-lg px-3 py-2 border border-white/10 focus:outline-none focus:border-blue-500"
                  >
                    {REG_OPTIONS.map(o => (
                      <option key={o.id} value={o.id}>{o.name}</option>
                    ))}
                  </select>

                  {/* Per-technique controls */}
                  <div className="mt-3 space-y-2">
                    {(slot.regType === 'l1' || slot.regType === 'l2' || slot.regType === 'elasticnet' || slot.regType === 'weight_decay') && (
                      <Slider
                        label="λ (strength)"
                        value={slot.lambda}
                        min={0.001}
                        max={0.2}
                        step={0.001}
                        onChange={v => updateSlot(idx, { lambda: v })}
                        format={v => v.toFixed(3)}
                        color={regOpt.color}
                        tooltip="Regularization strength — higher values penalize weights more"
                      />
                    )}
                    {slot.regType === 'dropout' && (
                      <Slider
                        label="Dropout Rate"
                        value={slot.dropoutRate}
                        min={0.1}
                        max={0.8}
                        step={0.05}
                        onChange={v => updateSlot(idx, { dropoutRate: v })}
                        format={v => `${(v * 100).toFixed(0)}%`}
                        color="purple"
                        tooltip="Probability of dropping each neuron during training"
                      />
                    )}
                    {slot.regType === 'elasticnet' && (
                      <Slider
                        label="L1 Ratio"
                        value={slot.l1Ratio}
                        min={0}
                        max={1}
                        step={0.05}
                        onChange={v => updateSlot(idx, { l1Ratio: v })}
                        format={v => v.toFixed(2)}
                        color="cyan"
                        tooltip="0 = pure L2, 1 = pure L1"
                      />
                    )}
                  </div>
                </div>

                {/* Decision boundary */}
                <div className="p-3">
                  <DecisionBoundaryCanvas
                    data={allData}
                    predictions={result?.predictions}
                    width={280}
                    height={200}
                    xRange={[-1.8, 1.8]}
                    yRange={[-1.8, 1.8]}
                    numClasses={nClasses}
                    confidence={result?.confidence}
                    ariaLabel={
                      result
                        ? `${regOpt.name}: decision boundary, validation accuracy ${(result.valAccs[result.valAccs.length - 1] * 100).toFixed(0)} percent, ${nClasses} classes`
                        : `${regOpt.name}: not yet trained`
                    }
                  />
                </div>

                {/* Weight histogram */}
                <div className="px-3 pb-3">
                  <WeightHistogram
                    weights={weights}
                    color={regOpt.colorHex}
                    width={280}
                    height={100}
                    title="Weight Distribution"
                  />
                </div>

                {/* Stats */}
                {result && (
                  <div className="px-3 pb-3 grid grid-cols-2 gap-2">
                    <div className="bg-dark-700/50 rounded-lg p-2 text-center">
                      <div className="text-[10px] text-dark-300 uppercase">Train Acc</div>
                      <div className="text-sm font-bold text-white">
                        {(result.trainAccs[result.trainAccs.length - 1] * 100).toFixed(1)}%
                      </div>
                    </div>
                    <div className="bg-dark-700/50 rounded-lg p-2 text-center">
                      <div className="text-[10px] text-dark-300 uppercase">Val Acc</div>
                      <div className="text-sm font-bold text-white">
                        {(result.valAccs[result.valAccs.length - 1] * 100).toFixed(1)}%
                      </div>
                    </div>
                    <div className="bg-dark-700/50 rounded-lg p-2 text-center">
                      <div className="text-[10px] text-dark-300 uppercase">Overfit Gap</div>
                      <div className={`text-sm font-bold ${
                        Math.abs(result.trainAccs[result.trainAccs.length - 1] - result.valAccs[result.valAccs.length - 1]) > 0.1
                          ? 'text-red-400' : 'text-green-400'
                      }`}>
                        {((result.trainAccs[result.trainAccs.length - 1] - result.valAccs[result.valAccs.length - 1]) * 100).toFixed(1)}%
                      </div>
                    </div>
                    <div className="bg-dark-700/50 rounded-lg p-2 text-center">
                      <div className="text-[10px] text-dark-300 uppercase">Epochs</div>
                      <div className="text-sm font-bold text-white">
                        {result.epoch}{result.stoppedEarly && <span className="text-red-400 text-[10px]"> ⏹</span>}
                      </div>
                    </div>
                  </div>
                )}

                {/* Complexity Indicator */}
                {result && (() => {
                  const w = getAllWeights(result.weights);
                  const l2Norm = Math.sqrt(w.reduce((a, b) => a + b * b, 0));
                  const maxNorm = 20;
                  const complexity = Math.min(1, l2Norm / maxNorm);
                  return (
                    <div className="px-3 pb-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] text-dark-300 uppercase">Model Complexity</span>
                        <span className="text-[10px] font-mono text-dark-200">‖w‖₂ = {l2Norm.toFixed(2)}</span>
                      </div>
                      <div className="w-full h-1.5 bg-dark-600 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            complexity > 0.7 ? 'bg-red-500' : complexity > 0.4 ? 'bg-yellow-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${complexity * 100}%` }}
                        />
                      </div>
                    </div>
                  );
                })()}

                {/* Per-class metrics */}
                {result && (
                  <div className="px-3 pb-3 border-t border-white/5 pt-3">
                    <ConfusionMatrix predicted={classify(result.weights, valData)} actual={valData.map(p => p.label)} numClasses={nClasses} />
                  </div>
                )}

                {/* Gradient flow */}
                {result && result.gradientNorms.length > 0 && (
                  <div className="px-3 pb-3 border-t border-white/5 pt-3">
                    <GradientFlowChart gradientNorms={result.gradientNorms} height={120} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Loss Curves */}
        {results && lossChartData.length > 0 && (
          <div className="glass-card rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Training & Validation Loss</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Training Loss */}
              <div>
                <div className="text-xs font-medium text-dark-200 mb-2">Training Loss</div>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={lossChartData} accessibilityLayer>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(46,64,87,0.10)" />
                    <XAxis dataKey="epoch" tick={{ fontSize: 10, fill: '#5a554c' }} />
                    <YAxis tick={{ fontSize: 10, fill: '#5a554c' }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2dccf', borderRadius: '6px', fontSize: '11px', fontFamily: '"IBM Plex Mono", monospace' }}
                      labelStyle={{ color: '#23201c' }}
                    />
                    {slots.slice(0, numSlots).map((slot, idx) => {
                      const opt = REG_OPTIONS.find(o => o.id === slot.regType)!;
                      return (
                        <Line
                          key={`train_${idx}`}
                          type="monotone"
                          dataKey={`train_${idx}`}
                          stroke={opt.colorHex}
                          strokeWidth={2}
                          dot={false}
                          name={`${opt.name} (train)`}
                        isAnimationActive={false} />
                      );
                    })}
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Validation Loss */}
              <div>
                <div className="text-xs font-medium text-dark-200 mb-2">Validation Loss</div>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={lossChartData} accessibilityLayer>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(46,64,87,0.10)" />
                    <XAxis dataKey="epoch" tick={{ fontSize: 10, fill: '#5a554c' }} />
                    <YAxis tick={{ fontSize: 10, fill: '#5a554c' }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2dccf', borderRadius: '6px', fontSize: '11px', fontFamily: '"IBM Plex Mono", monospace' }}
                      labelStyle={{ color: '#23201c' }}
                    />
                    {slots.slice(0, numSlots).map((slot, idx) => {
                      const opt = REG_OPTIONS.find(o => o.id === slot.regType)!;
                      return (
                        <Line
                          key={`val_${idx}`}
                          type="monotone"
                          dataKey={`val_${idx}`}
                          stroke={opt.colorHex}
                          strokeWidth={2}
                          strokeDasharray="5 5"
                          dot={false}
                          name={`${opt.name} (val)`}
                        isAnimationActive={false} />
                      );
                    })}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 mt-3 justify-center">
              {slots.slice(0, numSlots).map((slot, idx) => {
                const opt = REG_OPTIONS.find(o => o.id === slot.regType)!;
                return (
                  <div key={idx} className="flex items-center gap-1.5 text-xs text-dark-200">
                    <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: opt.colorHex }} />
                    {opt.name}
                  </div>
                );
              })}
              <span className="text-xs text-dark-300 ml-2">— solid = train, dashed = validation</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
