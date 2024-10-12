import React from 'react';
import { Bookmark, Copy, Check, Sparkles } from 'lucide-react';
import { copyToClipboard, generateShareableUrl } from '../hooks/useUrlState';

export interface Preset {
  id: string;
  name: string;
  description: string;
  author?: string;
  tags: string[];
  config: Record<string, any>;
  thumbnail?: string;
  likes?: number;
}

const BUILT_IN_PRESETS: Preset[] = [
  {
    id: 'overfitting-demo',
    name: 'Overfitting Demo',
    description: 'See clear overfitting with no regularization on spiral data',
    tags: ['overfitting', 'spiral', 'beginner'],
    config: {
      dataset: 'spiral',
      noise: 0.1,
      epochs: 150,
      hiddenLayers: [32, 32],
      regType: 'none',
      lambda: 0,
    },
  },
  {
    id: 'l1-sparsity',
    name: 'L1 Sparsity Effect',
    description: 'Watch L1 regularization drive weights to zero',
    tags: ['l1', 'sparsity', 'feature-selection'],
    config: {
      dataset: 'blobs',
      noise: 0.15,
      epochs: 100,
      hiddenLayers: [16, 16],
      regType: 'l1',
      lambda: 0.05,
    },
  },
  {
    id: 'l2-smoothing',
    name: 'L2 Boundary Smoothing',
    description: 'See how L2 creates smoother decision boundaries',
    tags: ['l2', 'smooth', 'generalization'],
    config: {
      dataset: 'moons',
      noise: 0.2,
      epochs: 100,
      hiddenLayers: [16, 16],
      regType: 'l2',
      lambda: 0.02,
    },
  },
  {
    id: 'dropout-comparison',
    name: 'Dropout Effect',
    description: 'Compare training with and without dropout',
    tags: ['dropout', 'deep-learning', 'regularization'],
    config: {
      dataset: 'circles',
      noise: 0.15,
      epochs: 120,
      hiddenLayers: [24, 24],
      regType: 'dropout',
      dropoutRate: 0.4,
    },
  },
  {
    id: 'early-stopping',
    name: 'Early Stopping Demo',
    description: 'Watch training stop automatically before overfitting',
    tags: ['early-stopping', 'validation', 'monitoring'],
    config: {
      dataset: 'moons',
      noise: 0.2,
      epochs: 200,
      hiddenLayers: [20, 20],
      regType: 'early_stopping',
    },
  },
  {
    id: 'complex-vs-simple',
    name: 'Complex vs Simple Model',
    description: 'Compare overfitting in complex vs regularized models',
    tags: ['comparison', 'complexity', 'bias-variance'],
    config: {
      dataset: 'spiral',
      noise: 0.12,
      epochs: 100,
      hiddenLayers: [8, 8],
      regType: 'l2',
      lambda: 0.01,
    },
  },
  {
    id: 'elastic-net',
    name: 'Elastic Net Balance',
    description: 'See the combined effect of L1 and L2',
    tags: ['elastic-net', 'hybrid', 'advanced'],
    config: {
      dataset: 'blobs',
      noise: 0.15,
      epochs: 100,
      hiddenLayers: [16, 16],
      regType: 'elasticnet',
      lambda: 0.03,
      l1Ratio: 0.5,
    },
  },
  {
    id: 'xor-challenge',
    name: 'XOR Challenge',
    description: 'Train on the classic XOR problem with regularization',
    tags: ['xor', 'nonlinear', 'challenge'],
    config: {
      dataset: 'xor',
      noise: 0.1,
      epochs: 150,
      hiddenLayers: [12, 12],
      regType: 'l2',
      lambda: 0.01,
    },
  },
];

interface Props {
  onSelect: (config: Record<string, any>) => void;
  currentConfig?: Record<string, any>;
}

export default function PresetGallery({ onSelect, currentConfig }: Props) {
  const [filter, setFilter] = React.useState('');
  const [copied, setCopied] = React.useState<string | null>(null);

  const filteredPresets = BUILT_IN_PRESETS.filter(preset =>
    preset.name.toLowerCase().includes(filter.toLowerCase()) ||
    preset.description.toLowerCase().includes(filter.toLowerCase()) ||
    preset.tags.some(tag => tag.includes(filter.toLowerCase()))
  );

  const handleShare = async (preset: Preset) => {
    const url = generateShareableUrl('comparison', preset.config);
    const success = await copyToClipboard(url);
    if (success) {
      setCopied(preset.id);
      setTimeout(() => setCopied(null), 2000);
    }
  };

  const handleSaveCurrent = async () => {
    if (!currentConfig) return;
    const url = generateShareableUrl('comparison', currentConfig);
    const success = await copyToClipboard(url);
    if (success) {
      setCopied('current');
      setTimeout(() => setCopied(null), 2000);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Bookmark size={16} className="text-yellow-400" />
          Presets
        </h3>
        {currentConfig && (
          <button
            onClick={handleSaveCurrent}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-colors"
          >
            {copied === 'current' ? <Check size={12} /> : <Copy size={12} />}
            {copied === 'current' ? 'Copied!' : 'Share Current'}
          </button>
        )}
      </div>

      <input
        type="text"
        placeholder="Search presets..."
        value={filter}
        onChange={e => setFilter(e.target.value)}
        className="w-full bg-dark-700 text-white text-xs rounded-lg px-3 py-2 border border-white/10 focus:outline-none focus:border-blue-500"
      />

      <div className="space-y-2 max-h-80 overflow-y-auto">
        {filteredPresets.map(preset => (
          <div
            key={preset.id}
            className="glass-card-light rounded-lg p-3 hover:bg-white/5 transition-colors cursor-pointer group"
            onClick={() => onSelect(preset.config)}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-white group-hover:text-blue-400 transition-colors">
                    {preset.name}
                  </span>
                  {preset.id.includes('demo') && (
                    <Sparkles size={12} className="text-yellow-400" />
                  )}
                </div>
                <p className="text-xs text-dark-300 mt-0.5">{preset.description}</p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {preset.tags.map(tag => (
                    <span
                      key={tag}
                      className="px-1.5 py-0.5 bg-dark-600 rounded text-[9px] text-dark-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <button
                onClick={e => { e.stopPropagation(); handleShare(preset); }}
                className="p-1.5 rounded-lg hover:bg-white/10 text-dark-400 hover:text-white opacity-0 group-hover:opacity-100 transition-all"
                title="Copy shareable link"
              >
                {copied === preset.id ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredPresets.length === 0 && (
        <div className="text-center py-8 text-dark-400 text-sm">
          No presets found matching "{filter}"
        </div>
      )}
    </div>
  );
}
