"use client";

import { useState, useEffect } from "react";
import {
  Utensils,
  PlusCircle,
  Trash2,
  CheckCircle2,
  Circle,
  Flame,
  Dumbbell,
  Wheat,
  Droplet,
  Calendar,
  AlertCircle,
} from "lucide-react";
import { Dialog } from "../../../components/dialog";
import { fetchToday, createCustomMeal, deleteCustomMeal } from "../../../lib/api";

export default function NutritionClientView({ clients = [] }) {
  const [selectedClientId, setSelectedClientId] = useState(
    clients.length > 0 ? (clients[0].client_id || clients[0].id) : ""
  );
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [todayData, setTodayData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Custom meal modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [formCategory, setFormCategory] = useState("LUNCH");
  const [formFoodName, setFormFoodName] = useState("");
  const [formPortion, setFormPortion] = useState("");
  const [formCalories, setFormCalories] = useState("350");
  const [formProtein, setFormProtein] = useState("25");
  const [formCarbs, setFormCarbs] = useState("40");
  const [formFats, setFormFats] = useState("10");
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (selectedClientId) {
      loadData(selectedClientId, date);
    }
  }, [selectedClientId, date]);

  async function loadData(clientId, targetDate) {
    setLoading(true);
    setError("");
    try {
      const res = await fetchToday(clientId, targetDate);
      setTodayData(res.data);
    } catch (err) {
      setError(err.message || "Gagal memuat rencana nutrisi.");
      setTodayData(null);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddCustomMeal(e) {
    e.preventDefault();
    if (!formFoodName.trim()) {
      setFormError("Nama makanan wajib diisi.");
      return;
    }

    setFormSubmitting(true);
    setFormError("");

    try {
      await createCustomMeal({
        clientId: selectedClientId,
        date,
        mealCategory: formCategory,
        foodName: formFoodName.trim(),
        portionDescription: formPortion.trim() || null,
        calories: Number(formCalories) || 0,
        protein: Number(formProtein) || 0,
        carbs: Number(formCarbs) || 0,
        fats: Number(formFats) || 0,
      });

      // Reset form & close modal
      setFormFoodName("");
      setFormPortion("");
      setIsModalOpen(false);
      // Reload today data
      await loadData(selectedClientId, date);
    } catch (err) {
      setFormError(err.message || "Gagal menyimpan custom meal.");
    } finally {
      setFormSubmitting(false);
    }
  }

  function handleDeleteCustomMeal(id) {
    setPendingDeleteId(id);
  }

  async function confirmDeleteCustomMeal() {
    if (!pendingDeleteId) return;
    setDeleting(true);
    setError("");
    try {
      await deleteCustomMeal(pendingDeleteId);
      setPendingDeleteId(null);
      await loadData(selectedClientId, date);
    } catch (err) {
      setError(err.message || "Gagal menghapus makanan kustom.");
      setPendingDeleteId(null);
    } finally {
      setDeleting(false);
    }
  }

  const meal = todayData?.meal;
  const macroSummary = meal?.macroSummary;
  const targets = macroSummary?.targets || { calories: 0, protein: 0, carbs: 0, fats: 0 };
  const consumed = macroSummary?.consumed || { calories: 0, protein: 0, carbs: 0, fats: 0 };
  const percentages = macroSummary?.percentages || { calories: 0, protein: 0, carbs: 0, fats: 0 };
  const planItems = meal?.items || [];
  const customMeals = meal?.customMeals || [];

  return (
    <div className="space-y-6">
      {/* FILTER CONTROLS */}
      <section className="panel flex flex-wrap items-center justify-between gap-4 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="client-select" className="text-xs font-semibold text-gray-400">
            Pilih Klien:
          </label>
          <select
            id="client-select"
            value={selectedClientId}
            onChange={(e) => setSelectedClientId(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#17191A] px-3 py-2 text-sm text-white focus:border-[#12E6DF] focus:outline-none"
          >
            {clients.map((c) => {
              const id = c.client_id || c.id;
              const name = c.client_name || c.client_email || "Klien";
              return (
                <option key={id} value={id}>
                  {name}
                </option>
              );
            })}
          </select>

          <label htmlFor="date-select" className="text-xs font-semibold text-gray-400 ml-2">
            Tanggal:
          </label>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <input
              id="date-select"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#17191A] px-3 py-1.5 text-sm text-white focus:border-[#12E6DF] focus:outline-none"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsModalOpen(true);
            setFormError("");
          }}
          className="button button-primary text-xs"
        >
          <PlusCircle className="w-4 h-4 mr-1.5 inline" />
          + Catat Custom Meal
        </button>
      </section>

      {error && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <section className="panel p-8 text-center text-gray-400 text-sm">
          Memuat data makro dan makanan...
        </section>
      )}

      {!loading && (
        <>
          {/* MAKRO PROGRESS CARDS */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Kalori */}
            <div className="panel p-5 rounded-2xl bg-[#202324] border border-white/10">
              <div className="flex items-center justify-between text-gray-400 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-amber-400" />
                  Kalori
                </span>
                <span className="text-xs font-bold text-amber-400">{percentages.calories}%</span>
              </div>
              <div className="text-2xl font-bold text-white">
                {consumed.calories}{" "}
                <span className="text-xs font-normal text-gray-400">/ {targets.calories} kkal</span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/5">
                <div
                  className="h-full rounded-full bg-amber-400 transition-all duration-300"
                  style={{ width: `${Math.min(percentages.calories, 100)}%` }}
                />
              </div>
            </div>

            {/* Protein */}
            <div className="panel p-5 rounded-2xl bg-[#202324] border border-white/10">
              <div className="flex items-center justify-between text-gray-400 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                  <Dumbbell className="w-4 h-4 text-[#12E6DF]" />
                  Protein
                </span>
                <span className="text-xs font-bold text-[#12E6DF]">{percentages.protein}%</span>
              </div>
              <div className="text-2xl font-bold text-white">
                {consumed.protein}g{" "}
                <span className="text-xs font-normal text-gray-400">/ {targets.protein}g</span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/5">
                <div
                  className="h-full rounded-full bg-[#12E6DF] transition-all duration-300"
                  style={{ width: `${Math.min(percentages.protein, 100)}%` }}
                />
              </div>
            </div>

            {/* Karbohidrat */}
            <div className="panel p-5 rounded-2xl bg-[#202324] border border-white/10">
              <div className="flex items-center justify-between text-gray-400 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                  <Wheat className="w-4 h-4 text-emerald-400" />
                  Karbohidrat
                </span>
                <span className="text-xs font-bold text-emerald-400">{percentages.carbs}%</span>
              </div>
              <div className="text-2xl font-bold text-white">
                {consumed.carbs}g{" "}
                <span className="text-xs font-normal text-gray-400">/ {targets.carbs}g</span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/5">
                <div
                  className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                  style={{ width: `${Math.min(percentages.carbs, 100)}%` }}
                />
              </div>
            </div>

            {/* Lemak */}
            <div className="panel p-5 rounded-2xl bg-[#202324] border border-white/10">
              <div className="flex items-center justify-between text-gray-400 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                  <Droplet className="w-4 h-4 text-rose-400" />
                  Lemak
                </span>
                <span className="text-xs font-bold text-rose-400">{percentages.fats}%</span>
              </div>
              <div className="text-2xl font-bold text-white">
                {consumed.fats}g{" "}
                <span className="text-xs font-normal text-gray-400">/ {targets.fats}g</span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/5">
                <div
                  className="h-full rounded-full bg-rose-400 transition-all duration-300"
                  style={{ width: `${Math.min(percentages.fats, 100)}%` }}
                />
              </div>
            </div>
          </section>

          {/* MEAL PLAN ITEMS */}
          <section className="panel p-6 rounded-2xl bg-[#202324] border border-white/10">
            <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <Utensils className="w-5 h-5 text-[#12E6DF]" />
              Jadwal Makan Terencana ({meal?.day || "Hari Ini"})
            </h2>

            {planItems.length === 0 ? (
              <p className="text-xs text-gray-400 py-4">
                Tidak ada rencana menu terjadwal untuk hari ini.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {planItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl bg-[#17191A] border border-white/10 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#12E6DF] bg-[#12E6DF]/10 px-2 py-0.5 rounded-full">
                          {item.mealCategory}
                        </span>
                        {item.isCompleted ? (
                          <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Selesai
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-[11px] font-semibold text-gray-500">
                            <Circle className="w-3.5 h-3.5" /> Belum
                          </span>
                        )}
                      </div>
                      <h3 className="font-semibold text-sm text-white">{item.foodName}</h3>
                      {item.portionDescription && (
                        <p className="text-xs text-gray-400 mt-0.5">{item.portionDescription}</p>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/5 flex flex-wrap gap-2 text-[11px] text-gray-300">
                      <span className="font-semibold text-amber-300">{item.calories} kkal</span>
                      <span>•</span>
                      <span>{item.protein || 0}g P</span>
                      <span>•</span>
                      <span>{item.carbs || 0}g K</span>
                      <span>•</span>
                      <span>{item.fats || 0}g L</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* CUSTOM MEALS LOGGED */}
          <section className="panel p-6 rounded-2xl bg-[#202324] border border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-amber-400" />
                Catatan Makanan Kustom (Custom Meals)
              </h2>
              <span className="text-xs text-gray-400">
                {customMeals.length} item tercatat
              </span>
            </div>

            {customMeals.length === 0 ? (
              <div className="text-center py-8 rounded-xl bg-[#17191A] border border-dashed border-white/10">
                <p className="text-xs text-gray-400 mb-2">
                  Belum ada makanan kustom yang dicatat untuk hari ini.
                </p>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(true)}
                  className="button button-secondary text-xs"
                >
                  + Tambah Makanan Kustom
                </button>
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="data-table text-xs">
                  <thead>
                    <tr>
                      <th>Kategori</th>
                      <th>Nama Makanan</th>
                      <th>Porsi</th>
                      <th>Kalori</th>
                      <th>Protein</th>
                      <th>Karbo</th>
                      <th>Lemak</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customMeals.map((cm) => (
                      <tr key={cm.id}>
                        <td>
                          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-gray-300">
                            {cm.mealCategory}
                          </span>
                        </td>
                        <td className="font-semibold text-white">{cm.foodName}</td>
                        <td className="text-gray-400">{cm.portionDescription || "-"}</td>
                        <td className="font-semibold text-amber-300">{cm.calories} kkal</td>
                        <td>{cm.protein}g</td>
                        <td>{cm.carbs}g</td>
                        <td>{cm.fats}g</td>
                        <td>
                          <button
                            type="button"
                            onClick={() => handleDeleteCustomMeal(cm.id)}
                            className="text-red-400 hover:text-red-300 p-1"
                            title="Hapus makanan kustom"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {/* MODAL KONFIRMASI HAPUS MAKANAN KUSTOM */}
      <Dialog
        open={Boolean(pendingDeleteId)}
        onClose={() => !deleting && setPendingDeleteId(null)}
        title="Hapus Makanan Kustom?"
        icon={<Trash2 className="w-5 h-5 text-red-400" />}
        maxWidth="max-w-sm"
      >
        <p className="mt-4 text-sm text-gray-300">
          Catatan makanan kustom ini akan dihapus dari ringkasan nutrisi harian klien.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            disabled={deleting}
            onClick={() => setPendingDeleteId(null)}
            className="button button-secondary text-xs"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={confirmDeleteCustomMeal}
            className="button text-xs bg-red-500/20 text-red-300 border border-red-500/40 hover:bg-red-500/30"
          >
            {deleting ? "Menghapus..." : "Ya, Hapus"}
          </button>
        </div>
      </Dialog>

      {/* MODAL DIALOG CATAT CUSTOM MEAL */}
      <Dialog
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Catat Makanan Kustom"
        icon={<PlusCircle className="w-5 h-5 text-[#12E6DF]" />}
      >
            {formError && (
              <div className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
                {formError}
              </div>
            )}

            <form onSubmit={handleAddCustomMeal} className="mt-4 space-y-3">
              <div>
                <label htmlFor="cm-category" className="block text-xs font-semibold text-gray-300 mb-1">
                  Kategori Waktu Makan
                </label>
                <select
                  id="cm-category"
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#17191A] px-3 py-2 text-sm text-white focus:border-[#12E6DF] focus:outline-none"
                >
                  <option value="BREAKFAST">Sarapan</option>
                  <option value="LUNCH">Makan Siang</option>
                  <option value="DINNER">Makan Malam</option>
                  <option value="SNACK">Camilan</option>
                </select>
              </div>

              <div>
                <label htmlFor="cm-food-name" className="block text-xs font-semibold text-gray-300 mb-1">
                  Nama Makanan
                </label>
                <input
                  id="cm-food-name"
                  type="text"
                  value={formFoodName}
                  onChange={(e) => setFormFoodName(e.target.value)}
                  placeholder="Misal: Dada Ayam Panggang, Nasi Goreng"
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#17191A] px-3 py-2 text-sm text-white focus:border-[#12E6DF] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="cm-portion" className="block text-xs font-semibold text-gray-300 mb-1">
                  Deskripsi Porsi (Opsional)
                </label>
                <input
                  id="cm-portion"
                  type="text"
                  value={formPortion}
                  onChange={(e) => setFormPortion(e.target.value)}
                  placeholder="Misal: 150 gram, 1 mangkuk"
                  className="w-full rounded-xl border border-white/10 bg-[#17191A] px-3 py-2 text-sm text-white focus:border-[#12E6DF] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label htmlFor="cm-calories" className="block text-[11px] font-semibold text-amber-300 mb-1">
                    Kalori (kkal)
                  </label>
                  <input
                    id="cm-calories"
                    type="number"
                    min="0"
                    value={formCalories}
                    onChange={(e) => setFormCalories(e.target.value)}
                    required
                    className="w-full rounded-xl border border-white/10 bg-[#17191A] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="cm-protein" className="block text-[11px] font-semibold text-[#12E6DF] mb-1">
                    Protein (gram)
                  </label>
                  <input
                    id="cm-protein"
                    type="number"
                    min="0"
                    value={formProtein}
                    onChange={(e) => setFormProtein(e.target.value)}
                    required
                    className="w-full rounded-xl border border-white/10 bg-[#17191A] px-3 py-2 text-sm text-white focus:border-[#12E6DF] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="cm-carbs" className="block text-[11px] font-semibold text-emerald-300 mb-1">
                    Karbohidrat (gram)
                  </label>
                  <input
                    id="cm-carbs"
                    type="number"
                    min="0"
                    value={formCarbs}
                    onChange={(e) => setFormCarbs(e.target.value)}
                    required
                    className="w-full rounded-xl border border-white/10 bg-[#17191A] px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="cm-fats" className="block text-[11px] font-semibold text-rose-300 mb-1">
                    Lemak (gram)
                  </label>
                  <input
                    id="cm-fats"
                    type="number"
                    min="0"
                    value={formFats}
                    onChange={(e) => setFormFats(e.target.value)}
                    required
                    className="w-full rounded-xl border border-white/10 bg-[#17191A] px-3 py-2 text-sm text-white focus:border-rose-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="button button-secondary text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="button button-primary text-xs"
                >
                  {formSubmitting ? "Menyimpan..." : "Simpan Makanan"}
                </button>
              </div>
            </form>
      </Dialog>
    </div>
  );
}

