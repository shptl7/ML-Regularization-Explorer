// Simple neural network with regularization — pure JS, no TF needed
import type { DataPoint } from './datasets';

export type RegType = 'none' | 'l1' | 'l2' | 'elasticnet' | 'dropout' | 'early_stopping' | 'weight_decay';

export interface TrainingConfig {
  learningRate: number;
  lambda: number;        // regularization strength
  dropoutRate: number;    // for dropout
  l1Ratio: number;       // for elastic net
  epochs: number;
  hiddenLayers: number[];
  regType: RegType;
  numClasses?: number; // 2 = binary (default, sigmoid+BCE); 3+ = multi-class (softmax+cross-entropy)
  optimizer?: 'sgd' | 'adam' | 'adamw';
  earlyStopping?: { patience: number };
}

interface Layer {
  weights: number[][];
  biases: number[];
}

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s / 2147483647) - 0.5;
  };
}

function relu(x: number): number { return Math.max(0, x); }
function reluDeriv(x: number): number { return x > 0 ? 1 : 0; }
function sigmoid(x: number): number { return 1 / (1 + Math.exp(-Math.max(-500, Math.min(500, x)))); }
function argmax(v: number[]): number { let bi = 0; for (let i = 1; i < v.length; i++) if (v[i] > v[bi]) bi = i; return bi; }
const ADAM_B1 = 0.9;
const ADAM_B2 = 0.999;
const ADAM_EPS = 1e-8;

export interface TrainingResult {
  trainLosses: number[];
  valLosses: number[];
  trainAccs: number[];
  valAccs: number[];
  gradientNorms: number[];
  weights: Layer[];
  epoch: number;
  stoppedEarly: boolean;
  predictions?: number[][];
}

function initLayer(inputSize: number, outputSize: number, rng: () => number): Layer {
  const scale = Math.sqrt(2 / inputSize);  // He initialization
  const weights: number[][] = [];
  const biases: number[] = [];
  for (let o = 0; o < outputSize; o++) {
    weights.push([]);
    for (let i = 0; i < inputSize; i++) {
      weights[o].push(rng() * 2 * scale);
    }
    biases.push(0);
  }
  return { weights, biases };
}

function forward(layers: Layer[], input: number[], dropoutRate: number, training: boolean, rng: () => number, multiClass = false): { activations: number[][]; preActivations: number[][]; dropoutMasks: boolean[][] } {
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
      // last layer: sigmoid (binary) or linear→softmax (multi-class); hidden: ReLU
      next.push(isLast ? (multiClass ? sum : sigmoid(sum)) : relu(sum));
    }

    if (isLast && multiClass) {
      const mx = Math.max(...next);
      let s = 0;
      for (let o = 0; o < next.length; o++) { next[o] = Math.exp(next[o] - mx); s += next[o]; }
      for (let o = 0; o < next.length; o++) next[o] /= s || 1;
    }

    // Apply dropout to hidden layers during training
    const mask: boolean[] = [];
    if (!isLast && training && dropoutRate > 0) {
      for (let i = 0; i < next.length; i++) {
        const keep = (rng() + 0.5) > dropoutRate;
        mask.push(keep);
        if (!keep) {
          next[i] = 0;
        } else {
          next[i] /= (1 - dropoutRate); // inverted dropout
        }
      }
    } else {
      for (let i = 0; i < next.length; i++) mask.push(true);
    }

    dropoutMasks.push(mask);
    preActivations.push(pre);
    activations.push(next);
    current = next;
  }

  return { activations, preActivations, dropoutMasks };
}

function computeLoss(output: number, target: number): number {
  const eps = 1e-7;
  const o = Math.max(eps, Math.min(1 - eps, output));
  return -(target * Math.log(o) + (1 - target) * Math.log(1 - o));
}

