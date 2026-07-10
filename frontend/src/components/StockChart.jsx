import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip__date">{label}</div>
      <div className="chart-tooltip__price">${payload[0].value.toFixed(2)}</div>
    </div>
  );
}

export default function StockChart({ prices, symbol }) {
  const first = prices[0]?.close ?? 0;
  const last = prices[prices.length - 1]?.close ?? 0;
  const isUp = last >= first;

  return (
    <ResponsiveContainer width="100%" height={320}>
      <AreaChart data={prices} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={isUp ? 'var(--gain)' : 'var(--loss)'}
              stopOpacity={0.35}
            />
            <stop
              offset="100%"
              stopColor={isUp ? 'var(--gain)' : 'var(--loss)'}
              stopOpacity={0}
            />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--border)" strokeDasharray="3 6" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
          tickLine={false}
          axisLine={{ stroke: 'var(--border)' }}
          minTickGap={40}
        />
        <YAxis
          domain={['auto', 'auto']}
          tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
          tickLine={false}
          axisLine={false}
          width={56}
          tickFormatter={(v) => `$${v}`}
        />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey="close"
          stroke={isUp ? 'var(--gain)' : 'var(--loss)'}
          strokeWidth={2}
          fill="url(#priceFill)"
          name={symbol}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
