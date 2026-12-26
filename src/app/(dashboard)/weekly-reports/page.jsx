import { redirect } from "next/navigation";
import { serverGet } from "../../../lib/server-api";
import { WeeklyReportsManager } from "./weekly-reports-manager";

export const metadata = {
  title: "Weekly Reports | FlowFits Admin",
};

export default async function AdminWeeklyReportsPage() {
  let reports = [];
  let clients = [];
  let weeklyPlans = [];
  let error = "";

  try {
    const [reportsRes, clientsRes, plansRes] = await Promise.all([
      serverGet("/weekly-reports?limit=50"),
      serverGet("/users?role=CLIENT&limit=200"),
      serverGet("/weekly-plans?limit=50"),
    ]);
    reports = reportsRes?.data?.reports ?? reportsRes?.data?.weeklyReports ?? [];
    clients = clientsRes?.data?.users ?? [];
    weeklyPlans = plansRes?.data?.weeklyPlans ?? [];
  } catch (err) {
    if (err.status === 401) {
      redirect("/login");
    }
    if (err.status === 403) {
      redirect("/dashboard");
    }
    error = err.message || "Gagal memuat data weekly reports.";
  }

  return (
    <WeeklyReportsManager
      initialReports={reports}
      clients={clients}
      weeklyPlans={weeklyPlans}
      initialError={error}
    />
  );
}
