import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { categoryColor } from "../utils/chartPalette";
import { formatCurrency } from "../utils/format";

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="glass-strong rounded-lg px-3 py-2 text-xs shadow-xl">
      <p className="font-semibold text-white">{formatCurrency(item.value)}</p>
      <p className="text-white/50">{item.payload.category}</p>
    </div>
  );
}

export default function SpendingChart({ data }) {
  if (!data || data.length === 0) return null;

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 24, right: 8, left: 8, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.08)" />
          <XAxis
            dataKey="category"
            tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 12 }}
            axisLine={{ stroke: "rgba(255,255,255,0.12)" }}
            tickLine={false}
          />
          <YAxis hide domain={[0, (max) => Math.ceil(max * 1.25)]} />
          <Tooltip cursor={{ fill: "rgba(255,255,255,0.04)" }} content={<ChartTooltip />} />
          <Bar dataKey="amount" radius={[6, 6, 0, 0]} maxBarSize={64} isAnimationActive={false}>
            <LabelList
              dataKey="amount"
              position="top"
              formatter={(v) => formatCurrency(v)}
              style={{ fill: "rgba(255,255,255,0.7)", fontSize: 11, fontWeight: 600 }}
            />
            {data.map((entry) => (
              <Cell key={entry.category} fill={categoryColor(entry.category)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
