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

export default function Slider({ label, value, min, max, step, onChange, tooltip, format }: SliderProps) {
  const [showTooltip, setShowTooltip] = React.useState(false);
  const displayValue = format ? format(value) : value.toString();
  const percent = ((value - min) / (max - min)) * 100;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="caption">{label}</span>
          {tooltip && (
            <div className="relative">
              <button
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
                className="text-dark-300 hover:text-ink transition-colors"
              >
                <Info size={12} />
              </button>
              {showTooltip && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 glass-card rounded-lg text-xs text-ink z-50 shadow-xl">
                  {tooltip}
                  <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 w-2 h-2 rotate-45 glass-card" />
                </div>
              )}
            </div>
          )}
        </div>
        <span className="text-xs font-mono font-semibold text-ink border border-line px-2 py-0.5 rounded-sm">
          {displayValue}
        </span>
      </div>
      <div className="relative h-5 flex items-center">
        {/* contour-interval tick marks */}
        <div
          className="absolute w-full h-2 opacity-60 pointer-events-none"
          style={{
            backgroundImage: 'repeating-linear-gradient(90deg, var(--line) 0 1px, transparent 1px 10%)',
          }}
        />
        {/* track + traveled fill */}
        <div className="absolute w-full h-0.5 bg-line">
          <div
            className="h-full bg-ink transition-all duration-100"
            style={{ width: `${percent}%` }}
          />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-label={label}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute w-full h-5 opacity-0 cursor-pointer z-10"
        />
        {/* square survey-marker thumb with accent dot */}
        <div
          className="absolute w-3.5 h-3.5 bg-ink border-2 border-card pointer-events-none transition-all duration-100 flex items-center justify-center"
          style={{ left: `calc(${percent}% - 7px)`, boxShadow: '0 0 0 1px var(--ink)' }}
        >
          <span className="w-1 h-1 rounded-full bg-accent" />
        </div>
      </div>
    </div>
  );
}
