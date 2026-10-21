"use client";

import { useEffect, useState } from "react";
import { api } from "../../../lib/api";

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    api("/users")
      .then((res) => {
        if (!cancelled) setUsers(res.data.users || []);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">PENGGUNA</p>
          <h1>Daftar pengguna</h1>
          <p>Daftar akun klien dan trainer akan tampil di sini.</p>
        </div>
      </section>
      <section className="panel" aria-live="polite">
        {loading && <div className="state-card"><h2>Memuat...</h2></div>}
        {!loading && error && <div className="state-card"><h2>Gagal memuat</h2><p>{error}</p></div>}
        {!loading && !error && users.length === 0 && (
          <div className="state-card">
            <h2>Belum ada data pengguna</h2>
            <p>Daftar akun akan muncul setelah terdaftar di backend.</p>
          </div>
        )}
        {!loading && !error && users.length > 0 && (
          <table className="data-table">
            <thead>
              <tr>
                <th>Nama</th>
                <th>Email</th>
                <th>Role</th>
                <th>Dibuat</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.full_name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>{u.created_at ? new Date(u.created_at).toLocaleDateString("id-ID") : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
