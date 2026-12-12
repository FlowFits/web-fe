import { redirect } from "next/navigation";
import { DashboardShell } from "../../components/dashboard-shell";
import { serverGet } from "../../lib/server-api";
import { ROLES, getDefaultRouteForRole, normalizeRole } from "../../lib/rbac";

export default async function DashboardLayout({ children }) {
  let user;

  try {
    const response = await serverGet("/auth/me");
    user = response?.data?.user;
  } catch (error) {
    if (error.status === 401 || error.status === 403) {
      redirect("/login");
    }

    throw error;
  }

  const role = normalizeRole(user?.role);

  // Pastikan hanya TRAINER atau ADMIN yang dapat mengakses dashboard web.
  if (!role) {
    redirect("/login");
  }

  if (role === ROLES.CLIENT) {
    redirect(getDefaultRouteForRole(role));
  }

  return <DashboardShell initialUser={user}>{children}</DashboardShell>;
}
