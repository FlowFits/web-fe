import Link from "next/link";
import { redirect } from "next/navigation";
import { Activity, AlertTriangle, Footprints, Users } from "lucide-react";

import { loadAnalytics } from "../../../features/analytics/analytics-server";
import {
  ComplianceBar,
  ComplianceStatusBadge,
} from "../../../features/analytics/analytics-chart";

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

function MetricCard({ label, value, note, Icon }) {
  return (
    <article className="rounded-xl border border-white/10 bg-[var(--ff-surface)] p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-gray-400">{label}</p>
        <Icon className="icon text-[#12e6df]" />
      </div>
      <p className="my-3 text-2xl font-bold">{value}</p>
      <p className="text-xs text-gray-500">{note}</p>
    </article>
  );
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
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">ANALITIK</p>
          <h1>Analitik Klien</h1>
          <p>
            Ringkasan kepatuhan, aktivitas langkah, dan perubahan berat badan
            seluruh klien dalam 30 hari terakhir.
          </p>
        </div>
      </section>

      {error && (
        <section className="panel mb-6" aria-live="polite">
          <div className="state-card">
            <h2>Gagal memuat analitik</h2>
            <p>{error}</p>
          </div>
        </section>
      )}

      {!error && rows.length === 0 && (
        <section className="panel" aria-live="polite">
          <div className="state-card">
            <h2>Belum Ada Klien</h2>
            <p>
              Tambahkan klien terlebih dahulu agar data kepatuhan dan aktivitas
              bisa dianalisis.
            </p>
          </div>
        </section>
      )}

      {!error && rows.length > 0 && (
        <>
          <div className="metric-grid mb-6">
            <MetricCard
              label="Klien Aktif"
              value={formatNumber(summary?.totalClients)}
              note="Klien yang terhubung dengan akun trainer"
              Icon={Users}
            />
            <MetricCard
              label="Rata-rata Kepatuhan"
              value={`${formatNumber(summary?.averageCompliance)}%`}
              note="Workout & meal checklist 30 hari terakhir"
              Icon={Activity}
            />
            <MetricCard
              label="Rata-rata Langkah"
              value={formatNumber(summary?.averageSteps)}
              note="Per hari, dari data pedometer klien"
              Icon={Footprints}
            />
            <MetricCard
              label="Butuh Perhatian"
              value={formatNumber(summary?.needsAttention)}
              note="Kepatuhan di bawah 50%"
              Icon={AlertTriangle}
            />
          </div>

          {attention.length > 0 && (
            <section className="panel mb-6" style={{ padding: 20 }}>
              <div className="mb-4 flex items-center gap-2">
                <AlertTriangle className="icon text-amber-300" />
                <h2 className="text-lg font-bold">Perlu Perhatian</h2>
              </div>
              <div className="space-y-3">
                {attention.map((row) => (
                  <Link
                    key={row.id}
                    href={`/clients/${row.id}`}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 transition hover:border-[#12e6df]/40 hover:bg-white/[0.05]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {row.name}
                      </p>
                      <p className="truncate text-xs text-gray-400">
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
              </div>
            </section>
          )}

          <section className="panel rounded-xl p-4 md:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold">Ringkasan per Klien</h2>
                <p className="text-sm text-gray-400">
                  Kepatuhan, langkah, dan perubahan berat badan 30 hari.
                </p>
              </div>
              <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-gray-400">
                {rows.length} klien
              </span>
            </div>

            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Klien</th>
                    <th>Kepatuhan</th>
                    <th>Hari Tercatat</th>
                    <th>Rata-rata Langkah</th>
                    <th>Perubahan Berat</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <Link
                          href={`/clients/${row.id}`}
                          className="font-semibold text-white hover:text-[#12e6df] hover:underline"
                        >
                          {row.name}
                        </Link>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-gray-500">
                          <span>{row.email}</span>
                          <span>·</span>
                          <Link
                            href={`/client-progress?clientId=${row.id}`}
                            className="text-[#12e6df] hover:underline"
                          >
                            Lihat progres
                          </Link>
                        </div>
                      </td>
                      <td>
                        <div className="space-y-1">
                          <ComplianceBar value={row.completionRate} />
                          <ComplianceStatusBadge
                            status={row.status}
                            value={row.completionRate}
                          />
                        </div>
                      </td>
                      <td>{formatNumber(row.daysTracked)}</td>
                      <td>{formatNumber(row.avgSteps)}</td>
                      <td
                        className={
                          row.weightChange === null
                            ? "text-gray-500"
                            : "font-medium text-gray-200"
                        }
                      >
                        {formatWeightChange(row.weightChange)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </>
  );
}
