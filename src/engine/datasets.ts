// Synthetic 2D dataset generators
export type DataPoint = { x: number; y: number; label: 0 | 1 };

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return s / 2147483647;
  };
}

export function generateCircles(n: number, noise = 0.1, seed = 42): DataPoint[] {
  const rng = seededRandom(seed);
  const points: DataPoint[] = [];
  const half = Math.floor(n / 2);
  for (let i = 0; i < half; i++) {
    const angle = rng() * Math.PI * 2;
    const r = 0.3 + rng() * noise;
    points.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r, label: 0 });
  }
  for (let i = 0; i < n - half; i++) {
    const angle = rng() * Math.PI * 2;
    const r = 0.7 + rng() * noise;
    points.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r, label: 1 });
  }
  return points;
}

export function generateMoons(n: number, noise = 0.1, seed = 42): DataPoint[] {
  const rng = seededRandom(seed);
  const points: DataPoint[] = [];
  const half = Math.floor(n / 2);
  for (let i = 0; i < half; i++) {
    const angle = (i / half) * Math.PI;
    points.push({
      x: Math.cos(angle) + (rng() - 0.5) * noise * 2,
      y: Math.sin(angle) + (rng() - 0.5) * noise * 2,
      label: 0,
    });
  }
  for (let i = 0; i < n - half; i++) {
    const angle = (i / (n - half)) * Math.PI;
    points.push({
      x: 1 - Math.cos(angle) + (rng() - 0.5) * noise * 2,
      y: 0.5 - Math.sin(angle) + (rng() - 0.5) * noise * 2,
      label: 1,
    });
  }
  return points;
}

export function generateSpiral(n: number, noise = 0.1, seed = 42): DataPoint[] {
  const rng = seededRandom(seed);
  const points: DataPoint[] = [];
  const half = Math.floor(n / 2);
  for (let i = 0; i < half; i++) {
    const t = (i / half) * 2 * Math.PI + Math.PI / 4;
    const r = t / (2 * Math.PI);
    points.push({
      x: r * Math.cos(t) + (rng() - 0.5) * noise,
      y: r * Math.sin(t) + (rng() - 0.5) * noise,
      label: 0,
    });
  }
  for (let i = 0; i < n - half; i++) {
    const t = (i / (n - half)) * 2 * Math.PI + Math.PI / 4;
    const r = t / (2 * Math.PI);
    points.push({
      x: -r * Math.cos(t) + (rng() - 0.5) * noise,
      y: -r * Math.sin(t) + (rng() - 0.5) * noise,
      label: 1,
    });
  }
  return points;
}

export function generateBlobs(n: number, noise = 0.15, seed = 42): DataPoint[] {
  const rng = seededRandom(seed);
  const points: DataPoint[] = [];
  const centers0 = [{ x: -0.5, y: -0.5 }, { x: 0.5, y: 0.5 }];
  const centers1 = [{ x: 0.5, y: -0.5 }, { x: -0.5, y: 0.5 }];
  const half = Math.floor(n / 2);
  for (let i = 0; i < half; i++) {
    const c = centers0[i % 2];
    points.push({
      x: c.x + (rng() - 0.5) * noise * 4,
      y: c.y + (rng() - 0.5) * noise * 4,
      label: 0,
    });
  }
  for (let i = 0; i < n - half; i++) {
    const c = centers1[i % 2];
    points.push({
      x: c.x + (rng() - 0.5) * noise * 4,
      y: c.y + (rng() - 0.5) * noise * 4,
      label: 1,
    });
  }
  return points;
}

export function generateXOR(n: number, noise = 0.15, seed = 42): DataPoint[] {
  const rng = seededRandom(seed);
  const points: DataPoint[] = [];
  for (let i = 0; i < n; i++) {
    const x = (rng() - 0.5) * 2;
    const y = (rng() - 0.5) * 2;
    const label: 0 | 1 = (x * y > 0) ? 1 : 0;
    points.push({
      x: x + (rng() - 0.5) * noise,
      y: y + (rng() - 0.5) * noise,
      label,
    });
  }
  return points;
}

export type DatasetName = 'circles' | 'moons' | 'spiral' | 'blobs' | 'xor';

export const DATASETS: Record<DatasetName, { name: string; generate: (n: number, noise: number, seed?: number) => DataPoint[]; icon: string }> = {
  circles: { name: 'Circles', generate: generateCircles, icon: '◎' },
  moons: { name: 'Moons', generate: generateMoons, icon: '☽' },
  spiral: { name: 'Spiral', generate: generateSpiral, icon: '🌀' },
  blobs: { name: 'Blobs', generate: generateBlobs, icon: '⬡' },
  xor: { name: 'XOR', generate: generateXOR, icon: '⊕' },
};
