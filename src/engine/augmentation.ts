// Data augmentation techniques for visualization
import type { DataPoint } from './datasets';

export type AugmentationType = 'none' | 'noise' | 'rotation' | 'scaling' | 'mixup' | 'cutout';

export interface AugmentationConfig {
  type: AugmentationType;
  strength: number; // 0-1
}

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return s / 2147483647;
  };
}

export function augmentData(
  data: DataPoint[],
  config: AugmentationConfig,
  seed = Date.now()
): DataPoint[] {
  const rng = seededRandom(seed);
  const { type, strength } = config;

  if (type === 'none') return data;

  const augmented: DataPoint[] = [];

  for (const point of data) {
    // Always include original
    augmented.push({ ...point });

    // Add augmented version
    let newX = point.x;
    let newY = point.y;

    if (type === 'noise') {
      // Add Gaussian-like noise
      const noiseX = (rng() - 0.5) * 2 * strength * 0.3;
      const noiseY = (rng() - 0.5) * 2 * strength * 0.3;
      newX += noiseX;
      newY += noiseY;
    } else if (type === 'rotation') {
      // Random rotation around origin
      const angle = (rng() - 0.5) * 2 * strength * Math.PI * 0.25;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      newX = point.x * cos - point.y * sin;
      newY = point.x * sin + point.y * cos;
    } else if (type === 'scaling') {
      // Random scaling
      const scale = 1 + (rng() - 0.5) * 2 * strength * 0.3;
      newX = point.x * scale;
      newY = point.y * scale;
    } else if (type === 'cutout') {
      // Randomly zero out coordinates
      if (rng() < strength * 0.5) {
        newX = 0;
      }
      if (rng() < strength * 0.5) {
        newY = 0;
      }
    }

    augmented.push({ x: newX, y: newY, label: point.label });
  }

  return augmented;
}

// Mixup: blend two samples
export function mixupData(
  data: DataPoint[],
  alpha: number = 0.2,
  seed = Date.now()
): { points: DataPoint[]; mixedLabels: number[] } {
  const rng = seededRandom(seed);
  const points: DataPoint[] = [];
  const mixedLabels: number[] = [];

  for (let i = 0; i < data.length; i++) {
    const j = Math.floor(rng() * data.length);
    const lambda = alpha > 0 ? betaSample(alpha, alpha, rng) : 1;

    const mixedX = lambda * data[i].x + (1 - lambda) * data[j].x;
    const mixedY = lambda * data[i].y + (1 - lambda) * data[j].y;
    const mixedLabel = lambda * data[i].label + (1 - lambda) * data[j].label;

    points.push({ x: mixedX, y: mixedY, label: mixedLabel > 0.5 ? 1 : 0 });
    mixedLabels.push(mixedLabel);
  }

  return { points, mixedLabels };
}

// Simple beta distribution approximation
function betaSample(a: number, b: number, rng: () => number): number {
  // Using Kumaraswamy distribution as approximation
  const u = rng();
  return Math.pow(1 - Math.pow(1 - u, 1 / b), 1 / a);
}

// Label smoothing
export function smoothLabels(labels: number[], epsilon: number = 0.1): number[] {
  return labels.map(l => l * (1 - epsilon) + (1 - l) * epsilon);
}

// Visualize augmentation effect
export function generateAugmentationDemo(
  originalData: DataPoint[],
  config: AugmentationConfig,
  numVersions: number = 5
): DataPoint[][] {
  const versions: DataPoint[][] = [originalData];
  for (let i = 0; i < numVersions; i++) {
    versions.push(augmentData(originalData, config, i * 1000));
  }
  return versions;
}
