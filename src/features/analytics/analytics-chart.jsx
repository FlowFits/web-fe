"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const STATUS_STYLES = {
  green: "bg-emerald-500/12 text-emerald-300 border-emerald-500/25",
  yellow: "bg-amber-500/12 text-amber-300 border-amber-500/25",
  red: "bg-red-500/12 text-red-300 border-red-500/25",
};

function getBarColor(rate) {
  if (rate >= 80) return "#12E6DF";
  if (rate >= 50) return "#FBBF24";
  return "#F87171";
}

export function ComplianceBar({ value = 0 }) {
  const safeValue = Math.max(0, Math.min(100, Number(value) || 0));
  const color = getBarColor(safeValue);

  return (
    <div className="flex min-w-[130px] items-center gap-2.5">
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.08]">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${safeValue}%`, backgroundColor: color }}
        />
      </div>
      <span className="w-10 text-right font-mono text-xs font-semibold tabular-nums text-white">
        {safeValue}%
      </span>
    </div>
  );
}

export function ComplianceStatusBadge({ status = "red", value = 0 }) {
  const styles =
    STATUS_STYLES[String(status).toLowerCase()] ?? STATUS_STYLES.red;
  const label =
    status === "green" ? "On Track" : status === "yellow" ? "Perlu Pantau" : "Berisiko";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${styles}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {label} · <span className="font-mono tabular-nums">{Number(value) || 0}%</span>
    </span>
  );
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const item = payload[0]?.payload;
  return (
    <div className="rounded-xl border border-white/12 bg-[#141718]/95 px-3.5 py-2.5 shadow-xl backdrop-blur-md">
      <p className="text-xs font-semibold text-white">{item?.fullName || label}</p>
      <p className="mt-1 font-mono text-sm font-bold text-[#12E6DF] tabular-nums">
        {item?.completionRate ?? 0}% kepatuhan
      </p>
      {item?.avgSteps != null && (
        <p className="mt-0.5 text-[11px] text-zinc-400">
          Rata-rata {Number(item.avgSteps).toLocaleString("id-ID")} langkah/hari
        </p>
      )}
    </div>
  );
}

export function AnalyticsComplianceChart({ rows = [] }) {
  const chartData = rows.slice(0, 12).map((row) => {
    const fullName = row.name || row.clientName || row.email || row.clientEmail || "Klien";
    const shortName =
      fullName.length > 14 ? `${fullName.slice(0, 12)}…` : fullName;
    return {
      name: shortName,
      fullName,
      completionRate: Math.max(0, Math.min(100, Number(row.completionRate) || 0)),
      avgSteps: row.avgSteps ?? 0,
    };
  });

  if (chartData.length === 0) return null;

  return (
    <div className="h-[270px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{ top: 12, right: 12, left: -16, bottom: 4 }}
        >
          <CartesianGrid
            strokeDasharray="3 4"
            stroke="rgba(255,255,255,0.06)"
            vertical={false}
          />
          <XAxis
            dataKey="name"
            tick={{ fill: "#9CA3AF", fontSize: 11 }}
            axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fill: "#9CA3AF", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip
            content={<CustomTooltip />}
            cursor={{ fill: "rgba(255,255,255,0.04)", radius: 8 }}
          />
          <Bar dataKey="completionRate" radius={[8, 8, 2, 2]} maxBarSize={44}>
            {chartData.map((entry, idx) => (
              <Cell key={idx} fill={getBarColor(entry.completionRate)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
