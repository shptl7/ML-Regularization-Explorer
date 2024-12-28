import { describe, it, expect } from 'vitest';
import { DATASETS, generateMoons, type DatasetName } from './datasets';

describe('datasets', () => {
  it('every generator returns the requested number of labelled, finite points', () => {
    for (const name of Object.keys(DATASETS) as DatasetName[]) {
      const pts = DATASETS[name].generate(200, 0.15, 42);
      expect(pts).toHaveLength(200);
      for (const p of pts) {
        expect(p.label === 0 || p.label === 1).toBe(true);
        expect(Number.isFinite(p.x)).toBe(true);
        expect(Number.isFinite(p.y)).toBe(true);
      }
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