function computeRegLoss(layers: Layer[], config: TrainingConfig): number {
  let regLoss = 0;
  const { regType, lambda, l1Ratio } = config;

  if (regType === 'none' || regType === 'dropout' || regType === 'early_stopping') return 0;

  for (const layer of layers) {
    for (const row of layer.weights) {
      for (const w of row) {
        if (regType === 'l1') {
          regLoss += lambda * Math.abs(w);
        } else if (regType === 'l2' || regType === 'weight_decay') {
          regLoss += 0.5 * lambda * w * w;
        } else if (regType === 'elasticnet') {
          regLoss += lambda * (l1Ratio * Math.abs(w) + (1 - l1Ratio) * 0.5 * w * w);
        }
      }
    }
  }
  return regLoss;
}

export function trainNetwork(
  trainData: DataPoint[],
  valData: DataPoint[],
  config: TrainingConfig,
  seed = 42
): TrainingResult {
  const rng = seededRandom(seed);
  const numClasses = Math.max(2, config.numClasses ?? 2);
  const multiClass = numClasses > 2;
  const architecture = [2, ...config.hiddenLayers, multiClass ? numClasses : 1];
  const layers: Layer[] = [];

  for (let i = 0; i < architecture.length - 1; i++) {
    layers.push(initLayer(architecture[i], architecture[i + 1], rng));
  }

  // Optimizer state (only allocated for adaptive optimizers)
  const optimizer = config.optimizer ?? 'sgd';
  const adaptive = optimizer === 'adam' || optimizer === 'adamw';
  const mW = adaptive ? layers.map(L => L.weights.map(r => r.map(() => 0))) : [];
  const vW = adaptive ? layers.map(L => L.weights.map(r => r.map(() => 0))) : [];
  const mB = adaptive ? layers.map(L => L.biases.map(() => 0)) : [];
  const vB = adaptive ? layers.map(L => L.biases.map(() => 0)) : [];
  let adamT = 0;

  const trainLosses: number[] = [];
  const valLosses: number[] = [];
  const trainAccs: number[] = [];
  const valAccs: number[] = [];
  const gradientNorms: number[] = [];
  let stoppedEarly = false;
  let bestValLoss = Infinity;
  let patienceCounter = 0;
  const patience = config.earlyStopping?.patience ?? 20;
  let actualEpochs = config.epochs;

  for (let epoch = 0; epoch < config.epochs; epoch++) {
    // Shuffle training data
    const indices = trainData.map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor((rng() + 0.5) * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }

    let epochLoss = 0;
    let correct = 0;
    let gradSumSq = 0; // accumulates squared gradient components for gradient-flow tracking

    // Training
    for (const idx of indices) {
      const point = trainData[idx];
      const input = [point.x, point.y];
      const target = point.label;
      const dropRate = (config.regType === 'dropout') ? config.dropoutRate : 0;
      const { activations, preActivations, dropoutMasks } = forward(layers, input, dropRate, true, rng, multiClass);

      const outVec = activations[activations.length - 1];
      if (multiClass) {
        epochLoss += -Math.log(Math.max(1e-7, outVec[target]));
        if (argmax(outVec) === target) correct++;
      } else {
        epochLoss += computeLoss(outVec[0], target);
        if ((outVec[0] > 0.5 ? 1 : 0) === target) correct++;
      }

      // Backpropagation — softmax+cross-entropy and sigmoid+BCE share the (output − onehot) delta form
      const deltas: number[][] = [];
      deltas[layers.length - 1] = multiClass
        ? outVec.map((o, k) => o - (k === target ? 1 : 0))
        : [outVec[0] - target];

      for (let l = layers.length - 2; l >= 0; l--) {
        const nextLayer = layers[l + 1];
        const delta: number[] = [];
        for (let j = 0; j < layers[l].weights.length; j++) {
          let err = 0;
          for (let k = 0; k < nextLayer.weights.length; k++) {
            err += nextLayer.weights[k][j] * deltas[l + 1][k];
          }
          err *= reluDeriv(preActivations[l + 1][j]);
          if (!dropoutMasks[l][j]) err = 0; // zero out dropped neurons
          delta.push(err);
        }
        deltas[l] = delta;
      }

      // Update weights (SGD, Adam, or AdamW)
      const lr = config.learningRate;
      if (adaptive) adamT += 1;
      const bc1 = adaptive ? 1 - Math.pow(ADAM_B1, adamT) : 1;
      const bc2 = adaptive ? 1 - Math.pow(ADAM_B2, adamT) : 1;
      // AdamW decouples L2/weight-decay from the gradient (the L2-with-Adam fix)
      const decoupledDecay =
        config.regType === 'weight_decay' || (config.regType === 'l2' && optimizer === 'adamw');

      for (let l = 0; l < layers.length; l++) {
        const wl = layers[l].weights;
        for (let o = 0; o < wl.length; o++) {
          const wRow = wl[o];
          for (let i = 0; i < wRow.length; i++) {
            const w = wRow[i];
            let grad = deltas[l][o] * activations[l][i];
            gradSumSq += grad * grad; // raw (data-loss) gradient magnitude

            // regularization gradient (coupled); L2 is decoupled under AdamW instead
            if (config.regType === 'l1') {
              grad += config.lambda * Math.sign(w);
            } else if (config.regType === 'l2' && optimizer !== 'adamw') {
              grad += config.lambda * w;
            } else if (config.regType === 'elasticnet') {
              grad += config.lambda * (config.l1Ratio * Math.sign(w) + (1 - config.l1Ratio) * w);
            }

            if (adaptive) {
              const m = ADAM_B1 * mW[l][o][i] + (1 - ADAM_B1) * grad;
              const v = ADAM_B2 * vW[l][o][i] + (1 - ADAM_B2) * grad * grad;
              mW[l][o][i] = m;
              vW[l][o][i] = v;
              wRow[i] = w - lr * (m / bc1) / (Math.sqrt(v / bc2) + ADAM_EPS);
            } else {
              wRow[i] = w - lr * grad;
            }

            if (decoupledDecay) wRow[i] *= (1 - lr * config.lambda);
          }

          const gB = deltas[l][o];
          if (adaptive) {
            const m = ADAM_B1 * mB[l][o] + (1 - ADAM_B1) * gB;
            const v = ADAM_B2 * vB[l][o] + (1 - ADAM_B2) * gB * gB;
            mB[l][o] = m;
            vB[l][o] = v;
            layers[l].biases[o] -= lr * (m / bc1) / (Math.sqrt(v / bc2) + ADAM_EPS);
          } else {
            layers[l].biases[o] -= lr * gB;
          }
        }
      }
    }

    const n = trainData.length || 1; // divide-safe for empty/partial (e.g. mid-draw custom) sets
    const avgTrainLoss = epochLoss / n + computeRegLoss(layers, config);
    const trainAcc = correct / n;
    trainLosses.push(avgTrainLoss);
    trainAccs.push(trainAcc);
    // Average per-sample gradient L2 norm — a proxy for gradient flow / training health
    gradientNorms.push(Math.sqrt(gradSumSq / n));

    // Validation
    let valLoss = 0;
    let valCorrect = 0;
    for (const point of valData) {
      const { activations } = forward(layers, [point.x, point.y], 0, false, rng, multiClass);
      const outVec = activations[activations.length - 1];
      if (multiClass) {
        valLoss += -Math.log(Math.max(1e-7, outVec[point.label]));
        if (argmax(outVec) === point.label) valCorrect++;
      } else {
        valLoss += computeLoss(outVec[0], point.label);
        if ((outVec[0] > 0.5 ? 1 : 0) === point.label) valCorrect++;
      }
    }
    const avgValLoss = valLoss / (valData.length || 1);
    const valAcc = valCorrect / (valData.length || 1);
    valLosses.push(avgValLoss);
    valAccs.push(valAcc);

    // Early stopping check
    if (config.regType === 'early_stopping') {
      if (avgValLoss < bestValLoss - 1e-4) {
        bestValLoss = avgValLoss;
        patienceCounter = 0;
      } else {
        patienceCounter++;
        if (patienceCounter >= patience) {
          stoppedEarly = true;
          actualEpochs = epoch + 1;
          break;
        }
      }
    }
  }

  return {
    trainLosses,
    valLosses,
    trainAccs,
    valAccs,
    gradientNorms,
    weights: layers,
    epoch: actualEpochs,
    stoppedEarly,
  };
}

