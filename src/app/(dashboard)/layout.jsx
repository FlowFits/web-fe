import { redirect } from "next/navigation";
import { DashboardShell } from "../../components/dashboard-shell";
import { serverGet } from "../../lib/server-api";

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

  // Pastikan hanya TRAINER atau ADMIN yang dapat mengakses dashboard web.
  if (!user || (user.role !== "TRAINER" && user.role !== "ADMIN")) {
    redirect("/login");
  }

  return <DashboardShell initialUser={user}>{children}</DashboardShell>;
}
