import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { HourlyForecastPoint, RecommendationType } from '../data/kolkataData';

interface RainfallChartProps {
  data: HourlyForecastPoint[];
  recommendation: RecommendationType;
  departureLabel: string;
  suggestedLabel: string;
  activeScrubIndex: number;
  onSelectHour: (index: number) => void;
  compact?: boolean;
}

export function RainfallChart({
  data,
  recommendation,
  departureLabel,
  suggestedLabel,
  activeScrubIndex,
  onSelectHour,
  compact = false,
}: RainfallChartProps) {
  const gradientId = `graphiteRainFill-${recommendation}-${compact ? 'sm' : 'lg'}`;
  const showSuggestedMarker =
    suggestedLabel !== departureLabel &&
    data.some((d) => d.label === suggestedLabel);
  const maxRain = Math.max(40, ...data.map((d) => d.rainfallMm + 8));

  return (
    <div className={compact ? 'w-full' : 'panel-surface rounded-md p-5'}>
      {!compact && (
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-semibold text-[#F4F4F5]">
              Hourly rainfall forecast
            </h3>
            <p className="text-xs text-[#A1A1AA]">
              Simulated intensity (mm/hr) · Click to scrub map hour
            </p>
          </div>
          <span className="font-mono text-xs text-[#22D3EE] tabular-nums">
            {data[activeScrubIndex]?.label ?? departureLabel}
          </span>
        </div>
      )}

      <div className={compact ? 'h-[116px] w-full' : 'mt-4 h-[210px] w-full'}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={
              compact
                ? { top: 8, right: 8, left: -24, bottom: 0 }
                : { top: 14, right: 12, left: -18, bottom: 2 }
            }
            onClick={(state) => {
              if (state && typeof state.activeTooltipIndex === 'number') {
                onSelectHour(state.activeTooltipIndex);
              }
            }}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22D3EE" stopOpacity={0.22} />
                <stop offset="90%" stopColor="#09090B" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              stroke="#27272A"
              strokeDasharray="2 3"
              vertical={false}
            />

            <XAxis
              dataKey="label"
              tick={{
                fill: '#71717A',
                fontSize: 10,
                fontFamily: 'JetBrains Mono, monospace',
              }}
              axisLine={{ stroke: '#27272A' }}
              tickLine={false}
            />

            <YAxis
              domain={[0, maxRain]}
              tick={{
                fill: '#71717A',
                fontSize: 10,
                fontFamily: 'JetBrains Mono, monospace',
              }}
              axisLine={false}
              tickLine={false}
            />

            <ReferenceLine
              y={18}
              stroke="#F59E0B"
              strokeOpacity={0.35}
              strokeDasharray="3 4"
            />

            <ReferenceLine
              x={departureLabel}
              stroke="#F4F4F5"
              strokeOpacity={0.45}
              strokeDasharray="2 3"
            />

            {showSuggestedMarker && (
              <ReferenceLine
                x={suggestedLabel}
                stroke="#22D3EE"
                strokeWidth={1.2}
              />
            )}

            <Tooltip
              cursor={{ stroke: '#22D3EE', strokeOpacity: 0.4, strokeWidth: 1 }}
              content={({ active, payload }) => {
                if (!active || !payload || !payload.length) return null;
                const pt = payload[0].payload as HourlyForecastPoint;
                return (
                  <div className="rounded border border-[#27272A] bg-[#09090B]/95 px-3 py-2 shadow-xl">
                    <p className="font-mono text-[10px] text-[#22D3EE]">
                      {pt.label} · Simulated
                    </p>
                    <p className="mt-0.5 font-mono text-xs font-semibold text-[#F4F4F5] tabular-nums">
                      {pt.rainfallMm} mm/hr
                    </p>
                    <p className="text-[11px] text-[#A1A1AA]">
                      {pt.condition} · {pt.windKmh} km/h
                    </p>
                  </div>
                );
              }}
            />

            <Area
              type="monotone"
              dataKey="rainfallMm"
              stroke="#22D3EE"
              strokeWidth={1.8}
              fill={`url(#${gradientId})`}
              activeDot={{
                r: 4,
                fill: '#09090B',
                stroke: '#22D3EE',
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
