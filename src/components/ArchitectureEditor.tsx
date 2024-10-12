import React from 'react';
import { Plus, Minus, Layers } from 'lucide-react';

interface Props {
  layers: number[];
  onChange: (layers: number[]) => void;
  maxLayers?: number;
  maxNeurons?: number;
}

export default function ArchitectureEditor({
  layers,
  onChange,
  maxLayers = 5,
  maxNeurons = 64,
}: Props) {
  const addLayer = () => {
    if (layers.length < maxLayers) {
      onChange([...layers, 8]);
    }
  };

  const removeLayer = (index: number) => {
    if (layers.length > 1) {
      onChange(layers.filter((_, i) => i !== index));
    }
  };

  const updateNeurons = (index: number, neurons: number) => {
    const newLayers = [...layers];
    newLayers[index] = Math.max(1, Math.min(maxNeurons, neurons));
    onChange(newLayers);
  };

  // Calculate total parameters
  const totalParams = React.useMemo(() => {
    let params = 0;
    let prevSize = 2; // input size
    for (const size of layers) {
      params += prevSize * size + size; // weights + biases
      prevSize = size;
    }
    params += prevSize * 1 + 1; // output layer
    return params;
  }, [layers]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers size={16} className="text-blue-400" />
          <span className="text-sm font-medium text-white">Network Architecture</span>
        </div>
        <span className="text-xs text-dark-300">{totalParams.toLocaleString()} params</span>
      </div>

      {/* Visual representation */}
      <div className="flex items-center justify-center gap-1 py-4 overflow-x-auto">
        {/* Input layer */}
        <div className="flex flex-col items-center gap-0.5">
          <div className="text-[9px] text-dark-400 mb-1">Input</div>
          {[0, 1].map(i => (
            <div key={i} className="w-4 h-4 rounded-full bg-green-500/30 border border-green-500/50" />
          ))}
          <div className="text-[9px] text-dark-400 mt-1">2</div>
        </div>

        {/* Hidden layers */}
        {layers.map((neurons, layerIdx) => (
          <React.Fragment key={layerIdx}>
            {/* Connections visualization */}
            <div className="w-8 h-px bg-gradient-to-r from-green-500/20 via-blue-500/30 to-blue-500/20" />
            
            {/* Layer */}
            <div className="flex flex-col items-center gap-0.5 group">
              <div className="text-[9px] text-dark-400 mb-1">H{layerIdx + 1}</div>
              <div className="flex flex-col gap-0.5 max-h-32 overflow-hidden">
                {Array(Math.min(neurons, 8)).fill(0).map((_, i) => (
                  <div
                    key={i}
                    className="w-4 h-4 rounded-full bg-blue-500/30 border border-blue-500/50"
                  />
                ))}
                {neurons > 8 && (
                  <div className="text-[8px] text-dark-400">+{neurons - 8}</div>
                )}
              </div>
              <div className="text-[9px] text-dark-400 mt-1">{neurons}</div>
              
              {/* Controls on hover */}
              <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 mt-1">
                <button
                  onClick={() => updateNeurons(layerIdx, neurons - 1)}
                  className="w-4 h-4 rounded bg-dark-600 hover:bg-dark-500 flex items-center justify-center text-dark-200 hover:text-white"
                >
                  <Minus size={10} />
                </button>
                <button
                  onClick={() => updateNeurons(layerIdx, neurons + 1)}
                  className="w-4 h-4 rounded bg-dark-600 hover:bg-dark-500 flex items-center justify-center text-dark-200 hover:text-white"
                >
                  <Plus size={10} />
                </button>
                {layers.length > 1 && (
                  <button
                    onClick={() => removeLayer(layerIdx)}
                    className="w-4 h-4 rounded bg-red-500/20 hover:bg-red-500/40 flex items-center justify-center text-red-400"
                    title="Remove layer"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
          </React.Fragment>
        ))}

        {/* Connection to output */}
        <div className="w-8 h-px bg-gradient-to-r from-blue-500/20 via-purple-500/30 to-purple-500/20" />

        {/* Output layer */}
        <div className="flex flex-col items-center gap-0.5">
          <div className="text-[9px] text-dark-400 mb-1">Output</div>
          <div className="w-4 h-4 rounded-full bg-purple-500/30 border border-purple-500/50" />
          <div className="text-[9px] text-dark-400 mt-1">1</div>
        </div>
      </div>

      {/* Layer controls */}
      <div className="space-y-2">
        {layers.map((neurons, idx) => (
          <div key={idx} className="flex items-center gap-3">
            <span className="text-xs text-dark-300 w-16">Layer {idx + 1}</span>
            <input
              type="range"
              min={1}
              max={maxNeurons}
              value={neurons}
              onChange={e => updateNeurons(idx, parseInt(e.target.value))}
              className="flex-1 slider-custom"
            />
            <span className="text-xs font-mono text-white w-8 text-right">{neurons}</span>
          </div>
        ))}
      </div>

      {/* Add layer button */}
      {layers.length < maxLayers && (
        <button
          onClick={addLayer}
          className="w-full py-2 rounded-lg border border-dashed border-white/10 hover:border-blue-500/30 text-dark-300 hover:text-blue-400 text-xs font-medium flex items-center justify-center gap-2 transition-colors"
        >
          <Plus size={14} />
          Add Hidden Layer
        </button>
      )}

      {/* Summary */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-dark-700/50 rounded-lg p-2">
          <div className="text-[10px] text-dark-400">Layers</div>
          <div className="text-sm font-bold text-white">{layers.length + 2}</div>
        </div>
        <div className="bg-dark-700/50 rounded-lg p-2">
          <div className="text-[10px] text-dark-400">Hidden</div>
          <div className="text-sm font-bold text-white">{layers.reduce((a, b) => a + b, 0)}</div>
        </div>
        <div className="bg-dark-700/50 rounded-lg p-2">
          <div className="text-[10px] text-dark-400">Params</div>
          <div className="text-sm font-bold text-white">{totalParams}</div>
        </div>
      </div>
    </div>
  );
}
