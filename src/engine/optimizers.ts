// Advanced optimizers with visualization support

export type OptimizerType = 'sgd' | 'momentum' | 'rmsprop' | 'adam' | 'adamw';

export interface OptimizerState {
  v: number[][]; // velocity (momentum)
  s: number[][]; // squared gradients (RMSprop/Adam)
  t: number;     // timestep
}

export interface OptimizerConfig {
  type: OptimizerType;
  learningRate: number;
  momentum?: number;      // for SGD+momentum
  beta1?: number;         // for Adam
  beta2?: number;         // for Adam
  epsilon?: number;       // for Adam/RMSprop
  weightDecay?: number;   // for AdamW
}

export function createOptimizerState(numParams: number): OptimizerState {
  return {
    v: Array(numParams).fill(null).map(() => [0]),
    s: Array(numParams).fill(null).map(() => [0]),
    t: 0,
  };
}

export function optimizerStep(
  weights: number[],
  gradients: number[],
  state: OptimizerState,
  config: OptimizerConfig
): { newWeights: number[]; newState: OptimizerState } {
  const { type, learningRate } = config;
  const momentum = config.momentum ?? 0.9;
  const beta1 = config.beta1 ?? 0.9;
  const beta2 = config.beta2 ?? 0.999;
  const epsilon = config.epsilon ?? 1e-8;
  const weightDecay = config.weightDecay ?? 0;

  const newWeights = [...weights];
  const newState: OptimizerState = {
    v: state.v.map(v => [...v]),
    s: state.s.map(s => [...s]),
    t: state.t + 1,
  };

  for (let i = 0; i < weights.length; i++) {
    let g = gradients[i];

    if (type === 'sgd') {
      newWeights[i] -= learningRate * g;
    } else if (type === 'momentum') {
      newState.v[i][0] = momentum * state.v[i][0] + g;
      newWeights[i] -= learningRate * newState.v[i][0];
    } else if (type === 'rmsprop') {
      newState.s[i][0] = beta2 * state.s[i][0] + (1 - beta2) * g * g;
      newWeights[i] -= learningRate * g / (Math.sqrt(newState.s[i][0]) + epsilon);
    } else if (type === 'adam') {
      newState.v[i][0] = beta1 * state.v[i][0] + (1 - beta1) * g;
      newState.s[i][0] = beta2 * state.s[i][0] + (1 - beta2) * g * g;
      const vHat = newState.v[i][0] / (1 - Math.pow(beta1, newState.t));
      const sHat = newState.s[i][0] / (1 - Math.pow(beta2, newState.t));
      newWeights[i] -= learningRate * vHat / (Math.sqrt(sHat) + epsilon);
    } else if (type === 'adamw') {
      // Decoupled weight decay
      newWeights[i] *= (1 - learningRate * weightDecay);
      newState.v[i][0] = beta1 * state.v[i][0] + (1 - beta1) * g;
      newState.s[i][0] = beta2 * state.s[i][0] + (1 - beta2) * g * g;
      const vHat = newState.v[i][0] / (1 - Math.pow(beta1, newState.t));
      const sHat = newState.s[i][0] / (1 - Math.pow(beta2, newState.t));
      newWeights[i] -= learningRate * vHat / (Math.sqrt(sHat) + epsilon);
    }
  }

  return { newWeights, newState };
}

// Learning rate schedulers
export type SchedulerType = 'constant' | 'step' | 'exponential' | 'cosine' | 'warmup_cosine' | 'cyclic';

export interface SchedulerConfig {
  type: SchedulerType;
  initialLR: number;
  minLR?: number;
  maxLR?: number;      // for cyclic
  stepSize?: number;   // for step decay
  gamma?: number;      // decay factor
  warmupEpochs?: number;
  totalEpochs: number;
}

export function getLearningRate(epoch: number, config: SchedulerConfig): number {
  const { type, initialLR, totalEpochs } = config;
  const minLR = config.minLR ?? 0;
  const gamma = config.gamma ?? 0.1;
  const stepSize = config.stepSize ?? 30;
  const warmupEpochs = config.warmupEpochs ?? 5;
  const maxLR = config.maxLR ?? initialLR * 10;

  switch (type) {
    case 'constant':
      return initialLR;

    case 'step':
      return initialLR * Math.pow(gamma, Math.floor(epoch / stepSize));

    case 'exponential':
      return initialLR * Math.pow(gamma, epoch);

    case 'cosine':
      return minLR + (initialLR - minLR) * 0.5 * (1 + Math.cos(Math.PI * epoch / totalEpochs));

    case 'warmup_cosine':
      if (epoch < warmupEpochs) {
        return initialLR * (epoch + 1) / warmupEpochs;
      }
      const progress = (epoch - warmupEpochs) / (totalEpochs - warmupEpochs);
      return minLR + (initialLR - minLR) * 0.5 * (1 + Math.cos(Math.PI * progress));

    case 'cyclic':
      const cycle = Math.floor(1 + epoch / (2 * stepSize));
      const x = Math.abs(epoch / stepSize - 2 * cycle + 1);
      return minLR + (maxLR - minLR) * Math.max(0, 1 - x);

    default:
      return initialLR;
  }
}

// Generate LR schedule for visualization
export function generateLRSchedule(config: SchedulerConfig): { epoch: number; lr: number }[] {
  const schedule = [];
  for (let epoch = 0; epoch <= config.totalEpochs; epoch++) {
    schedule.push({ epoch, lr: getLearningRate(epoch, config) });
  }
  return schedule;
}
