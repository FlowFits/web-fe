import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  ClipboardList,
  Dumbbell,
  LineChart,
  Sparkles,
  TrendingUp,
  Users,
  Utensils,
} from "lucide-react";
import { serverGet } from "../../../lib/server-api";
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
import { ComplianceBar } from "../../../features/analytics/analytics-chart";

const statusBadgeVariant = {
  green: "success",
  yellow: "warning",
  red: "danger",
};

const statusLabel = {
  green: "Aktif",
  yellow: "Perlu Pantau",
  red: "Perlu Perhatian",
};

export default async function DashboardPage() {
  let clients = [];
  let draftPlans = [];
  let error = "";

  try {
    const [clientsResponse, plansResponse] = await Promise.all([
      serverGet("/trainer/clients"),
      serverGet("/weekly-plans"),
    ]);

    clients = clientsResponse?.data?.clients ?? [];
    const plans = plansResponse?.data?.weeklyPlans ?? [];

    draftPlans = plans.filter((plan) => {
      const status = String(plan.status || "").toUpperCase();
      const reviewState = String(
        plan.review_state || plan.reviewState || ""
      ).toUpperCase();
      return (
        status === "DRAFT" ||
        reviewState === "PENDING_REVIEW" ||
        reviewState === "AI_PUBLISHED_PENDING_EDIT"
      );
    });
  } catch (err) {
    if (err.status === 401) {
      redirect("/login");
    }
    error = err.message || "Gagal memuat data dashboard.";
  }

  const totalClients = clients.length;
  const getRate = (client) => Number(client.stats?.completionRate ?? 0);

  const avgRate = totalClients
    ? Math.round(
        clients.reduce((sum, client) => sum + getRate(client), 0) / totalClients
      )
    : 0;

  const needsAttention = clients.filter(
    (client) => client.stats?.status !== "green"
  ).length;

  const highest = clients.reduce(
    (best, client) => (!best || getRate(client) > getRate(best) ? client : best),
    null
  );

  const lowestReview = clients
    .filter((client) => client.stats?.status !== "green")
    .reduce(
      (worst, client) =>
        !worst || getRate(client) < getRate(worst) ? client : worst,
      null
    );

  if (error) {
    return (
      <Card accent="danger" className="p-8 text-center">
        <p className="font-semibold text-red-300">Gagal memuat dashboard</p>
        <p className="mt-1 text-sm text-zinc-400">{error}</p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#12E6DF]">
            RINGKASAN STUDIO
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Ringkasan Klien &amp; Pemantauan Kepatuhan
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-zinc-400">
            Pantau aktivitas klien, tingkat kepatuhan latihan, dan status plan AI
            mingguan dalam satu tampilan terpadu.
          </p>
        </div>

        <Link
          href="/ai-plan-reviewer"
          className="inline-flex items-center gap-2 rounded-xl bg-[#12E6DF] px-4 py-2.5 text-sm font-semibold text-[#0A1011] shadow-[0_0_20px_rgba(18,230,223,0.18)] transition hover:bg-[#52EFEA]"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>Review Plan AI</span>
        </Link>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Klien"
          value={String(totalClients)}
          subtext="Klien aktif terhubung"
          icon={Users}
          tone="primary"
          accent="primary"
        />
        <StatCard
          label="Rata-rata Kepatuhan"
          value={`${avgRate}%`}
          subtext="Akumulasi workout & nutrisi"
          icon={TrendingUp}
          tone="success"
        />
        <StatCard
          label="Perlu Perhatian"
          value={String(needsAttention)}
          subtext="Kepatuhan di bawah target"
          icon={AlertTriangle}
          tone={needsAttention > 0 ? "danger" : "success"}
          accent={needsAttention > 0 ? "danger" : "none"}
        />
        <StatCard
          label="Draf Plan AI"
          value={String(draftPlans.length)}
          subtext="Menunggu persetujuan trainer"
          icon={ClipboardList}
          tone="info"
        />
      </div>

      {/* Attention Notice */}
      {needsAttention > 0 && (
        <Card accent="danger" className="border-red-500/20 bg-red-500/[0.05] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-red-300">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-red-200">
                  Klien Membutuhkan Perhatian Segera
                </h2>
                <p className="mt-0.5 text-xs text-zinc-400 leading-relaxed">
                  Terdapat {needsAttention} klien dengan kepatuhan di bawah 80%. Tinjau
                  progres harian mereka dan sesuaikan program bila diperlukan.
                </p>
              </div>
            </div>

            <Link
              href="/analytics"
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-400/30 bg-red-500/10 px-3.5 py-2 text-xs font-semibold text-red-200 transition hover:bg-red-500/20"
            >
              <span>Lihat Analitik</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </Card>
      )}

      {/* Client Compliance Table */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Kepatuhan Klien</CardTitle>
            <CardDescription>
              Daftar klien binaan beserta konsistensi catatan 7 hari terakhir.
            </CardDescription>
          </div>
          <Badge variant="primary" dot>
            {totalClients} klien
          </Badge>
        </CardHeader>

        <CardContent>
          {totalClients === 0 ? (
            <EmptyState
              icon={Users}
              title="Belum Ada Klien Terhubung"
              description="Undang klien melalui menu Klien untuk mulai memantau kepatuhan dan progres harian di sini."
              action={
                <Link
                  href="/clients"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#12E6DF] px-4 py-2 text-xs font-semibold text-[#0A1011] hover:bg-[#52EFEA]"
                >
                  Kelola Klien
                </Link>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-white/[0.08] text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    <th className="py-3 pr-4">Klien</th>
                    <th className="px-4 py-3">Hari Tercatat</th>
                    <th className="px-4 py-3">Kepatuhan</th>
                    <th className="py-3 pl-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {clients.map((client) => {
                    const rate = getRate(client);
                    const status = client.stats?.status || "red";
                    const clientId = client.client_id ?? client.id;
                    const clientName =
                      client.client_name || client.client_email || "Klien";

                    return (
                      <tr
                        key={clientId}
                        className="transition-colors hover:bg-white/[0.02]"
                      >
                        <td className="py-3.5 pr-4">
                          <div className="flex flex-col">
                            {clientId ? (
                              <Link
                                href={`/clients/${clientId}`}
                                className="font-semibold text-white transition hover:text-[#12E6DF]"
                              >
                                {clientName}
                              </Link>
                            ) : (
                              <span className="font-semibold text-white">
                                {clientName}
                              </span>
                            )}
                            <span className="text-xs text-zinc-500">
                              {client.client_email}
                            </span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-zinc-300 tabular-nums">
                          {client.stats?.daysTracked ?? 0} / 7 hari
                        </td>
                        <td className="px-4 py-3.5">
                          <ComplianceBar value={rate} />
                        </td>
                        <td className="whitespace-nowrap py-3.5 pl-4 text-right">
                          <Badge
                            variant={statusBadgeVariant[status] || "danger"}
                            dot
                          >
                            {statusLabel[status] || "Perlu Perhatian"}
                          </Badge>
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

      {/* AI Drafts & Quick Shortcuts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Draf Program AI</CardTitle>
              <CardDescription>
                Program mingguan hasil AI yang menunggu tinjauan Anda.
              </CardDescription>
            </div>
            <Link
              href="/ai-plan-reviewer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#12E6DF] hover:underline"
            >
              <span>Buka Reviewer</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>

          <CardContent>
            {draftPlans.length === 0 ? (
              <EmptyState
                icon={Sparkles}
                title="Semua Program Sudah Ditinjau"
                description="Tidak ada draf program AI yang tertunda saat ini."
              />
            ) : (
              <ul className="space-y-2.5">
                {draftPlans.slice(0, 5).map((plan) => (
                  <li key={plan.id}>
                    <Link
                      href="/ai-plan-reviewer"
                      className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#131617] p-3.5 transition hover:border-[#12E6DF]/35"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-white">
                          Minggu {plan.weekNumber ?? plan.week_number ?? "-"}{" "}
                          {plan.client_name ? `· ${plan.client_name}` : ""}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-zinc-400">
                          {String(plan.startDate ?? plan.start_date ?? "-").slice(0, 10)}{" "}
                          → {String(plan.endDate ?? plan.end_date ?? "-").slice(0, 10)}
                        </p>
                      </div>
                      <Badge variant="warning">{plan.status || "DRAFT"}</Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Pintasan Cepat Trainer</CardTitle>
              <CardDescription>
                Akses langsung ke modul manajemen program &amp; pemantauan klien.
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                {
                  href: "/ai-plan-reviewer",
                  title: "Review Plan AI",
                  desc: "Susun, ubah, dan publikasikan program mingguan.",
                  Icon: Sparkles,
                },
                {
                  href: "/nutrition-plans",
                  title: "Nutrisi & Makro",
                  desc: "Pantau asupan harian dan catat makanan kustom klien.",
                  Icon: Utensils,
                },
                {
                  href: "/client-progress",
                  title: "Progres Klien",
                  desc: "Lihat grafik berat badan dan langkah harian.",
                  Icon: LineChart,
                },
                {
                  href: "/workout-library",
                  title: "Katalog Latihan",
                  desc: "Jelajahi referensi gerakan sesuai level & alat.",
                  Icon: Dumbbell,
                },
              ].map(({ href, title, desc, Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="group rounded-xl border border-white/[0.08] bg-[#131617] p-4 transition-all hover:border-[#12E6DF]/40 hover:bg-[#171B1C]"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#12E6DF]/12 text-[#12E6DF] transition-transform group-hover:scale-105">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-white">{title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                    {desc}
                  </p>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Compliance Insights */}
      {totalClients > 0 && (
        <Card variant="glow">
          <CardHeader>
            <div>
              <CardTitle>Sorotan Kepatuhan</CardTitle>
              <CardDescription>
                Ringkasan performa terbaik dan klien prioritas minggu ini.
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-white/[0.07] bg-[#131617] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Kepatuhan Tertinggi
                </p>
                <p className="mt-2 text-base font-bold text-white">
                  {highest?.client_name || "-"}
                </p>
                <p className="mt-1 font-mono text-sm font-semibold text-[#12E6DF] tabular-nums">
                  {highest ? getRate(highest) : 0}% kepatuhan
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.07] bg-[#131617] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Prioritas Tinjauan
                </p>
                <p className="mt-2 text-base font-bold text-white">
                  {lowestReview?.client_name || "Tidak ada"}
                </p>
                <p className="mt-1 text-sm font-medium text-amber-300">
                  {lowestReview
                    ? `${getRate(lowestReview)}% kepatuhan`
                    : "Semua klien berada di jalur aman"}
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.07] bg-[#131617] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Rata-rata Studio
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-white tabular-nums">
                  {avgRate}%
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Dihitung dari {totalClients} klien aktif
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
