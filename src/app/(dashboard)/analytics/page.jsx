import Link from "next/link";
import { redirect } from "next/navigation";
import { Activity, AlertTriangle, BarChart3, Footprints, Users } from "lucide-react";

import { loadAnalytics } from "../../../features/analytics/analytics-server";
import {
  AnalyticsComplianceChart,
  ComplianceBar,
  ComplianceStatusBadge,
} from "../../../features/analytics/analytics-chart";
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  StatCard,
} from "../../../components/ui";
import { EmptyState } from "../../../components/empty-state";

export const metadata = {
  title: "Analitik | FlowFits",
};

function formatNumber(value, decimals = 0) {
  return Number(value ?? 0).toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function formatWeightChange(value) {
  if (value === null || value === undefined) return "-";
  const rounded = Number(value);
  if (!Number.isFinite(rounded)) return "-";
  if (Math.abs(rounded) < 0.05) return "0.0 kg";
  return `${rounded > 0 ? "+" : ""}${rounded.toFixed(1)} kg`;
}

export default async function AnalyticsPage() {
  let data = null;
  let error = "";

  try {
    data = await loadAnalytics({ days: 30 });
  } catch (err) {
    if (err.status === 401) {
      redirect("/login");
    }
    error =
      err.status === 403
        ? "Hanya trainer yang dapat melihat analitik klien."
        : err.message || "Gagal memuat data analitik.";
  }

  const rows = data?.rows ?? [];
  const summary = data?.summary;
  const attention = rows
    .filter((row) => row.status === "red" || row.completionRate < 50)
    .sort((a, b) => a.completionRate - b.completionRate);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#12E6DF]">
          ANALITIK 30 HARI
        </p>
        <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Analitik Klien
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-zinc-400">
          Ringkasan kepatuhan, aktivitas langkah, dan perubahan berat badan
          seluruh klien dalam 30 hari terakhir.
        </p>
      </div>

      {error && (
        <Card accent="danger" className="p-6 text-center">
          <h2 className="font-semibold text-red-300">Gagal memuat analitik</h2>
          <p className="mt-1 text-sm text-zinc-400">{error}</p>
        </Card>
      )}

      {!error && rows.length === 0 && (
        <EmptyState
          icon={BarChart3}
          title="Belum Ada Data Analitik"
          description="Tambahkan klien terlebih dahulu agar data kepatuhan dan aktivitas 30 hari dapat dianalisis."
        />
      )}

      {!error && rows.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Klien Aktif"
              value={formatNumber(summary?.totalClients)}
              subtext="Terhubung dengan akun trainer"
              icon={Users}
              tone="primary"
              accent="primary"
            />
            <StatCard
              label="Rata-rata Kepatuhan"
              value={`${formatNumber(summary?.averageCompliance)}%`}
              subtext="Workout & meal 30 hari terakhir"
              icon={Activity}
              tone="success"
            />
            <StatCard
              label="Rata-rata Langkah"
              value={formatNumber(summary?.averageSteps)}
              subtext="Per hari dari pedometer klien"
              icon={Footprints}
              tone="info"
            />
            <StatCard
              label="Butuh Perhatian"
              value={formatNumber(summary?.needsAttention)}
              subtext="Kepatuhan di bawah 50%"
              icon={AlertTriangle}
              tone={summary?.needsAttention > 0 ? "danger" : "success"}
              accent={summary?.needsAttention > 0 ? "danger" : "none"}
            />
          </div>

          {/* Interactive Recharts Compliance Chart */}
          <Card variant="glow">
            <CardHeader>
              <div>
                <CardTitle>Distribusi Kepatuhan Klien</CardTitle>
                <CardDescription>
                  Perbandingan persentase kepatuhan 30 hari terakhir (Cyan ≥ 80%, Amber 50–79%, Merah &lt; 50%).
                </CardDescription>
              </div>
              <Badge variant="primary" dot>
                {rows.length} klien
              </Badge>
            </CardHeader>
            <CardContent>
              <AnalyticsComplianceChart rows={rows} />
            </CardContent>
          </Card>

          {attention.length > 0 && (
            <Card accent="warning" className="border-amber-500/20 bg-amber-500/[0.04]">
              <CardHeader>
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-300">
                    <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <CardTitle>Prioritas Perhatian</CardTitle>
                    <CardDescription>
                      Klien dengan kepatuhan rendah yang membutuhkan tindak lanjut.
                    </CardDescription>
                  </div>
                </div>
                <Badge variant="warning">{attention.length} klien</Badge>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {attention.map((row) => (
                  <Link
                    key={row.id}
                    href={`/clients/${row.id}`}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#131617] px-4 py-3 transition hover:border-[#12E6DF]/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {row.name}
                      </p>
                      <p className="truncate text-xs text-zinc-400">
                        {row.daysTracked} hari tercatat ·{" "}
                        {formatNumber(row.avgSteps)} langkah/hari
                      </p>
                    </div>
                    <ComplianceStatusBadge
                      status={row.status}
                      value={row.completionRate}
                    />
                  </Link>
                ))}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Ringkasan per Klien</CardTitle>
                <CardDescription>
                  Detail kepatuhan, langkah harian, dan perubahan berat badan 30 hari.
                </CardDescription>
              </div>
              <Badge variant="neutral">{rows.length} klien</Badge>
            </CardHeader>

            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.08] text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      <th className="py-3 pr-4">Klien</th>
                      <th className="px-4 py-3">Kepatuhan</th>
                      <th className="px-4 py-3">Hari Tercatat</th>
                      <th className="px-4 py-3">Rata-rata Langkah</th>
                      <th className="py-3 pl-4 text-right">Perubahan Berat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {rows.map((row) => (
                      <tr key={row.id} className="transition-colors hover:bg-white/[0.02]">
                        <td className="py-3.5 pr-4">
                          <Link
                            href={`/clients/${row.id}`}
                            className="font-semibold text-white transition hover:text-[#12E6DF]"
                          >
                            {row.name}
                          </Link>
                          <div className="mt-0.5 flex items-center gap-2 text-xs text-zinc-500">
                            <span>{row.email}</span>
                            <span>·</span>
                            <Link
                              href={`/client-progress?clientId=${row.id}`}
                              className="text-[#12E6DF] hover:underline"
                            >
                              Lihat progres
                            </Link>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="space-y-1.5">
                            <ComplianceBar value={row.completionRate} />
                            <ComplianceStatusBadge
                              status={row.status}
                              value={row.completionRate}
                            />
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-zinc-300 tabular-nums">
                          {formatNumber(row.daysTracked)} hari
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-zinc-300 tabular-nums">
                          {formatNumber(row.avgSteps)}
                        </td>
                        <td className="py-3.5 pl-4 text-right font-mono text-xs font-semibold tabular-nums text-zinc-200">
                          {formatWeightChange(row.weightChange)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
