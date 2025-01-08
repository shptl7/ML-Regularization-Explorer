import React from 'react';
import DecisionBoundaryCanvas from '../components/DecisionBoundaryCanvas';
import Slider from '../components/Slider';
import { DATASETS, type DatasetName } from '../engine/datasets';
import { trainNetwork, predictGridWithConfidence, type RegType } from '../engine/network';

const TECHNIQUES: { id: RegType; name: string }[] = [
  { id: 'none', name: 'No Reg' },
  { id: 'l1', name: 'L1' },
  { id: 'l2', name: 'L2' },
  { id: 'elasticnet', name: 'Elastic Net' },
  { id: 'dropout', name: 'Dropout' },
  { id: 'weight_decay', name: 'Weight Decay' },
  { id: 'early_stopping', name: 'Early Stop' },
];

export default function AtlasPage() {
  const [technique, setTechnique] = React.useState<RegType>('l2');
  const [lambda, setLambda] = React.useState(0.02);
  const [dropoutRate, setDropoutRate] = React.useState(0.3);
  const [noise, setNoise] = React.useState(0.15);

  const usesLambda =
    technique === 'l1' || technique === 'l2' || technique === 'elasticnet' || technique === 'weight_decay';

  // Train the chosen technique on every dataset and project each boundary
  const maps = React.useMemo(() => {
    return (Object.keys(DATASETS) as DatasetName[]).map((key) => {
      const all = DATASETS[key].generate(200, noise, 42);
      const s = Math.max(1, Math.floor(all.length * 0.7));
      const train = all.slice(0, s);
      const val = all.slice(s);
      const config = {
        learningRate: 0.1,
        lambda: usesLambda ? lambda : 0,
        dropoutRate: technique === 'dropout' ? dropoutRate : 0,
        l1Ratio: 0.5,
        epochs: 100,
        hiddenLayers: [16, 16],
        regType: technique,
        numClasses: DATASETS[key].classes,
        earlyStopping: technique === 'early_stopping' ? { patience: 15 } : undefined,
      };
      const result = trainNetwork(train, val, config, 42);
      const { cls, conf } = predictGridWithConfidence(result.weights, [-1.8, 1.8], [-1.8, 1.8], 50);
      const trainAcc = result.trainAccs[result.trainAccs.length - 1];
      const valAcc = result.valAccs[result.valAccs.length - 1];
      return { key, name: DATASETS[key].name, data: all, predictions: cls, confidence: conf, trainAcc, valAcc, classes: DATASETS[key].classes };
    });
  }, [technique, lambda, dropoutRate, noise, usesLambda]);

  return (
    <div className="pt-16 min-h-screen px-4 pb-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-6">
          <div className="caption mb-2">Cross-Section</div>
          <h1 className="text-3xl font-bold text-ink mb-2">Dataset Atlas</h1>
          <p className="text-dark-200 text-sm">See how one regularizer behaves across every dataset at once</p>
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
          {maps.map(m => {
            const gap = m.trainAcc - m.valAcc;
            return (
              <div key={m.key} className="glass-card rounded-md p-3">
                <DecisionBoundaryCanvas
                  data={m.data}
                  predictions={m.predictions}
                  width={300}
                  height={220}
                  xRange={[-1.8, 1.8]}
                  yRange={[-1.8, 1.8]}
                  title={m.name}
                  numClasses={m.classes}
                  confidence={m.confidence}
                />
                <div className="grid grid-cols-3 gap-2 mt-3">
                  <Stat label="Train" value={`${(m.trainAcc * 100).toFixed(0)}%`} />
                  <Stat label="Val" value={`${(m.valAcc * 100).toFixed(0)}%`} />
                  <Stat label="Gap" value={`${(gap * 100).toFixed(0)}%`} warn={Math.abs(gap) > 0.1} />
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
