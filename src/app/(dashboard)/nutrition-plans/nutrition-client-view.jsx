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
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  Skeleton,
} from "../../../components/ui";
import { EmptyState } from "../../../components/empty-state";
import {
  fetchToday,
  createCustomMeal,
  deleteCustomMeal,
} from "../../../lib/api";

export default function NutritionClientView({ clients = [] }) {
  const [selectedClientId, setSelectedClientId] = useState(
    clients.length > 0 ? clients[0].client_id || clients[0].id : ""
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

      setFormFoodName("");
      setFormPortion("");
      setIsModalOpen(false);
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
  const targets = macroSummary?.targets || {
    calories: 0,
    protein: 0,
    carbs: 0,
    fats: 0,
  };
  const consumed = macroSummary?.consumed || {
    calories: 0,
    protein: 0,
    carbs: 0,
    fats: 0,
  };
  const percentages = macroSummary?.percentages || {
    calories: 0,
    protein: 0,
    carbs: 0,
    fats: 0,
  };
  const planItems = meal?.items || [];
  const customMeals = meal?.customMeals || [];

  const macroCards = [
    {
      label: "Kalori",
      icon: Flame,
      iconColor: "text-amber-400",
      barColor: "bg-amber-400",
      value: consumed.calories,
      target: targets.calories,
      unit: "kkal",
      percent: percentages.calories,
    },
    {
      label: "Protein",
      icon: Dumbbell,
      iconColor: "text-[#12E6DF]",
      barColor: "bg-[#12E6DF]",
      value: consumed.protein,
      target: targets.protein,
      unit: "g",
      percent: percentages.protein,
    },
    {
      label: "Karbohidrat",
      icon: Wheat,
      iconColor: "text-emerald-400",
      barColor: "bg-emerald-400",
      value: consumed.carbs,
      target: targets.carbs,
      unit: "g",
      percent: percentages.carbs,
    },
    {
      label: "Lemak",
      icon: Droplet,
      iconColor: "text-rose-400",
      barColor: "bg-rose-400",
      value: consumed.fats,
      target: targets.fats,
      unit: "g",
      percent: percentages.fats,
    },
  ];

  return (
    <div className="space-y-6">
      {/* FILTER CONTROLS */}
      <Card>
        <CardContent className="flex flex-wrap items-end justify-between gap-4 p-5">
          <div className="flex flex-wrap items-end gap-4">
            <div className="min-w-[220px]">
              <Label htmlFor="client-select">Pilih Klien</Label>
              <Select
                id="client-select"
                value={selectedClientId}
                onChange={(e) => setSelectedClientId(e.target.value)}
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
              </Select>
            </div>

            <div className="min-w-[180px]">
              <Label htmlFor="date-select">Tanggal</Label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <Input
                  id="date-select"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
          </div>

          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => {
              setIsModalOpen(true);
              setFormError("");
            }}
          >
            <PlusCircle className="h-4 w-4" />
            <span>Catat Custom Meal</span>
          </Button>
        </CardContent>
      </Card>

      {error && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle className="h-5 w-5 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      )}

      {!loading && (
        <>
          {/* MAKRO PROGRESS CARDS */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {macroCards.map((m) => {
              const Icon = m.icon;
              return (
                <Card key={m.label}>
                  <CardContent className="p-5">
                    <div className="mb-2 flex items-center justify-between text-zinc-400">
                      <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider">
                        <Icon className={`h-4 w-4 ${m.iconColor}`} />
                        {m.label}
                      </span>
                      <span className={`font-mono text-xs font-bold ${m.iconColor}`}>
                        {m.percent}%
                      </span>
                    </div>
                    <div className="font-mono text-2xl font-extrabold text-white">
                      {m.value}
                      {m.unit === "g" ? "g" : ""}{" "}
                      <span className="text-xs font-normal text-zinc-400">
                        / {m.target} {m.unit}
                      </span>
                    </div>
                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${m.barColor}`}
                        style={{ width: `${Math.min(m.percent, 100)}%` }}
                      />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* MEAL PLAN ITEMS */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#12E6DF]/12 text-[#12E6DF]">
                  <Utensils className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <CardTitle>
                    Jadwal Makan Terencana ({meal?.day || "Hari Ini"})
                  </CardTitle>
                  <CardDescription>
                    Menu harian dari weekly plan aktif klien.
                  </CardDescription>
                </div>
              </div>
              <Badge variant="neutral">{planItems.length} menu</Badge>
            </CardHeader>

            <CardContent>
              {planItems.length === 0 ? (
                <EmptyState
                  icon={Utensils}
                  title="Belum Ada Menu Terjadwal"
                  description="Tidak ada rencana menu terjadwal untuk hari ini."
                />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {planItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#131617] p-4"
                    >
                      <div>
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <Badge variant="primary">{item.mealCategory}</Badge>
                          {item.isCompleted ? (
                            <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Selesai
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-[11px] font-semibold text-zinc-500">
                              <Circle className="h-3.5 w-3.5" /> Belum
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm font-semibold text-white">
                          {item.foodName}
                        </h3>
                        {item.portionDescription && (
                          <p className="mt-0.5 text-xs text-zinc-400">
                            {item.portionDescription}
                          </p>
                        )}
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2 border-t border-white/[0.06] pt-3 font-mono text-[11px] text-zinc-300">
                        <span className="font-semibold text-amber-300">
                          {item.calories} kkal
                        </span>
                        <span>·</span>
                        <span>{item.protein || 0}g P</span>
                        <span>·</span>
                        <span>{item.carbs || 0}g K</span>
                        <span>·</span>
                        <span>{item.fats || 0}g L</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* CUSTOM MEALS LOGGED */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/12 text-amber-400">
                  <PlusCircle className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <CardTitle>Catatan Makanan Kustom</CardTitle>
                  <CardDescription>
                    Makanan tambahan atau substitusi yang dicatat di luar menu terencana.
                  </CardDescription>
                </div>
              </div>
              <Badge variant="neutral">{customMeals.length} item</Badge>
            </CardHeader>

            <CardContent>
              {customMeals.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/[0.1] bg-[#131617] py-8 text-center">
                  <p className="mb-3 text-xs text-zinc-400">
                    Belum ada makanan kustom yang dicatat untuk hari ini.
                  </p>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setIsModalOpen(true)}
                  >
                    <PlusCircle className="h-3.5 w-3.5" />
                    <span>Tambah Makanan Kustom</span>
                  </Button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/[0.08] text-[11px] uppercase tracking-wider text-zinc-500">
                        <th className="pb-2.5 pr-4 font-semibold">Kategori</th>
                        <th className="pb-2.5 pr-4 font-semibold">
                          Nama Makanan
                        </th>
                        <th className="pb-2.5 pr-4 font-semibold">Porsi</th>
                        <th className="pb-2.5 pr-4 font-semibold">Kalori</th>
                        <th className="pb-2.5 pr-4 font-semibold">Protein</th>
                        <th className="pb-2.5 pr-4 font-semibold">Karbo</th>
                        <th className="pb-2.5 pr-4 font-semibold">Lemak</th>
                        <th className="pb-2.5 font-semibold">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {customMeals.map((cm) => (
                        <tr key={cm.id} className="hover:bg-white/[0.02]">
                          <td className="py-3 pr-4">
                            <Badge variant="neutral">{cm.mealCategory}</Badge>
                          </td>
                          <td className="py-3 pr-4 font-semibold text-white">
                            {cm.foodName}
                            {cm.isSubstitute && (
                              <Badge variant="warning" className="ml-2">
                                Pengganti
                              </Badge>
                            )}
                          </td>
                          <td className="py-3 pr-4 text-zinc-400">
                            {cm.portionDescription || "-"}
                          </td>
                          <td className="py-3 pr-4 font-mono font-semibold text-amber-300">
                            {cm.calories} kkal
                          </td>
                          <td className="py-3 pr-4 font-mono text-zinc-300">
                            {cm.protein}g
                          </td>
                          <td className="py-3 pr-4 font-mono text-zinc-300">
                            {cm.carbs}g
                          </td>
                          <td className="py-3 pr-4 font-mono text-zinc-300">
                            {cm.fats}g
                          </td>
                          <td className="py-3">
                            <button
                              type="button"
                              onClick={() => handleDeleteCustomMeal(cm.id)}
                              className="rounded-lg p-1.5 text-red-400 transition hover:bg-red-500/10 hover:text-red-300 cursor-pointer"
                              title="Hapus makanan kustom"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {/* MODAL KONFIRMASI HAPUS MAKANAN KUSTOM */}
      <Dialog
        open={Boolean(pendingDeleteId)}
        onClose={() => !deleting && setPendingDeleteId(null)}
        title="Hapus Makanan Kustom?"
        icon={<Trash2 className="h-5 w-5 text-red-400" />}
        maxWidth="max-w-sm"
      >
        <p className="mt-3 text-sm text-zinc-300">
          Catatan makanan kustom ini akan dihapus dari ringkasan nutrisi harian
          klien.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={deleting}
            onClick={() => setPendingDeleteId(null)}
          >
            Batal
          </Button>
          <Button
            type="button"
            variant="danger"
            size="sm"
            loading={deleting}
            onClick={confirmDeleteCustomMeal}
          >
            {deleting ? "Menghapus..." : "Ya, Hapus"}
          </Button>
        </div>
      </Dialog>

      {/* MODAL DIALOG CATAT CUSTOM MEAL */}
      <Dialog
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Catat Makanan Kustom"
        icon={<PlusCircle className="h-5 w-5 text-[#12E6DF]" />}
      >
        {formError && (
          <div className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
            {formError}
          </div>
        )}

        <form onSubmit={handleAddCustomMeal} className="mt-4 space-y-3.5">
          <div>
            <Label htmlFor="cm-category">Kategori Waktu Makan</Label>
            <Select
              id="cm-category"
              value={formCategory}
              onChange={(e) => setFormCategory(e.target.value)}
            >
              <option value="BREAKFAST">Sarapan</option>
              <option value="LUNCH">Makan Siang</option>
              <option value="DINNER">Makan Malam</option>
              <option value="SNACK">Camilan</option>
            </Select>
          </div>

          <div>
            <Label htmlFor="cm-food-name">Nama Makanan</Label>
            <Input
              id="cm-food-name"
              type="text"
              value={formFoodName}
              onChange={(e) => setFormFoodName(e.target.value)}
              placeholder="Misal: Dada Ayam Panggang, Nasi Goreng"
              required
            />
          </div>

          <div>
            <Label htmlFor="cm-portion">Deskripsi Porsi (Opsional)</Label>
            <Input
              id="cm-portion"
              type="text"
              value={formPortion}
              onChange={(e) => setFormPortion(e.target.value)}
              placeholder="Misal: 150 gram, 1 mangkuk"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <Label htmlFor="cm-calories" className="text-amber-300">
                Kalori (kkal)
              </Label>
              <Input
                id="cm-calories"
                type="number"
                min="0"
                value={formCalories}
                onChange={(e) => setFormCalories(e.target.value)}
                required
              />
            </div>

            <div>
              <Label htmlFor="cm-protein" className="text-[#12E6DF]">
                Protein (gram)
              </Label>
              <Input
                id="cm-protein"
                type="number"
                min="0"
                value={formProtein}
                onChange={(e) => setFormProtein(e.target.value)}
                required
              />
            </div>

            <div>
              <Label htmlFor="cm-carbs" className="text-emerald-300">
                Karbohidrat (gram)
              </Label>
              <Input
                id="cm-carbs"
                type="number"
                min="0"
                value={formCarbs}
                onChange={(e) => setFormCarbs(e.target.value)}
                required
              />
            </div>

            <div>
              <Label htmlFor="cm-fats" className="text-rose-300">
                Lemak (gram)
              </Label>
              <Input
                id="cm-fats"
                type="number"
                min="0"
                value={formFats}
                onChange={(e) => setFormFats(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setIsModalOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={formSubmitting}
            >
              {formSubmitting ? "Menyimpan..." : "Simpan Makanan"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
