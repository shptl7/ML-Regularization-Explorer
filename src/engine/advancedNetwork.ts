// Advanced neural network with BatchNorm, LayerNorm, more activations
import type { DataPoint } from './datasets';

export type ActivationType = 'relu' | 'leaky_relu' | 'elu' | 'swish' | 'gelu' | 'tanh' | 'sigmoid';
export type NormType = 'none' | 'batch' | 'layer';

export interface AdvancedConfig {
  learningRate: number;
  epochs: number;
  hiddenLayers: number[];
  activation: ActivationType;
  normalization: NormType;
  dropout: number;
  l2Lambda: number;
  labelSmoothing: number;
  gradientClip: number;
}

interface Layer {
  weights: number[][];
  biases: number[];
  // BatchNorm/LayerNorm parameters
  gamma?: number[];
  beta?: number[];
  runningMean?: number[];
  runningVar?: number[];
}

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s / 2147483647) - 0.5;
  };
}

// Activation functions
function activate(x: number, type: ActivationType): number {
  switch (type) {
    case 'relu': return Math.max(0, x);
    case 'leaky_relu': return x > 0 ? x : 0.01 * x;
    case 'elu': return x > 0 ? x : Math.exp(x) - 1;
    case 'swish': return x / (1 + Math.exp(-x));
    case 'gelu': return 0.5 * x * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (x + 0.044715 * x * x * x)));
    case 'tanh': return Math.tanh(x);
    case 'sigmoid': return 1 / (1 + Math.exp(-Math.max(-500, Math.min(500, x))));
    default: return Math.max(0, x);
  }
}

function activateDerivative(x: number, type: ActivationType): number {
  switch (type) {
    case 'relu': return x > 0 ? 1 : 0;
    case 'leaky_relu': return x > 0 ? 1 : 0.01;
    case 'elu': return x > 0 ? 1 : Math.exp(x);
    case 'swish': {
      const sig = 1 / (1 + Math.exp(-x));
      return sig + x * sig * (1 - sig);
    }
    case 'gelu': {
      const c = Math.sqrt(2 / Math.PI);
      const inner = c * (x + 0.044715 * x * x * x);
      const tanhInner = Math.tanh(inner);
      return 0.5 * (1 + tanhInner) + 0.5 * x * (1 - tanhInner * tanhInner) * c * (1 + 3 * 0.044715 * x * x);
    }
    case 'tanh': return 1 - Math.tanh(x) ** 2;
    case 'sigmoid': {
      const s = 1 / (1 + Math.exp(-Math.max(-500, Math.min(500, x))));
      return s * (1 - s);
    }
    default: return x > 0 ? 1 : 0;
  }
}

// Layer normalization
function layerNorm(values: number[], gamma: number[], beta: number[], epsilon = 1e-5): { normalized: number[]; mean: number; variance: number } {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length;
  const normalized = values.map((v, i) => gamma[i] * (v - mean) / Math.sqrt(variance + epsilon) + beta[i]);
  return { normalized, mean, variance };
}

// Batch normalization (simplified for single sample - uses running stats)
function batchNorm(
  value: number,
  idx: number,
  gamma: number[],
  beta: number[],
  runningMean: number[],
  runningVar: number[],
  _training: boolean,
  epsilon = 1e-5
): number {
  const mean = runningMean[idx];
  const variance = runningVar[idx];
  return gamma[idx] * (value - mean) / Math.sqrt(variance + epsilon) + beta[idx];
}

function initLayer(inputSize: number, outputSize: number, rng: () => number, normType: NormType): Layer {
  const scale = Math.sqrt(2 / inputSize);
  const weights: number[][] = [];
  const biases: number[] = [];
  
  for (let o = 0; o < outputSize; o++) {
    weights.push([]);
    for (let i = 0; i < inputSize; i++) {
      weights[o].push(rng() * 2 * scale);
    }
    biases.push(0);
  }

  const layer: Layer = { weights, biases };

  if (normType !== 'none') {
    layer.gamma = new Array(outputSize).fill(1);
    layer.beta = new Array(outputSize).fill(0);
    layer.runningMean = new Array(outputSize).fill(0);
    layer.runningVar = new Array(outputSize).fill(1);
  }

  return layer;
}

