import { redirect } from "next/navigation";
import Link from "next/link";
import { Utensils } from "lucide-react";
import { serverGet } from "../../../lib/server-api";
import { Card, CardContent } from "../../../components/ui";
import { EmptyState } from "../../../components/empty-state";
import NutritionClientView from "./nutrition-client-view";

export const metadata = {
  title: "Nutrisi dan makro | FlowFits",
};

export default async function NutritionPlansPage() {
  let clients = [];
  let error = "";

  try {
    const response = await serverGet("/trainer/clients");
    clients = response?.data?.clients ?? [];
  } catch (err) {
    if (err.status === 401) {
      redirect("/login");
    }
    error = err.message || "Gagal memuat daftar klien.";
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-[#12E6DF]">
          Nutrisi dan makro
        </p>
        <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Nutrisi dan makro
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Pantau target dan realisasi makronutrien klien (Kalori, Protein, Karbohidrat, Lemak) serta kelola makanan kustom harian.
        </p>
      </div>

      {error ? (
        <Card>
          <CardContent className="p-6">
            <div role="alert" className="rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-200">
              {error}
            </div>
          </CardContent>
        </Card>
      ) : clients.length === 0 ? (
        <Card>
          <CardContent className="p-8">
            <EmptyState
              icon={Utensils}
              title="Belum ada klien binaan"
              description="Tambahkan atau undang klien di halaman Klien untuk mulai mengelola rencana nutrisi dan makro harian."
              action={
                <Link
                  href="/clients"
                  className="inline-flex items-center rounded-lg bg-[#12E6DF] px-4 py-2 text-xs font-semibold text-[#0A1011] hover:bg-[#52EFEA]"
                >
                  Buka halaman klien
                </Link>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <NutritionClientView clients={clients} />
      )}
    </div>
  );
}
