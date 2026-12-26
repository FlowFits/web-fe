import { redirect } from "next/navigation";
import { serverGet } from "../../../lib/server-api";
import { UsersManager } from "./users-manager";

export const metadata = {
  title: "Manajemen Pengguna | FlowFits",
};

export default async function UsersPage() {
  let users = [];
  let total = null;
  let error = "";
  let currentUserId = null;

  try {
    const [meRes, usersRes] = await Promise.all([
      serverGet("/auth/me"),
      serverGet("/users?limit=20&offset=0"),
    ]);
    currentUserId = meRes?.data?.user?.id ?? null;
    users = usersRes?.data?.users ?? [];
    total =
      typeof usersRes?.data?.pagination?.total === "number"
        ? usersRes.data.pagination.total
        : typeof usersRes?.data?.total === "number"
        ? usersRes.data.total
        : null;
  } catch (err) {
    if (err.status === 401) {
      redirect("/login");
    }
    if (err.status === 403) {
      redirect("/dashboard");
    }
    error = err.message || "Gagal mengambil daftar pengguna.";
  }

  return (
    <UsersManager
      initialUsers={users}
      initialTotal={total}
      initialError={error}
      currentUserId={currentUserId}
    />
  );
}
