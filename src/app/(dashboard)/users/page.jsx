import { redirect } from "next/navigation";
import { ShieldCheck, Users } from "lucide-react";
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

export const metadata = {
  title: "Daftar Pengguna | FlowFits",
};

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

function roleBadgeVariant(role) {
  const upper = String(role || "").toUpperCase();
  if (upper === "ADMIN") return "warning";
  if (upper === "TRAINER") return "primary";
  return "neutral";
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
    if (err.status === 403) {
      redirect("/clients");
    }

    error = err.message || "Gagal mengambil daftar pengguna.";
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#12E6DF]">
          ADMINISTRASI
        </p>
        <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Daftar Pengguna
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Daftar seluruh akun klien, trainer, dan admin yang terdaftar di FlowFits.
        </p>
      </div>

      <Card aria-live="polite">
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#12E6DF]/12 text-[#12E6DF]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <CardTitle>Akun Terdaftar</CardTitle>
              <CardDescription>
                Halaman ini hanya dapat diakses oleh role ADMIN.
              </CardDescription>
            </div>
          </div>
          <Badge variant="primary">{users.length} pengguna</Badge>
        </CardHeader>

        <CardContent>
          {error ? (
            <div className="rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-200">
              {error}
            </div>
          ) : users.length === 0 ? (
            <EmptyState
              icon={Users}
              title="Belum Ada Data Pengguna"
              description="Daftar akun akan muncul setelah pengguna terdaftar di backend."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/[0.08] text-xs uppercase tracking-wider text-zinc-500">
                    <th className="pb-3 pr-4 font-semibold">Nama</th>
                    <th className="pb-3 pr-4 font-semibold">Email</th>
                    <th className="pb-3 pr-4 font-semibold">Role</th>
                    <th className="pb-3 font-semibold">Dibuat</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/[0.06]">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-white/[0.02]">
                      <td className="py-3.5 pr-4 font-semibold text-white">
                        {user.fullName ?? user.full_name ?? "-"}
                      </td>
                      <td className="py-3.5 pr-4 text-zinc-300">
                        {user.email ?? "-"}
                      </td>
                      <td className="py-3.5 pr-4">
                        <Badge variant={roleBadgeVariant(user.role)}>
                          {user.role ?? "-"}
                        </Badge>
                      </td>
                      <td className="py-3.5 font-mono text-xs text-zinc-400">
                        {formatDate(user.createdAt ?? user.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