export function predictGrid(
  layers: Layer[],
  xRange: [number, number],
  yRange: [number, number],
  resolution: number
): number[][] {
  const rng = seededRandom(0);
  const grid: number[][] = [];
  const xStep = (xRange[1] - xRange[0]) / resolution;
  const yStep = (yRange[1] - yRange[0]) / resolution;
  // Binary nets have one output → return P(class 1); multi-class → return the argmax class index.
  const multiClass = layers[layers.length - 1].weights.length > 1;

  for (let yi = 0; yi < resolution; yi++) {
    const row: number[] = [];
    for (let xi = 0; xi < resolution; xi++) {
      const x = xRange[0] + xi * xStep;
      const y = yRange[0] + yi * yStep;
      const { activations } = forward(layers, [x, y], 0, false, rng, multiClass);
      const outVec = activations[activations.length - 1];
      row.push(multiClass ? argmax(outVec) : outVec[0]);
    }
    grid.push(row);
  }
  return grid;
}

// Predicted class per point (binary: threshold at 0.5; multi-class: argmax of softmax).
export function classify(layers: Layer[], points: { x: number; y: number }[]): number[] {
  const rng = seededRandom(0);
  const multiClass = layers[layers.length - 1].weights.length > 1;
  return points.map(p => {
    const { activations } = forward(layers, [p.x, p.y], 0, false, rng, multiClass);
    const out = activations[activations.length - 1];
    return multiClass ? argmax(out) : (out[0] > 0.5 ? 1 : 0);
  });
}

