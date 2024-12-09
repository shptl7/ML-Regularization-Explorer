import React from 'react';

const GLOSSARY: Record<string, { short: string; long: string }> = {
  'regularization': {
    short: 'Techniques to prevent overfitting',
    long: 'A set of techniques that constrain or penalize model complexity to prevent overfitting and improve generalization to unseen data.'
  },
  'overfitting': {
    short: 'Model memorizes training data',
    long: 'When a model learns the training data too well, including noise and outliers, leading to poor performance on new, unseen data.'
  },
  'underfitting': {
    short: 'Model too simple',
    long: 'When a model is too simple to capture the underlying patterns in the data, resulting in poor performance on both training and test data.'
  },
  'bias': {
    short: 'Error from wrong assumptions',
    long: 'The error introduced by approximating a complex real-world problem with a simplified model. High bias leads to underfitting.'
  },
  'variance': {
    short: 'Error from sensitivity to data',
    long: 'The error introduced by sensitivity to small fluctuations in the training data. High variance leads to overfitting.'
  },
  'l1': {
    short: 'Lasso - creates sparse weights',
    long: 'L1 regularization adds the sum of absolute values of weights to the loss function. This encourages sparsity by driving some weights to exactly zero.'
  },
  'l2': {
    short: 'Ridge - shrinks all weights',
    long: 'L2 regularization adds the sum of squared weights to the loss function. This shrinks all weights toward zero but rarely makes them exactly zero.'
  },
  'lambda': {
    short: 'Regularization strength (λ)',
    long: 'The hyperparameter that controls how much to penalize model complexity. Higher values mean stronger regularization.'
  },
  'dropout': {
    short: 'Randomly disable neurons',
    long: 'A technique where random neurons are temporarily "dropped" during training, preventing co-adaptation and acting as implicit model averaging.'
  },
  'epoch': {
    short: 'One pass through training data',
    long: 'One complete pass through the entire training dataset during the training process.'
  },
  'learning_rate': {
    short: 'Step size in optimization',
    long: 'The hyperparameter that controls how much to adjust weights in response to the estimated error. Too high causes instability; too low causes slow convergence.'
  },
  'gradient': {
    short: 'Direction of steepest ascent',
    long: 'The vector of partial derivatives that points in the direction of steepest increase of the loss function. We move opposite to it to minimize loss.'
  },
  'loss': {
    short: 'Measure of prediction error',
    long: 'A function that measures how far the model\'s predictions are from the true values. Training aims to minimize this.'
  },
  'weight_decay': {
    short: 'Direct weight shrinkage',
    long: 'A regularization technique that directly multiplies weights by a factor less than 1 at each update step, separate from the gradient.'
  },
  'early_stopping': {
    short: 'Stop when validation worsens',
    long: 'A regularization technique that monitors validation loss and stops training when it starts to increase, preventing overfitting.'
  },
  'elastic_net': {
    short: 'Combines L1 and L2',
    long: 'A regularization technique that linearly combines L1 and L2 penalties, providing both sparsity and stability.'
  },
  'sparsity': {
    short: 'Many weights are zero',
    long: 'A property of models where many parameters are exactly zero, leading to simpler, more interpretable models.'
  },
  'generalization': {
    short: 'Performance on new data',
    long: 'The ability of a trained model to perform well on unseen data, not just the training data.'
  },
  'batch_norm': {
    short: 'Normalize layer inputs',
    long: 'Batch Normalization normalizes the inputs to each layer, which can speed up training and act as a form of regularization.'
  },
  'activation': {
    short: 'Non-linear function',
    long: 'A non-linear function applied to the output of neurons, allowing the network to learn complex patterns. Examples: ReLU, sigmoid, tanh.'
  },
};

interface GlossaryTermProps {
  term: string;
  children?: React.ReactNode;
}

export function GlossaryTerm({ term, children }: GlossaryTermProps) {
  const [showTooltip, setShowTooltip] = React.useState(false);
  const entry = GLOSSARY[term.toLowerCase().replace(/\s+/g, '_')];

  if (!entry) {
    return <span>{children || term}</span>;
  }

  return (
    <span className="relative inline-block">
      <span
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className="border-b border-dashed border-blue-400/50 cursor-help text-blue-400"
      >
        {children || term}
      </span>
      {showTooltip && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 glass-card rounded-xl text-xs z-50 shadow-xl animate-fade-in-up">
          <div className="font-bold text-white mb-1 capitalize">{term}</div>
          <div className="text-dark-100 leading-relaxed">{entry.long}</div>
          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 w-2 h-2 rotate-45 glass-card" />
        </div>
      )}
    </span>
  );
}

export function GlossaryPage() {
  const [search, setSearch] = React.useState('');
  const terms = Object.entries(GLOSSARY)
    .filter(([key, val]) => 
      key.includes(search.toLowerCase()) || 
      val.short.toLowerCase().includes(search.toLowerCase()) ||
      val.long.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => a[0].localeCompare(b[0]));

  return (
    <div className="space-y-4">
      <input
        type="text"
        placeholder="Search terms..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full bg-dark-700 text-white text-sm rounded-lg px-4 py-2 border border-white/10 focus:outline-none focus:border-blue-500"
      />
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {terms.map(([key, val]) => (
          <div key={key} className="glass-card-light rounded-lg p-3">
            <div className="font-bold text-white capitalize">{key.replace(/_/g, ' ')}</div>
            <div className="text-xs text-blue-400 mb-1">{val.short}</div>
            <div className="text-xs text-dark-200">{val.long}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default GLOSSARY;
