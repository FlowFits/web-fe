import Link from "next/link";
import { redirect } from "next/navigation";
import { serverGet } from "../../../lib/server-api";
import ClientInviteManager from "./client-invite-manager";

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
        return name.includes(normalizedQuery) || email.includes(normalizedQuery);
      })
    : clients;

  return (
    <>
      <section className="page-heading flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">KLIEN</p>
          <h1>Semua klien</h1>
          <p>Daftar klien yang sedang Anda bina.</p>
        </div>

        <ClientInviteManager />
      </section>

      {searchQuery && !error && (
        <section className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#1c2021] px-4 py-3 text-sm">
          <p className="text-gray-300">
            Menampilkan <strong className="text-white">{filteredClients.length}</strong> hasil untuk{" "}
            <strong className="text-[#12e6df]">&quot;{searchQuery}&quot;</strong>
          </p>
          <Link href="/clients" className="text-xs font-semibold text-[#12e6df] hover:underline">
            Reset pencarian
          </Link>
        </section>
      )}

      <section className="panel client-list" aria-live="polite">
        {error && (
          <div className="state-card">
            <h2>Gagal memuat</h2>
            <p>{error}</p>
          </div>
        )}

        {!error && clients.length === 0 && (
          <div className="state-card">
            <h2>Belum ada klien</h2>
            <p>Gunakan tombol &quot;+ Undang Klien&quot; di atas untuk menambahkan klien ke daftar binaan Anda.</p>
          </div>
        )}

        {!error && clients.length > 0 && filteredClients.length === 0 && (
          <div className="state-card">
            <h2>Klien tidak ditemukan</h2>
            <p>
              Tidak ada klien yang cocok dengan pencarian &quot;{searchQuery}&quot;.
            </p>
            <Link href="/clients" className="button button-primary mt-4 inline-flex">
              Lihat semua klien
            </Link>
          </div>
        )}

        {!error && filteredClients.length > 0 && (
          <ul className="client-cards">
            {filteredClients.map((client) => {
              const clientId = client.client_id ?? client.id;
              const clientName =
                client.client_name || client.client_email || "Klien";

              return (
                <li
                  key={clientId}
                  className="panel"
                >
                  <div>
                    <p className="font-semibold text-white">{clientName}</p>
                    <p className="text-sm text-gray-400">
                      {client.client_email}
                    </p>
                  </div>

                  {clientId && (
                    <Link
                      href={`/clients/${clientId}`}
                      className="text-sm font-semibold text-[#12e6df] hover:underline"
                    >
                      Lihat detail →
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
