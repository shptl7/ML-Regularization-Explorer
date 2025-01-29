import type { RegType } from './network';

export interface PyConfig {
  hiddenLayers: number[];
  lr: number;
  epochs: number;
  numClasses: number;
  regType: RegType;
  lambda: number;
  dropoutRate: number;
  l1Ratio: number;
  optimizer: 'sgd' | 'adam' | 'adamw';
}

// Generate a runnable PyTorch equivalent of the current architecture + regularizer.
export function toPyTorch(c: PyConfig): string {
  const out = c.numClasses > 2 ? c.numClasses : 1;
  const multi = c.numClasses > 2;
  const useDropout = c.regType === 'dropout';
  const sizes = [2, ...c.hiddenLayers, out];

  const layers: string[] = [];
  for (let i = 0; i < sizes.length - 1; i++) {
    const isLast = i === sizes.length - 2;
    layers.push(`    nn.Linear(${sizes[i]}, ${sizes[i + 1]}),`);
    if (!isLast) {
      layers.push(`    nn.ReLU(),`);
      if (useDropout) layers.push(`    nn.Dropout(${c.dropoutRate}),`);
    }
  }

  const loss = multi ? 'nn.CrossEntropyLoss()' : 'nn.BCEWithLogitsLoss()';
  const optName = c.optimizer === 'adam' ? 'Adam' : c.optimizer === 'adamw' ? 'AdamW' : 'SGD';
  const weightDecay = c.regType === 'l2' || c.regType === 'weight_decay' ? `, weight_decay=${c.lambda}` : '';
  const l1Active = c.regType === 'l1' || c.regType === 'elasticnet';
  const l1coef = c.regType === 'elasticnet' ? +(c.lambda * c.l1Ratio).toFixed(6) : c.lambda;

  const penalty = l1Active
    ? `
    # ${c.regType === 'elasticnet' ? 'Elastic-net' : 'L1'} penalty added manually (PyTorch weight_decay is L2 only)
    l1 = sum(p.abs().sum() for p in model.parameters())
    loss = loss + ${l1coef} * l1`
    : '';

  const earlyNote = c.regType === 'early_stopping'
    ? '\n# Early stopping: track validation loss and break when it stops improving (patience ~15).'
    : '';

  const targetNote = multi
    ? 'y  # LongTensor of class indices, shape [N]'
    : 'y  # FloatTensor of 0/1 labels, shape [N, 1]';

  return `import torch
import torch.nn as nn

# ${optName} · ${c.regType.replace(/_/g, ' ')} · hidden ${c.hiddenLayers.join('-')} · ${c.numClasses} classes
model = nn.Sequential(
${layers.join('\n')}
)

criterion = ${loss}
optimizer = torch.optim.${optName}(model.parameters(), lr=${c.lr}${weightDecay})
${earlyNote}
X, y = ...  # your 2-D points and labels; ${targetNote}

for epoch in range(${c.epochs}):
    optimizer.zero_grad()
    logits = model(X)
    loss = criterion(logits, y)${penalty}
    loss.backward()
    optimizer.step()
`;
}
