"use client";

import { useRouter } from "next/navigation";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Select, Label } from "../../../components/ui";
import { EmptyState } from "../../../components/empty-state";
import { LineChart as LineChartIcon } from "lucide-react";

function formatShortDate(value) {
  if (!value) return "-";
  const raw = String(value).slice(0, 10);
  const date = new Date(`${raw}T00:00:00`);
  if (Number.isNaN(date.getTime())) return raw;
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
  });
}

function formatNum(value, decimals = 0) {
  return Number(value ?? 0).toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function ClientProgressSelector({ clients = [], selectedClientId }) {
  const router = useRouter();

  function handleChange(e) {
    const nextId = e.target.value;
    if (nextId) {
      router.push(`/client-progress?clientId=${encodeURIComponent(nextId)}`);
    }
  }

  return (
    <div className="flex flex-col gap-1.5 sm:max-w-sm w-full">
      <Label htmlFor="clientId">Pilih Klien</Label>
      <Select
        id="clientId"
        value={selectedClientId ?? ""}
        disabled={clients.length === 0}
        onChange={handleChange}
      >
        {clients.length === 0 && <option value="">Belum ada klien tersedia</option>}
        {clients.map((client) => {
          const id = String(client.client_id ?? client.id);
          return (
            <option key={id} value={id}>
              {client.client_name || client.client_email || `Klien ${id}`}
            </option>
          );
        })}
      </Select>
    </div>
  );
}

function ChartTooltip({ active, payload, unit, decimals, color }) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  return (
    <div className="rounded-xl border border-white/12 bg-[#141718]/95 px-3.5 py-2.5 shadow-xl backdrop-blur-md">
      <p className="text-[11px] font-medium text-zinc-400">
        {formatShortDate(point?.date)}
      </p>
      <p
        className="mt-0.5 font-mono text-base font-bold tabular-nums"
        style={{ color }}
      >
        {formatNum(point?.value, decimals)} <span className="text-xs font-normal text-zinc-400">{unit}</span>
      </p>
    </div>
  );
}

export function ProgressAreaChart({
  title,
  description,
  data = [],
  color = "#12E6DF",
  unit = "",
  decimals = 0,
  gradientId = "chartFill",
}) {
  const formattedData = data.map((item) => ({
    ...item,
    label: formatShortDate(item.date),
  }));

  return (
    <Card className="min-w-0">
      <CardHeader>
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        {unit && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-zinc-300">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: color }}
            />
            {unit}
          </span>
        )}
      </CardHeader>

      <CardContent>
        {formattedData.length === 0 ? (
          <EmptyState
            icon={LineChartIcon}
            title="Belum ada data pengukuran"
            description="Grafik akan tampil otomatis setelah klien mencatat data harian di aplikasi mobile."
          />
        ) : (
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={formattedData}
                margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
              >
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={color} stopOpacity={0.32} />
                    <stop offset="95%" stopColor={color} stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 4"
                  stroke="rgba(255,255,255,0.06)"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#9CA3AF", fontSize: 11 }}
                  axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#9CA3AF", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  domain={["auto", "auto"]}
                  tickFormatter={(v) => formatNum(v, decimals)}
                />
                <Tooltip
                  content={
                    <ChartTooltip
                      unit={unit}
                      decimals={decimals}
                      color={color}
                    />
                  }
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={color}
                  strokeWidth={2.5}
                  fill={`url(#${gradientId})`}
                  dot={{ r: 3.5, fill: color, stroke: "#181B1D", strokeWidth: 2 }}
                  activeDot={{ r: 5.5, fill: color, stroke: "#FFFFFF", strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
