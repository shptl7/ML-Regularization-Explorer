import { describe, it, expect } from 'vitest';
import { trainNetwork, predictGrid, getAllWeights, type TrainingConfig } from './network';
import { generateMoons, generateBlobs3 } from './datasets';
import type { DataPoint } from './datasets';

const last = <T>(a: T[]): T => a[a.length - 1];
const sparsity = (w: number[]): number => w.filter(x => Math.abs(x) < 0.01).length / w.length;

function splitData(pts: DataPoint[]) {
  const s = Math.floor(pts.length * 0.7);
  return { train: pts.slice(0, s), val: pts.slice(s) };
}

function config(over: Partial<TrainingConfig>): TrainingConfig {
  return {
    learningRate: 0.1,
    lambda: 0,
    dropoutRate: 0,
    l1Ratio: 0.5,
    epochs: 100,
    hiddenLayers: [16, 16],
    regType: 'none',
    ...over,
  };
}

describe('trainNetwork', () => {
  const { train, val } = splitData(generateMoons(200, 0.15, 42));

  it('reduces training loss and reaches high accuracy on a separable set', () => {
    const r = trainNetwork(train, val, config({ epochs: 150 }), 42);
    expect(last(r.trainLosses)).toBeLessThan(r.trainLosses[0]);
    expect(last(r.trainAccs)).toBeGreaterThan(0.85);
  });

  it('records exactly one loss/accuracy/gradient sample per epoch', () => {
    const r = trainNetwork(train, val, config({ epochs: 40 }), 42);
    expect(r.trainLosses).toHaveLength(40);
    expect(r.valLosses).toHaveLength(40);
    expect(r.trainAccs).toHaveLength(40);
    expect(r.gradientNorms).toHaveLength(40);
    expect(r.gradientNorms.every(g => g >= 0 && Number.isFinite(g))).toBe(true);
  });

  it('L1 produces sparser weights than L2 at the same strength', () => {
    const l1 = trainNetwork(train, val, config({ regType: 'l1', lambda: 0.05, epochs: 150 }), 42);
    const l2 = trainNetwork(train, val, config({ regType: 'l2', lambda: 0.05, epochs: 150 }), 42);
    expect(sparsity(getAllWeights(l1.weights))).toBeGreaterThan(sparsity(getAllWeights(l2.weights)));
  });

  it('early stopping halts before the epoch cap when validation plateaus', () => {
    const r = trainNetwork(train, val, config({ regType: 'early_stopping', epochs: 500, earlyStopping: { patience: 10 } }), 42);
    expect(r.stoppedEarly).toBe(true);
    expect(r.epoch).toBeLessThan(500);
    expect(r.trainLosses).toHaveLength(r.epoch);
  });

  it('Adam and AdamW optimizers also reduce loss and reach high accuracy', () => {
    for (const optimizer of ['adam', 'adamw'] as const) {
      const r = trainNetwork(train, val, config({ optimizer, learningRate: 0.02, epochs: 120 }), 42);
      expect(last(r.trainLosses)).toBeLessThan(r.trainLosses[0]);
      expect(last(r.trainAccs)).toBeGreaterThan(0.85);
    }
  });

  it('SGD remains the default (unchanged) when no optimizer is given', () => {
    const a = trainNetwork(train, val, config({ epochs: 30 }), 5);
    const b = trainNetwork(train, val, config({ optimizer: 'sgd', epochs: 30 }), 5);
    expect(getAllWeights(a.weights)).toEqual(getAllWeights(b.weights));
  });

  it('is deterministic for a fixed seed', () => {
    const a = trainNetwork(train, val, config({ epochs: 30 }), 7);
    const b = trainNetwork(train, val, config({ epochs: 30 }), 7);
    expect(getAllWeights(a.weights)).toEqual(getAllWeights(b.weights));
  });

  it('predictGrid returns a resolution×resolution grid of probabilities in [0,1]', () => {
    const r = trainNetwork(train, val, config({ epochs: 30 }), 42);
    const grid = predictGrid(r.weights, [-1.8, 1.8], [-1.8, 1.8], 20);
    expect(grid).toHaveLength(20);
    expect(grid[0]).toHaveLength(20);
    for (const row of grid) for (const v of row) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
  });
});

describe('trainNetwork (multi-class)', () => {
  const { train, val } = splitData(generateBlobs3(240, 0.12, 42));

  it('learns 3 separable clusters with softmax + cross-entropy', () => {
    const r = trainNetwork(train, val, config({ numClasses: 3, epochs: 150 }), 42);
    expect(last(r.trainLosses)).toBeLessThan(r.trainLosses[0]);
    expect(last(r.trainAccs)).toBeGreaterThan(0.9);
  });

  it('predictGrid returns integer class indices in {0,1,2} for a 3-class model', () => {
    const r = trainNetwork(train, val, config({ numClasses: 3, epochs: 80 }), 42);
    const grid = predictGrid(r.weights, [-1.8, 1.8], [-1.8, 1.8], 16);
    const seen = new Set<number>();
    for (const row of grid) for (const v of row) {
      expect(Number.isInteger(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(2);
      seen.add(v);
    }
    expect(seen.size).toBeGreaterThanOrEqual(2); // the map shows more than one class region
  });

  it('binary training is unchanged (still single-output probabilities)', () => {
    const bin = splitData(generateMoons(200, 0.15, 42));
    const grid = predictGrid(trainNetwork(bin.train, bin.val, config({ epochs: 30 }), 42).weights, [-1.8, 1.8], [-1.8, 1.8], 12);
    for (const row of grid) for (const v of row) expect(v).toBeGreaterThanOrEqual(0), expect(v).toBeLessThanOrEqual(1);
  });
});
