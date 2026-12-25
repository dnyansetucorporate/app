import React, { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from 'recharts';
import { formatCurrency } from '@/utils/helpers';

export interface CollectionPoint {
  date: string; // YYYY-MM-DD (IST day)
  amount: number;
  count: number;
}

// Deeper step of the brand teal (#4DB8CA): passes 3:1 contrast on white for a 2px line.
const LINE_COLOR = '#1A93A8';

const parseDay = (ymd: string) => {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const formatTick = (ymd: string) =>
  parseDay(ymd).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

const formatFullDate = (ymd: string) =>
  parseDay(ymd).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

const formatCompactRupees = (n: number) => {
  if (n >= 10_000_000) return `₹${+(n / 10_000_000).toFixed(1)}Cr`;
  if (n >= 100_000) return `₹${+(n / 100_000).toFixed(1)}L`;
  if (n >= 1_000) return `₹${+(n / 1_000).toFixed(1)}k`;
  return `₹${n}`;
};

const CollectionTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const point: CollectionPoint = payload[0].payload;
  return (
    <div className="bg-white border border-[#E2E8F0] shadow-[0_2px_8px_rgba(0,0,0,0.08)] px-3 py-2 text-xs rounded">
      <p className="text-[14px] font-bold text-[#1A2332]">{formatCurrency(point.amount)}</p>
      <p className="text-[#64748B] mt-0.5">{formatFullDate(point.date)}</p>
      <p className="text-[#64748B]">
        {point.count} {point.count === 1 ? 'payment' : 'payments'}
      </p>
    </div>
  );
};

export const CollectionChart: React.FC<{ data: CollectionPoint[] }> = ({ data }) => {
  const { total, payments, best } = useMemo(() => {
    let total = 0;
    let payments = 0;
    let best: CollectionPoint | null = null;
    for (const p of data) {
      total += p.amount;
      payments += p.count;
      if (!best || p.amount > best.amount) best = p;
    }
    return { total, payments, best };
  }, [data]);

  const isEmpty = payments === 0;

  return (
    <div className="bg-white rounded-[12px] border border-[#E2E8F0] p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h4 className="text-[16px] font-semibold text-[#1A2332]">Fee Collection (Day-wise)</h4>
          <p className="text-[13px] text-[#64748B] mt-1">
            {payments} {payments === 1 ? 'payment' : 'payments'} in the selected period
          </p>
        </div>
        <div className="flex gap-8 text-right">
          <div>
            <p className="text-[12px] text-[#64748B]">Total collected</p>
            <p className="text-[20px] font-bold text-[#1A2332]">{formatCurrency(Math.round(total))}</p>
          </div>
          {!isEmpty && best && (
            <div>
              <p className="text-[12px] text-[#64748B]">Best day</p>
              <p className="text-[20px] font-bold text-[#1A2332]">{formatCurrency(Math.round(best.amount))}</p>
              <p className="text-[12px] text-[#64748B]">{formatTick(best.date)}</p>
            </div>
          )}
        </div>
      </div>

      <div
        className="relative"
        style={{ height: 280 }}
        role="img"
        aria-label={`Day-wise fee collection: ${formatCurrency(Math.round(total))} collected across ${data.length} days`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="collectionFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={LINE_COLOR} stopOpacity={0.18} />
                <stop offset="100%" stopColor={LINE_COLOR} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#F1F5F9" />
            <XAxis
              dataKey="date"
              tickFormatter={formatTick}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: '#64748B' }}
              minTickGap={28}
              interval="preserveStartEnd"
              dy={10}
            />
            <YAxis
              tickFormatter={formatCompactRupees}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: '#64748B' }}
              width={56}
              allowDecimals={false}
              domain={[0, (max: number) => (max > 0 ? Math.ceil(max * 1.15) : 1000)]}
            />
            <Tooltip
              content={<CollectionTooltip />}
              cursor={{ stroke: '#CBD5E1', strokeWidth: 1 }}
            />
            <Area
              type="monotone"
              dataKey="amount"
              stroke={LINE_COLOR}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
              fill="url(#collectionFill)"
              dot={false}
              activeDot={{ r: 5, fill: LINE_COLOR, stroke: '#FFFFFF', strokeWidth: 2 }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
        {isEmpty && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <p className="text-[13px] text-[#64748B] bg-white px-3 py-1 rounded">No payments collected in this period</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CollectionChart;