export interface AdvancedTrainingResult {
  trainLosses: number[];
  valLosses: number[];
  trainAccs: number[];
  valAccs: number[];
  weights: Layer[];
  gradientNorms: number[];
  activationStats: { layer: number; mean: number; std: number }[];
}

export function trainAdvancedNetwork(
  trainData: DataPoint[],
  valData: DataPoint[],
  config: AdvancedConfig,
  seed = 42
): AdvancedTrainingResult {
  const rng = seededRandom(seed);
  const architecture = [2, ...config.hiddenLayers, 1];
  const layers: Layer[] = [];

  for (let i = 0; i < architecture.length - 1; i++) {
    layers.push(initLayer(architecture[i], architecture[i + 1], rng, config.normalization));
  }

  const trainLosses: number[] = [];
  const valLosses: number[] = [];
  const trainAccs: number[] = [];
  const valAccs: number[] = [];
  const gradientNorms: number[] = [];
  const activationStats: { layer: number; mean: number; std: number }[] = [];

  for (let epoch = 0; epoch < config.epochs; epoch++) {
    let epochLoss = 0;
    let correct = 0;
    let epochGradNorm = 0;
    const epochActivations: number[][] = config.hiddenLayers.map(() => []);

    // Training
    for (const point of trainData) {
      const input = [point.x, point.y];
      let target = point.label;
      
      // Label smoothing
      if (config.labelSmoothing > 0) {
        target = target * (1 - config.labelSmoothing) + (1 - target) * config.labelSmoothing;
      }

      // Forward pass
      const activations: number[][] = [input];
      const preActivations: number[][] = [input];
      const dropoutMasks: boolean[][] = [];
      let current = input;

      for (let l = 0; l < layers.length; l++) {
        const layer = layers[l];
        const isLast = l === layers.length - 1;
        const next: number[] = [];
        const pre: number[] = [];

        for (let o = 0; o < layer.weights.length; o++) {
          let sum = layer.biases[o];
          for (let i = 0; i < current.length; i++) {
            sum += layer.weights[o][i] * current[i];
          }
          pre.push(sum);
          
          let activated: number;
          if (isLast) {
            activated = activate(sum, 'sigmoid');
          } else {
            // Apply normalization before activation
            if (config.normalization === 'batch' && layer.runningMean) {
              sum = batchNorm(sum, o, layer.gamma!, layer.beta!, layer.runningMean, layer.runningVar!, true);
            }
            activated = activate(sum, config.activation);
          }
          next.push(activated);
        }

        // Layer norm is applied to the whole layer output
        if (!isLast && config.normalization === 'layer' && layer.gamma) {
          const { normalized } = layerNorm(next, layer.gamma, layer.beta!);
          for (let i = 0; i < next.length; i++) next[i] = normalized[i];
        }

        // Dropout
        const mask: boolean[] = [];
        if (!isLast && config.dropout > 0) {
          for (let i = 0; i < next.length; i++) {
            const keep = (rng() + 0.5) > config.dropout;
            mask.push(keep);
            if (!keep) next[i] = 0;
            else next[i] /= (1 - config.dropout);
          }
        } else {
          for (let i = 0; i < next.length; i++) mask.push(true);
        }

        dropoutMasks.push(mask);
        preActivations.push(pre);
        activations.push(next);
        current = next;

        // Record activation stats
        if (!isLast) {
          epochActivations[l].push(...next);
        }
      }

      const output = activations[activations.length - 1][0];
      const eps = 1e-7;
      const o = Math.max(eps, Math.min(1 - eps, output));
      epochLoss += -(target * Math.log(o) + (1 - target) * Math.log(1 - o));
      if ((output > 0.5 ? 1 : 0) === point.label) correct++;

      // Backward pass
      const deltas: number[][] = [];
      const outputDelta = output - target;
      deltas[layers.length - 1] = [outputDelta];

      for (let l = layers.length - 2; l >= 0; l--) {
        const nextLayer = layers[l + 1];
        const delta: number[] = [];
        for (let j = 0; j < layers[l].weights.length; j++) {
          let err = 0;
          for (let k = 0; k < nextLayer.weights.length; k++) {
            err += nextLayer.weights[k][j] * deltas[l + 1][k];
          }
          err *= activateDerivative(preActivations[l + 1][j], config.activation);
          if (!dropoutMasks[l][j]) err = 0;
          delta.push(err);
        }
        deltas[l] = delta;
      }

      // Update weights with gradient clipping
      let totalGradNorm = 0;
      const allGrads: number[] = [];

      for (let l = 0; l < layers.length; l++) {
        for (let o = 0; o < layers[l].weights.length; o++) {
          for (let i = 0; i < layers[l].weights[o].length; i++) {
            let grad = deltas[l][o] * activations[l][i];
            grad += config.l2Lambda * layers[l].weights[o][i]; // L2
            allGrads.push(grad);
            totalGradNorm += grad * grad;
          }
        }
      }

      totalGradNorm = Math.sqrt(totalGradNorm);
      epochGradNorm += totalGradNorm;

      // Gradient clipping
      const clipFactor = config.gradientClip > 0 && totalGradNorm > config.gradientClip
        ? config.gradientClip / totalGradNorm
        : 1;

      let gradIdx = 0;
      for (let l = 0; l < layers.length; l++) {
        for (let o = 0; o < layers[l].weights.length; o++) {
          for (let i = 0; i < layers[l].weights[o].length; i++) {
            const clippedGrad = allGrads[gradIdx++] * clipFactor;
            layers[l].weights[o][i] -= config.learningRate * clippedGrad;
          }
          layers[l].biases[o] -= config.learningRate * deltas[l][o];
        }
      }
    }

    // Record epoch stats
    trainLosses.push(epochLoss / trainData.length);
    trainAccs.push(correct / trainData.length);
    gradientNorms.push(epochGradNorm / trainData.length);

    // Activation statistics
    for (let l = 0; l < config.hiddenLayers.length; l++) {
      const acts = epochActivations[l];
      const mean = acts.reduce((a, b) => a + b, 0) / acts.length;
      const std = Math.sqrt(acts.reduce((a, b) => a + (b - mean) ** 2, 0) / acts.length);
      activationStats.push({ layer: l, mean, std });
    }

    // Validation
    let valLoss = 0;
    let valCorrect = 0;
    for (const point of valData) {
      let current = [point.x, point.y];
      for (let l = 0; l < layers.length; l++) {
        const layer = layers[l];
        const isLast = l === layers.length - 1;
        const next: number[] = [];
        for (let o = 0; o < layer.weights.length; o++) {
          let sum = layer.biases[o];
          for (let i = 0; i < current.length; i++) {
            sum += layer.weights[o][i] * current[i];
          }
          next.push(isLast ? activate(sum, 'sigmoid') : activate(sum, config.activation));
        }
        current = next;
      }
      const output = current[0];
      const eps = 1e-7;
      const o = Math.max(eps, Math.min(1 - eps, output));
      valLoss += -(point.label * Math.log(o) + (1 - point.label) * Math.log(1 - o));
      if ((output > 0.5 ? 1 : 0) === point.label) valCorrect++;
    }
    valLosses.push(valLoss / valData.length);
    valAccs.push(valCorrect / valData.length);
  }

  return { trainLosses, valLosses, trainAccs, valAccs, weights: layers, gradientNorms, activationStats };
}

export function predictWithAdvancedNetwork(
  layers: Layer[],
  x: number,
  y: number,
  activation: ActivationType
): number {
  let current = [x, y];
  for (let l = 0; l < layers.length; l++) {
    const layer = layers[l];
    const isLast = l === layers.length - 1;
    const next: number[] = [];
    for (let o = 0; o < layer.weights.length; o++) {
      let sum = layer.biases[o];
      for (let i = 0; i < current.length; i++) {
        sum += layer.weights[o][i] * current[i];
      }
      next.push(isLast ? activate(sum, 'sigmoid') : activate(sum, activation));
    }
    current = next;
  }
  return current[0];
}
