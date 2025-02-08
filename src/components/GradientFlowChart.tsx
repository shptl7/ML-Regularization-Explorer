import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface Props {
  gradientNorms: number[];
  height?: number;
}

export default function GradientFlowChart({ gradientNorms, height = 200 }: Props) {
  const data = gradientNorms.map((norm, epoch) => ({
    epoch: epoch + 1,
    gradient: norm,
  }));

  // Calculate gradient statistics
  const avgGradient = gradientNorms.length > 0 
    ? gradientNorms.reduce((a, b) => a + b, 0) / gradientNorms.length 
    : 0;
  const maxGradient = gradientNorms.length > 0 ? Math.max(...gradientNorms) : 0;
  const minGradient = gradientNorms.length > 0 ? Math.min(...gradientNorms) : 0;

  // Detect issues
  const hasVanishing = minGradient < 0.001;
  const hasExploding = maxGradient > 10;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-dark-200">Gradient Flow</span>
        {hasVanishing && (
          <span className="text-[10px] px-2 py-0.5 bg-yellow-500/20 text-yellow-400 rounded">
            ⚠️ Vanishing gradients detected
          </span>
        )}
        {hasExploding && (
          <span className="text-[10px] px-2 py-0.5 bg-red-500/20 text-red-400 rounded">
            ⚠️ Exploding gradients
          </span>
        )}
      </div>

      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} accessibilityLayer>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(46,64,87,0.10)" />
          <XAxis
            dataKey="epoch"
            tick={{ fontSize: 10, fill: '#5a554c' }}
            label={{ value: 'Epoch', position: 'bottom', fontSize: 10, fill: '#5a554c' }}
          />
          <YAxis
            tick={{ fontSize: 10, fill: '#5a554c' }}
            tickFormatter={(v) => v.toFixed(2)}
            label={{ value: '‖∇‖', angle: -90, position: 'insideLeft', fontSize: 10, fill: '#5a554c' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2dccf',
              borderRadius: '6px',
              fontSize: '11px',
              color: '#23201c',
              fontFamily: '"IBM Plex Mono", monospace',
            }}
            formatter={(value) => [Number(value).toFixed(4), 'Gradient Norm']}
          />
          <Line
            type="monotone"
            dataKey="gradient"
            stroke="#2e4057"
            strokeWidth={2}
            dot={false}
            name="Gradient Norm"
          isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-dark-700/50 rounded-lg p-2">
          <div className="text-[9px] text-dark-400 uppercase">Average</div>
          <div className="text-xs font-mono text-white">{avgGradient.toFixed(4)}</div>
        </div>
        <div className="bg-dark-700/50 rounded-lg p-2">
          <div className="text-[9px] text-dark-400 uppercase">Max</div>
          <div className="text-xs font-mono text-white">{maxGradient.toFixed(4)}</div>
        </div>
        <div className="bg-dark-700/50 rounded-lg p-2">
          <div className="text-[9px] text-dark-400 uppercase">Min</div>
          <div className="text-xs font-mono text-white">{minGradient.toFixed(4)}</div>
        </div>
      </div>

      {/* Explanation */}
      <div className="text-[10px] text-dark-300 leading-relaxed">
        <strong>Gradient norm</strong> measures the magnitude of weight updates. 
        {hasVanishing && ' Very small gradients (< 0.001) suggest vanishing gradients — deeper layers stop learning.'}
        {hasExploding && ' Very large gradients (> 10) suggest exploding gradients — training becomes unstable.'}
        {!hasVanishing && !hasExploding && ' Healthy gradient flow means all layers are learning effectively.'}
      </div>
    </div>
  );
}
