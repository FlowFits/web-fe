import { redirect } from "next/navigation";
import { serverGet } from "../../../lib/server-api";
import NutritionClientView from "./nutrition-client-view";

export const metadata = {
  title: "Nutrition & Macros | FlowFits",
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
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">NUTRITION &amp; MACROS</p>
          <h1>Nutrition &amp; Macro Tracking</h1>
          <p>
            Pantau target dan realisasi makronutrien klien (Kalori, Protein, Karbohidrat, Lemak) serta kelola makanan kustom harian.
          </p>
        </div>
      </section>

      {error ? (
        <section className="panel" aria-live="polite">
          <div className="state-card">
            <h2>Gagal memuat</h2>
            <p>{error}</p>
          </div>
        </section>
      ) : clients.length === 0 ? (
        <section className="panel" aria-live="polite">
          <div className="state-card">
            <h2>Belum ada klien binaan</h2>
            <p>Tambahkan atau undang klien di halaman Klien untuk mulai mengelola rencana nutrisi dan makro harian.</p>
          </div>
        </section>
      ) : (
        <NutritionClientView clients={clients} />
      )}
    </>
  );
}
