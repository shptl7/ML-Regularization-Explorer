import React from 'react';
import { Info } from 'lucide-react';

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  tooltip?: string;
  format?: (v: number) => string;
  color?: string;
}

export default function Slider({ label, value, min, max, step, onChange, tooltip, format, color = 'blue' }: SliderProps) {
  const [showTooltip, setShowTooltip] = React.useState(false);
  const displayValue = format ? format(value) : value.toString();

  const colorMap: Record<string, string> = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    purple: 'from-purple-500 to-purple-600',
    orange: 'from-orange-500 to-orange-600',
    cyan: 'from-cyan-500 to-cyan-600',
  };

  const percent = ((value - min) / (max - min)) * 100;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-medium text-dark-100">{label}</span>
          {tooltip && (
            <div className="relative">
              <button
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
                className="text-dark-300 hover:text-dark-100 transition-colors"
              >
                <Info size={12} />
              </button>
              {showTooltip && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 glass-card rounded-lg text-xs text-dark-100 z-50 shadow-xl">
                  {tooltip}
                  <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 w-2 h-2 rotate-45 glass-card" />
                </div>
              )}
            </div>
          )}
        </div>
        <span className="text-xs font-mono font-semibold text-white bg-dark-600 px-2 py-0.5 rounded">
          {displayValue}
        </span>
      </div>
      <div className="relative h-5 flex items-center">
        <div className="absolute w-full h-1 bg-dark-600 rounded-full overflow-hidden">
          <div
            className={`h-full bg-gradient-to-r ${colorMap[color] || colorMap.blue} rounded-full transition-all duration-100`}
            style={{ width: `${percent}%` }}
          />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute w-full h-5 opacity-0 cursor-pointer z-10"
        />
        <div
          className={`absolute w-4 h-4 rounded-full bg-gradient-to-br ${colorMap[color] || colorMap.blue} shadow-lg border-2 border-dark-800 pointer-events-none transition-all duration-100`}
          style={{ left: `calc(${percent}% - 8px)` }}
        />
      </div>
    </div>
  );
}
