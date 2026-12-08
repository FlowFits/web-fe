import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Search, Users } from "lucide-react";
import { serverGet } from "../../../lib/server-api";
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../components/ui";
import { EmptyState } from "../../../components/empty-state";
import ClientInviteManager from "./client-invite-manager";

export const metadata = {
  title: "Daftar Klien | FlowFits",
};

function statusBadge(status) {
  if (status === "green") return { variant: "success", label: "On Track" };
  if (status === "yellow") return { variant: "warning", label: "Perlu Pantauan" };
  if (status === "red") return { variant: "danger", label: "Butuh Perhatian" };
  return { variant: "neutral", label: "Aktif" };
}

export default async function ClientsPage({ searchParams }) {
  const resolvedParams = await searchParams;
  const searchQuery = String(resolvedParams?.q ?? "").trim();
  const normalizedQuery = searchQuery.toLowerCase();

  let clients = [];
  let error = "";

  try {
    const response = await serverGet("/trainer/clients");
    clients = response?.data?.clients ?? [];
  } catch (err) {
    if (err.status === 401) {
      redirect("/login");
    }

    if (err.status === 403) {
      error = "Anda tidak memiliki akses untuk melihat daftar klien.";
    } else {
      error = err.message || "Gagal memuat data klien.";
    }
  }

  const filteredClients = normalizedQuery
    ? clients.filter((client) => {
        const name = String(client.client_name ?? "").toLowerCase();
        const email = String(client.client_email ?? "").toLowerCase();
        return (
          name.includes(normalizedQuery) || email.includes(normalizedQuery)
        );
      })
    : clients;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#12E6DF]">
            MANAJEMEN KLIEN
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Semua Klien Binaan
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Kelola klien aktif, bagikan kode coach, dan tinjau permintaan koneksi masuk.
          </p>
        </div>

        <ClientInviteManager />
      </div>

      {/* Search banner */}
      {searchQuery && !error && (
        <Card className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-sm">
          <div className="flex items-center gap-2 text-zinc-300">
            <Search className="h-4 w-4 text-[#12E6DF]" aria-hidden="true" />
            <span>
              Menampilkan{" "}
              <strong className="text-white">{filteredClients.length}</strong>{" "}
              hasil untuk{" "}
              <strong className="text-[#12E6DF]">
                &quot;{searchQuery}&quot;
              </strong>
            </span>
          </div>
          <Link
            href="/clients"
            className="text-xs font-semibold text-[#12E6DF] hover:underline"
          >
            Reset pencarian
          </Link>
        </Card>
      )}

      {/* Client list */}
      <Card aria-live="polite">
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#12E6DF]/12 text-[#12E6DF]">
              <Users className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <CardTitle>Daftar Klien Aktif</CardTitle>
              <CardDescription>
                Pilih klien untuk melihat profil kesehatan, jadwal latihan, dan progres 30 hari.
              </CardDescription>
            </div>
          </div>
          <Badge variant="primary">{filteredClients.length} klien</Badge>
        </CardHeader>

        <CardContent>
          {error ? (
            <div className="rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-200">
              {error}
            </div>
          ) : clients.length === 0 ? (
            <EmptyState
              icon={Users}
              title="Belum Ada Klien Binaan"
              description='Gunakan tombol "Undang Klien" atau bagikan Kode Coach di atas untuk mulai membina klien.'
            />
          ) : filteredClients.length === 0 ? (
            <div className="py-6 text-center">
              <EmptyState
                icon={Search}
                title="Klien Tidak Ditemukan"
                description={`Tidak ada klien yang cocok dengan pencarian "${searchQuery}".`}
              />
              <Link
                href="/clients"
                className="mt-4 inline-flex h-10 items-center justify-center rounded-xl bg-[#12E6DF] px-4 text-xs font-bold text-[#0A1011] transition hover:bg-[#52EFEA]"
              >
                Lihat Semua Klien
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {filteredClients.map((client) => {
                const clientId = client.client_id ?? client.id;
                const clientName =
                  client.client_name || client.client_email || "Klien";
                const initials = clientName.slice(0, 2).toUpperCase();
                const rate = client.stats?.completionRate;
                const badge = statusBadge(client.stats?.status);

                return (
                  <div
                    key={clientId}
                    className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#131617] p-4 transition hover:border-[#12E6DF]/35"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#12E6DF]/12 text-xs font-extrabold text-[#12E6DF]">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate font-semibold text-white">
                            {clientName}
                          </p>
                          <Badge variant={badge.variant}>{badge.label}</Badge>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-zinc-400">
                          {client.client_email}
                        </p>
                        {typeof rate === "number" && (
                          <p className="mt-1 font-mono text-[11px] text-zinc-500">
                            Kepatuhan 7 hari: {rate}%
                          </p>
                        )}
                      </div>
                    </div>

                    {clientId && (
                      <Link
                        href={`/clients/${clientId}`}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/10 bg-[#181B1D] px-3 py-2 text-xs font-semibold text-[#12E6DF] transition hover:border-[#12E6DF]/40 hover:bg-[#12E6DF]/10"
                      >
                        <span>Detail</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
