import { redirect } from "next/navigation";
import { serverGet } from "../../../lib/server-api";

function formatDate(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default async function UsersPage() {
  let users = [];
  let error = "";

  try {
    const response = await serverGet("/users");
    users = response?.data?.users ?? [];
  } catch (err) {
    if (err.status === 401) {
      redirect("/login");
    }

    error =
      err.status === 403
        ? "Kamu tidak memiliki akses untuk melihat daftar pengguna."
        : err.message || "Gagal mengambil daftar pengguna.";
  }

  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">PENGGUNA</p>
          <h1>Daftar Pengguna</h1>
          <p>Daftar akun klien dan trainer yang terdaftar di FlowFits.</p>
        </div>
      </section>

      <section className="panel" aria-live="polite">
        {error && (
          <div className="state-card">
            <h2>Gagal memuat</h2>
            <p>{error}</p>
          </div>
        )}

        {!error && users.length === 0 && (
          <div className="state-card">
            <h2>Belum Ada Data Pengguna</h2>
            <p>
              Daftar akun akan muncul setelah pengguna terdaftar
              di backend.
            </p>
          </div>
        )}

        {!error && users.length > 0 && (
          <div className="table-wrapper">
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
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      {user.fullName ??
                        user.full_name ??
                        "-"}
                    </td>

                    <td>{user.email ?? "-"}</td>

                    <td>
                      <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold">
                        {user.role ?? "-"}
                      </span>
                    </td>

                    <td>
                      {formatDate(
                        user.createdAt ?? user.created_at
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}