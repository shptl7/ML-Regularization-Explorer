import React from 'react';
import DecisionBoundaryCanvas from '../components/DecisionBoundaryCanvas';
import Slider from '../components/Slider';
import { DATASETS, type DatasetName, type DataPoint } from '../engine/datasets';
import { type RegType, type TrainingConfig } from '../engine/network';
import TrainerWorker from '../engine/trainer.worker?worker&inline';
import type { TrainResult } from '../engine/trainer.worker';

const TECHNIQUES: { id: RegType; name: string }[] = [
  { id: 'none', name: 'No Reg' },
  { id: 'l1', name: 'L1' },
  { id: 'l2', name: 'L2' },
  { id: 'elasticnet', name: 'Elastic Net' },
  { id: 'dropout', name: 'Dropout' },
  { id: 'weight_decay', name: 'Weight Decay' },
  { id: 'early_stopping', name: 'Early Stop' },
];

const KEYS = Object.keys(DATASETS) as DatasetName[];

interface MapEntry {
  name: string;
  classes: number;
  data: DataPoint[];
  predictions?: number[][];
  confidence?: number[][];
  trainAcc: number;
  valAcc: number;
  done: boolean;
}

export default function AtlasPage() {
  const [technique, setTechnique] = React.useState<RegType>('l2');
  const [lambda, setLambda] = React.useState(0.02);
  const [dropoutRate, setDropoutRate] = React.useState(0.3);
  const [noise, setNoise] = React.useState(0.15);

  const usesLambda =
    technique === 'l1' || technique === 'l2' || technique === 'elasticnet' || technique === 'weight_decay';

  const [maps, setMaps] = React.useState<Record<string, MapEntry>>({});
  const workerRef = React.useRef<Worker | null>(null);
  const tokenRef = React.useRef(0);

  // One worker for the page's lifetime.
  React.useEffect(() => {
    const w = new TrainerWorker();
    workerRef.current = w;
    return () => { w.terminate(); workerRef.current = null; };
  }, []);

  // Dispatch a training job per dataset; results stream back and fill the grid.
  React.useEffect(() => {
    const w = workerRef.current;
    if (!w) return;
    const token = ++tokenRef.current;

    const init: Record<string, MapEntry> = {};
    const jobs: { id: DatasetName; train: DataPoint[]; val: DataPoint[]; config: TrainingConfig }[] = [];
    for (const key of KEYS) {
      const all = DATASETS[key].generate(200, noise, 42);
      const s = Math.max(1, Math.floor(all.length * 0.7));
      init[key] = { name: DATASETS[key].name, classes: DATASETS[key].classes, data: all, trainAcc: 0, valAcc: 0, done: false };
      jobs.push({
        id: key,
        train: all.slice(0, s),
        val: all.slice(s),
        config: {
          learningRate: 0.1,
          lambda: usesLambda ? lambda : 0,
          dropoutRate: technique === 'dropout' ? dropoutRate : 0,
          l1Ratio: 0.5,
          epochs: 100,
          hiddenLayers: [16, 16],
          regType: technique,
          numClasses: DATASETS[key].classes,
          earlyStopping: technique === 'early_stopping' ? { patience: 15 } : undefined,
        },
      });
    }
    setMaps(init); // show points immediately; boundaries arrive as the worker finishes each

    const handler = (e: MessageEvent<TrainResult>) => {
      if (tokenRef.current !== token) return; // a newer run superseded this one
      const { id, cls, conf, trainAcc, valAcc } = e.data;
      setMaps(m => ({ ...m, [id]: { ...m[id], predictions: cls, confidence: conf, trainAcc, valAcc, done: true } }));
    };
    w.addEventListener('message', handler);

    for (const j of jobs) {
      w.postMessage({ id: j.id, train: j.train, val: j.val, config: j.config, seed: 42, bounds: [-1.8, 1.8, -1.8, 1.8], resolution: 50 });
    }
    return () => w.removeEventListener('message', handler);
  }, [technique, lambda, dropoutRate, noise, usesLambda]);

  const pending = KEYS.some(k => !maps[k]?.done);

  return (
    <div className="pt-16 min-h-screen px-4 pb-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-6">
          <div className="caption mb-2">Cross-Section</div>
          <h1 className="text-3xl font-bold text-ink mb-2">Dataset Atlas</h1>
          <p className="text-dark-200 text-sm">See how one regularizer behaves across every dataset at once</p>
          <div className="flex justify-center mt-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-sm border border-line bg-card text-[11px] font-mono uppercase tracking-wide text-ink-soft">
              <span className={`w-1.5 h-1.5 rounded-full ${pending ? 'bg-contour-green status-dot' : 'bg-ink-soft/50'}`} />
              {pending ? 'Mapping…' : `Mapped · ${KEYS.length} datasets`}
            </span>
          </div>
        </div>

        <div className="glass-card rounded-md p-4 mb-6">
          <div className="flex flex-wrap items-end gap-6 justify-between">
            <div>
              <div className="caption mb-2">Technique</div>
              <div className="flex flex-wrap gap-1">
                {TECHNIQUES.map(t => (
                  <button
                    key={t.id}
                    onClick={() => setTechnique(t.id)}
                    aria-pressed={technique === t.id}
                    className={`px-3 py-1.5 rounded-sm text-xs font-medium transition-all ${
                      technique === t.id
                        ? 'bg-ink text-paper'
                        : 'text-ink-soft hover:text-ink hover:bg-line/60 border border-line'
                    }`}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            </div>
            <div className="w-56 space-y-2">
              {usesLambda && (
                <Slider label="λ (strength)" value={lambda} min={0.001} max={0.1} step={0.001} onChange={setLambda} format={v => v.toFixed(3)} />
              )}
              {technique === 'dropout' && (
                <Slider label="Dropout Rate" value={dropoutRate} min={0.1} max={0.7} step={0.05} onChange={setDropoutRate} format={v => `${(v * 100).toFixed(0)}%`} />
              )}
              <Slider label="Noise" value={noise} min={0.02} max={0.4} step={0.01} onChange={setNoise} format={v => v.toFixed(2)} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {KEYS.map(key => {
            const m = maps[key];
            if (!m) return null;
            const gap = m.trainAcc - m.valAcc;
            return (
              <div key={key} className="glass-card rounded-md p-3">
                <DecisionBoundaryCanvas
                  data={m.data}
                  predictions={m.predictions}
                  confidence={m.confidence}
                  width={300}
                  height={220}
                  xRange={[-1.8, 1.8]}
                  yRange={[-1.8, 1.8]}
                  title={m.name}
                  numClasses={m.classes}
                />
                <div className="grid grid-cols-3 gap-2 mt-3">
                  {m.done ? (
                    <>
                      <Stat label="Train" value={`${(m.trainAcc * 100).toFixed(0)}%`} />
                      <Stat label="Val" value={`${(m.valAcc * 100).toFixed(0)}%`} />
                      <Stat label="Gap" value={`${(gap * 100).toFixed(0)}%`} warn={Math.abs(gap) > 0.1} />
                    </>
                  ) : (
                    <div className="col-span-3 text-center caption py-1.5">mapping…</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <div className="bg-card border border-line rounded-sm p-2 text-center">
      <div className="caption">{label}</div>
      <div className="font-mono text-sm font-bold" style={{ color: warn ? '#c46a4a' : '#23201c' }}>{value}</div>
    </div>
  );
}
