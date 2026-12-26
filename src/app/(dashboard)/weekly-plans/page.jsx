import { redirect } from "next/navigation";
import { serverGet } from "../../../lib/server-api";
import { WeeklyPlansManager } from "./weekly-plans-manager";

export const metadata = {
  title: "Weekly Plans | FlowFits Admin",
};

export default async function AdminWeeklyPlansPage() {
  let plans = [];
  let clients = [];
  let trainers = [];
  let error = "";

  try {
    const [plansRes, clientsRes, trainersRes] = await Promise.all([
      serverGet("/weekly-plans?limit=50"),
      serverGet("/users?role=CLIENT&limit=200"),
      serverGet("/users?role=TRAINER&limit=200"),
    ]);
    plans = plansRes?.data?.weeklyPlans ?? [];
    clients = clientsRes?.data?.users ?? [];
    trainers = trainersRes?.data?.users ?? [];
  } catch (err) {
    if (err.status === 401) {
      redirect("/login");
    }
    if (err.status === 403) {
      redirect("/dashboard");
    }
    error = err.message || "Gagal memuat data weekly plans.";
  }

  return (
    <WeeklyPlansManager
      initialPlans={plans}
      clients={clients}
      trainers={trainers}
      initialError={error}
    />
  );
}
