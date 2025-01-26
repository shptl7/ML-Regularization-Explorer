// Off-main-thread trainer. Trains one model and projects its decision boundary,
// so views like the Atlas (many models at once) never block the UI.
import { trainNetwork, predictGridWithConfidence, type TrainingConfig, type TrainingResult } from './network';
import type { DataPoint } from './datasets';

export interface TrainJob {
  id: string;
  train: DataPoint[];
  val: DataPoint[];
  config: TrainingConfig;
  seed: number;
  bounds: [number, number, number, number]; // x0, x1, y0, y1
  resolution: number;
  checkpoints?: number[]; // if given, train to each and post progress (used for live training)
}

export interface TrainResult {
  id: string;
  ep: number; // epochs this result was trained to
  final: boolean;
  result: TrainingResult;
  cls: number[][];
  conf: number[][];
  trainAcc: number;
  valAcc: number;
}

// `self` is the worker global; typed loosely to avoid needing the WebWorker lib.
const ctx = self as unknown as {
  onmessage: ((e: MessageEvent<TrainJob>) => void) | null;
  postMessage: (m: TrainResult) => void;
};

ctx.onmessage = (e: MessageEvent<TrainJob>) => {
  const { id, train, val, config, seed, bounds, resolution, checkpoints } = e.data;
  const eps = checkpoints && checkpoints.length ? checkpoints : [config.epochs];
  for (let k = 0; k < eps.length; k++) {
    const ep = eps[k];
    const result = trainNetwork(train, val, { ...config, epochs: ep }, seed);
    const { cls, conf } = predictGridWithConfidence(
      result.weights,
      [bounds[0], bounds[1]],
      [bounds[2], bounds[3]],
      resolution
    );
    ctx.postMessage({
      id,
      ep,
      final: k === eps.length - 1,
      result,
      cls,
      conf,
      trainAcc: result.trainAccs[result.trainAccs.length - 1] ?? 0,
      valAcc: result.valAccs[result.valAccs.length - 1] ?? 0,
    });
  }
};
