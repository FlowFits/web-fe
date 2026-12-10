import { redirect } from "next/navigation";
import Link from "next/link";
import { serverGet } from "../../../lib/server-api";
import { CalendarDays, Footprints, TrendingUp, Users, Weight } from "lucide-react";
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
import { ClientProgressSelector, ProgressAreaChart } from "./progress-charts";

export const metadata = {
  title: "Progres klien | FlowFits",
};

function formatNumber(value, decimals = 0) {
  return Number(value ?? 0).toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function formatDate(value) {
  if (!value) return "-";
  const raw =
    value instanceof Date
      ? value.toISOString().slice(0, 10)
      : String(value).slice(0, 10);
  const date = new Date(`${raw}T00:00:00`);
  if (Number.isNaN(date.getTime())) return raw;
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function normalizeHistory(history, valueKeys) {
  if (!Array.isArray(history)) return [];
  return history
    .map((item) => {
      const valueKey = valueKeys.find(
        (key) => item[key] !== undefined && item[key] !== null
      );
      return {
        date: item.log_date ?? item.logDate,
        value: Number(valueKey ? item[valueKey] : NaN),
      };
    })
    .filter((item) => item.date && Number.isFinite(item.value));
}

export default async function ClientProgressPage({ searchParams }) {
  const params = await searchParams;
  const requestedClientId = params?.clientId;

  let clients = [];
  let clientsError = "";

  try {
    const response = await serverGet("/trainer/clients");
    clients = response?.data?.clients ?? [];
  } catch (error) {
    if (error.status === 401) {
      redirect("/login");
    }
    clientsError =
      error.status === 403
        ? "Hanya trainer yang dapat melihat perkembangan klien."
        : error.message || "Gagal mengambil daftar klien.";
  }

  const selectedClient =
    clients.find(
      (client) =>
        String(client.client_id ?? client.id) === String(requestedClientId)
    ) ?? clients[0];

  const selectedClientId = selectedClient
    ? String(selectedClient.client_id ?? selectedClient.id)
    : null;

  let stats = null;
  let statsError = "";

  if (selectedClientId) {
    try {
      const response = await serverGet(
        `/clients/${encodeURIComponent(selectedClientId)}/stats?days=30`
      );
      stats = response?.data?.stats ?? null;
    } catch (error) {
      if (error.status === 401) {
        redirect("/login");
      }
      statsError = error.message || "Gagal mengambil statistik klien.";
    }
  }

  const weightHistory = normalizeHistory(stats?.weightHistory, [
    "logged_weight",
    "loggedWeight",
  ]);
  const stepHistory = normalizeHistory(stats?.stepHistory, [
    "step_count",
    "stepCount",
  ]);

  const latestWeight = weightHistory.at(-1)?.value;
  const totalSteps =
    stats?.totalSteps ??
    stepHistory.reduce((sum, item) => sum + item.value, 0);
  const averageSteps =
    stats?.avgSteps ??
    (stepHistory.length ? Math.round(totalSteps / stepHistory.length) : 0);
  const daysTracked = stats?.daysTracked ?? stepHistory.length;

  const combinedDates = [
    ...new Set([
      ...weightHistory.map((item) => String(item.date).slice(0, 10)),
      ...stepHistory.map((item) => String(item.date).slice(0, 10)),
    ]),
  ].sort((a, b) => b.localeCompare(a));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[#12E6DF]">
            Pemantauan progres
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Progres Klien
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-zinc-400">
            Pantau tren berat badan dan aktivitas langkah harian klien selama 30 hari terakhir.
          </p>
        </div>

        <ClientProgressSelector
          clients={clients}
          selectedClientId={selectedClientId}
        />
      </div>

      {selectedClient && (
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <span>Menampilkan data untuk</span>
          <Badge variant="primary" dot>
            {selectedClient.client_name || selectedClient.client_email}
          </Badge>
          <span>· 30 hari terakhir</span>
        </div>
      )}

      {clientsError && (
        <Card accent="danger" className="p-6 text-center">
          <h2 className="font-semibold text-red-300">Gagal memuat klien</h2>
          <p className="mt-1 text-sm text-zinc-400">{clientsError}</p>
        </Card>
      )}

      {!clientsError && clients.length === 0 && (
        <EmptyState
          icon={Users}
          title="Belum ada klien"
          description="Tambahkan klien terlebih dahulu untuk memantau grafik berat badan dan langkah harian."
          action={
            <Link
              href="/clients"
              className="inline-flex items-center rounded-lg bg-[#12E6DF] px-4 py-2 text-xs font-semibold text-[#0A1011] hover:bg-[#52EFEA]"
            >
              Buka halaman klien
            </Link>
          }
        />
      )}

      {selectedClient && (
        <>
          {statsError ? (
            <Card accent="danger" className="p-6 text-center">
              <h2 className="font-semibold text-red-300">Gagal memuat progres</h2>
              <p className="mt-1 text-sm text-zinc-400">{statsError}</p>
            </Card>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                  label="Berat Terakhir"
                  value={
                    latestWeight !== undefined
                      ? `${formatNumber(latestWeight, 1)} kg`
                      : "-"
                  }
                  subtext="Pengukuran terbaru"
                  icon={Weight}
                  tone="primary"
                  accent="primary"
                />
                <StatCard
                  label="Total Langkah"
                  value={formatNumber(totalSteps)}
                  subtext="Akumulasi 30 hari terakhir"
                  icon={Footprints}
                  tone="info"
                />
                <StatCard
                  label="Rata-rata Langkah"
                  value={formatNumber(averageSteps)}
                  subtext="Per hari tercatat"
                  icon={TrendingUp}
                  tone="success"
                />
                <StatCard
                  label="Hari Tercatat"
                  value={formatNumber(daysTracked)}
                  subtext="Total hari aktif dicatat"
                  icon={CalendarDays}
                  tone="warning"
                />
              </div>

              {/* Interactive Recharts Area Charts */}
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <ProgressAreaChart
                  title="Tren berat badan"
                  description="Catatan berat badan dalam 30 hari terakhir."
                  data={weightHistory}
                  color="#12E6DF"
                  unit="kg"
                  decimals={1}
                  gradientId="weightGradient"
                />
                <ProgressAreaChart
                  title="Langkah harian"
                  description="Jumlah langkah harian yang tercatat dari pedometer."
                  data={stepHistory}
                  color="#568FEB"
                  unit="langkah"
                  decimals={0}
                  gradientId="stepsGradient"
                />
              </div>

              {/* Daily History Table */}
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>Riwayat aktivitas harian</CardTitle>
                    <CardDescription>
                      Catatan detail berat badan dan langkah harian klien.
                    </CardDescription>
                  </div>
                  <Badge variant="neutral">{combinedDates.length} catatan</Badge>
                </CardHeader>

                <CardContent>
                  {combinedDates.length === 0 ? (
                    <EmptyState
                      title="Belum ada catatan harian"
                      description="Data akan muncul setelah klien mencatat berat badan atau langkah di aplikasi mobile."
                    />
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-sm">
                        <thead>
                          <tr className="border-b border-white/[0.08] text-xs font-semibold text-zinc-400">
                            <th className="py-3 pr-4">Tanggal</th>
                            <th className="px-4 py-3">Berat badan (kg)</th>
                            <th className="py-3 pl-4 text-right">Langkah</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.06]">
                          {combinedDates.map((date) => {
                            const weight = weightHistory.find(
                              (item) => String(item.date).slice(0, 10) === date
                            );
                            const steps = stepHistory.find(
                              (item) => String(item.date).slice(0, 10) === date
                            );

                            return (
                              <tr
                                key={date}
                                className="transition-colors hover:bg-white/[0.02]"
                              >
                                <td className="py-3 pr-4 font-medium text-white">
                                  {formatDate(date)}
                                </td>
                                <td className="px-4 py-3 font-mono text-xs text-[#12E6DF] tabular-nums">
                                  {weight ? `${formatNumber(weight.value, 1)} kg` : "-"}
                                </td>
                                <td className="py-3 pl-4 text-right font-mono text-xs text-zinc-300 tabular-nums">
                                  {steps ? formatNumber(steps.value) : "-"}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </>
      )}
    </div>
  );
}
