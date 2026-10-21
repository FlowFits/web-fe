"use client";

import { useEffect, useState } from "react";
import { api, useUser } from "../../../lib/api";

export default function ClientsPage() {
  const user = useUser();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      await Promise.resolve();
      if (cancelled) return;
      if (!user?.id) {
        setError("User tidak ditemukan. Silakan login ulang.");
        setLoading(false);
        return;
      }
      try {
        const res = await api(`/trainer/clients?trainerId=${user.id}`);
        if (!cancelled) setClients(res.data.clients || []);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [user]);

  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">KLIEN</p>
          <h1>Semua klien</h1>
          <p>Daftar klien akan tampil di sini setelah data tersedia.</p>
        </div>
      </section>
      <section className="panel client-list" aria-live="polite">
        {loading && <div className="state-card"><h2>Memuat...</h2></div>}
        {!loading && error && <div className="state-card"><h2>Gagal memuat</h2><p>{error}</p></div>}
        {!loading && !error && clients.length === 0 && (
          <div className="state-card">
            <h2>Belum ada klien</h2>
            <p>Klien yang terdaftar akan muncul di halaman ini.</p>
          </div>
        )}
        {!loading && !error && clients.length > 0 && (
          <ul className="client-cards">
            {clients.map((c) => (
              <li key={c.id ?? c.client_id} className="panel">
                <p className="font-semibold">{c.full_name || c.email || c.client_id}</p>
                <p className="text-sm text-gray-400">{c.email}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
