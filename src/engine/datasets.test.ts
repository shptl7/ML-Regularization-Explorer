import { describe, it, expect } from 'vitest';
import { DATASETS, generateMoons, type DatasetName } from './datasets';

describe('datasets', () => {
  it('every generator returns labelled, finite points within its class count', () => {
    for (const name of Object.keys(DATASETS) as DatasetName[]) {
      const { classes, generate } = DATASETS[name];
      const pts = generate(200, 0.15, 42);
      expect(pts.length).toBeGreaterThan(150);
      for (const p of pts) {
        expect(Number.isInteger(p.label)).toBe(true);
        expect(p.label).toBeGreaterThanOrEqual(0);
        expect(p.label).toBeLessThan(classes);
        expect(Number.isFinite(p.x)).toBe(true);
        expect(Number.isFinite(p.y)).toBe(true);
      }
    }
  });

  it('multi-class datasets produce 3 distinct classes', () => {
    for (const name of ['blobs3', 'spiral3'] as DatasetName[]) {
      const labels = new Set(DATASETS[name].generate(240, 0.12, 42).map(p => p.label));
      expect(labels.size).toBe(3);
    }
  });

  it('is deterministic for a fixed seed', () => {
    expect(generateMoons(100, 0.15, 7)).toEqual(generateMoons(100, 0.15, 7));
  });

  it('produces both classes', () => {
    const zeros = generateMoons(100, 0.15, 42).filter(p => p.label === 0).length;
    expect(zeros).toBeGreaterThan(0);
    expect(zeros).toBeLessThan(100);
  });
});