// Like predictGrid but also returns a per-cell certainty in [0,1] (0 = right on the boundary).
export function predictGridWithConfidence(
  layers: Layer[],
  xRange: [number, number],
  yRange: [number, number],
  resolution: number
): { cls: number[][]; conf: number[][] } {
  const rng = seededRandom(0);
  const multiClass = layers[layers.length - 1].weights.length > 1;
  const nClasses = layers[layers.length - 1].weights.length;
  const cls: number[][] = [];
  const conf: number[][] = [];
  const xStep = (xRange[1] - xRange[0]) / resolution;
  const yStep = (yRange[1] - yRange[0]) / resolution;

  for (let yi = 0; yi < resolution; yi++) {
    const rc: number[] = [];
    const rf: number[] = [];
    for (let xi = 0; xi < resolution; xi++) {
      const x = xRange[0] + xi * xStep;
      const y = yRange[0] + yi * yStep;
      const { activations } = forward(layers, [x, y], 0, false, rng, multiClass);
      const out = activations[activations.length - 1];
      if (multiClass) {
        const c = argmax(out);
        rc.push(c);
        rf.push(Math.max(0, Math.min(1, (out[c] * nClasses - 1) / (nClasses - 1))));
      } else {
        const p = out[0];
        rc.push(p > 0.5 ? 1 : 0);
        rf.push(Math.abs(p - 0.5) * 2);
      }
    }
    cls.push(rc);
    conf.push(rf);
  }
  return { cls, conf };
}

export function getAllWeights(layers: Layer[]): number[] {
  const weights: number[] = [];
  for (const layer of layers) {
    for (const row of layer.weights) {
      for (const w of row) {
        weights.push(w);
      }
    }
  }
  return weights;
}
