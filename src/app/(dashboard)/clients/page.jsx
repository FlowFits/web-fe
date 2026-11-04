import Link from "next/link";
import { redirect } from "next/navigation";
import { serverGet } from "../../../lib/server-api";
import ClientInviteManager from "./client-invite-manager";

export default async function ClientsPage() {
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

        {!error && clients.length > 0 && (
          <ul className="client-cards">
            {clients.map((client) => {
              const clientId = client.id ?? client.client_id;
              const clientName =
                client.client_name || client.client_email || "Klien";

              return (
                <li
                  key={clientId}
                  className="panel"
                >
                  <div>
                    <p className="font-semibold">{clientName}</p>
                    <p className="text-sm text-gray-400">
                      {client.client_email}
                    </p>
                  </div>

                  {clientId && (
                    <Link
                      href={`/clients/${clientId}`}
                      className="text-sm font-semibold"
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
