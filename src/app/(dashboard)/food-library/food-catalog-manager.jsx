"use client";

import { useCallback, useState } from "react";
import {
  Flame,
  Pencil,
  Plus,
  Salad,
  Search,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { api, useUser } from "../../../lib/api";
import { ROLES, normalizeRole } from "../../../lib/rbac";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Select,
} from "../../../components/ui";
import { Dialog } from "../../../components/dialog";
import {
  AdminFormField,
  AdminPagination,
  AdminTable,
  ConfirmDialog,
} from "../../../components/admin";

const PAGE_SIZE = 24;

const EMPTY_FORM = {
  foodName: "",
  menuType: "INDONESIA",
  caloriesPer100g: "",
  proteinGPer100g: "",
  fatGPer100g: "",
  carbsGPer100g: "",
};

function buildQuery(params) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      query.set(key, String(value));
    }
  }
  return query.toString();
}

function menuTypeBadgeVariant(menuType) {
  const upper = String(menuType || "").toUpperCase();
  if (upper === "INDONESIA") return "primary";
  if (upper === "INTERNATIONAL") return "info";
  return "neutral";
}

function menuTypeLabel(menuType) {
  const upper = String(menuType || "").toUpperCase();
  if (upper === "INDONESIA") return "Indonesia";
  if (upper === "INTERNATIONAL") return "Internasional";
  return menuType || "-";
}

function extractNutrition(food) {
  const per100 = food.per100g ?? {};
  return {
    calories:
      per100.calories ??
      food.caloriesPer100g ??
      food.calories_per_100g ??
      0,
    protein:
      per100.proteinG ??
      per100.protein ??
      food.proteinGPer100g ??
      food.protein_g_per_100g ??
      0,
    fat:
      per100.fatG ??
      per100.fat ??
      food.fatGPer100g ??
      food.fat_g_per_100g ??
      0,
    carbs:
      per100.carbsG ??
      per100.carbs ??
      food.carbsGPer100g ??
      food.carbs_g_per_100g ??
      0,
  };
}

export function FoodCatalogManager({
  initialFoods = [],
  initialPagination = { total: 0, limit: PAGE_SIZE, offset: 0 },
  initialError = "",
  initialRole = null,
}) {
  const storedUser = useUser();
  const role = normalizeRole(storedUser?.role || initialRole);
  const isAdmin = role === ROLES.ADMIN;

  const [foods, setFoods] = useState(initialFoods);
  const [pagination, setPagination] = useState(initialPagination);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);

  const [qInput, setQInput] = useState("");
  const [menuTypeInput, setMenuTypeInput] = useState("");
  const [gramsInput, setGramsInput] = useState("");

  const [activeFilters, setActiveFilters] = useState({
    q: "",
    menuType: "",
    grams: "",
    offset: 0,
  });

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [formServerError, setFormServerError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const fetchFoods = useCallback(async (nextFilters) => {
    setLoading(true);
    setError("");
    try {
      const qs = buildQuery({
        q: nextFilters.q,
        menuType: nextFilters.menuType,
        grams: nextFilters.grams,
        limit: PAGE_SIZE,
        offset: nextFilters.offset,
      });
      const res = await api(`/foods?${qs}`);
      setFoods(res?.data?.foods ?? []);
      setPagination(
        res?.data?.pagination ?? {
          total: 0,
          limit: PAGE_SIZE,
          offset: nextFilters.offset,
        }
      );
    } catch (err) {
      setError(err.message || "Gagal memuat katalog makanan.");
    } finally {
      setLoading(false);
    }
  }, []);

  function handleApplyFilter(event) {
    event.preventDefault();
    const parsedGrams = Number(gramsInput);
    const safeGrams =
      gramsInput.trim() !== "" && Number.isFinite(parsedGrams) && parsedGrams > 0
        ? String(parsedGrams)
        : "";
    const next = {
      q: qInput.trim(),
      menuType: menuTypeInput,
      grams: safeGrams,
      offset: 0,
    };
    setActiveFilters(next);
    fetchFoods(next);
  }

  function handleResetFilter() {
    setQInput("");
    setMenuTypeInput("");
    setGramsInput("");
    const next = { q: "", menuType: "", grams: "", offset: 0 };
    setActiveFilters(next);
    fetchFoods(next);
  }

  function openCreateModal() {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setFormServerError("");
    setFormOpen(true);
  }

  function openEditModal(item) {
    const nutr = extractNutrition(item);
    setEditingItem(item);
    setForm({
      foodName: item.foodName ?? item.food_name ?? "",
      menuType: String(item.menuType ?? item.menu_type ?? "INDONESIA").toUpperCase(),
      caloriesPer100g: String(nutr.calories ?? ""),
      proteinGPer100g: String(nutr.protein ?? ""),
      fatGPer100g: String(nutr.fat ?? ""),
      carbsGPer100g: String(nutr.carbs ?? ""),
    });
    setFormErrors({});
    setFormServerError("");
    setFormOpen(true);
  }

  function validateForm(values) {
    const errs = {};
    if (!values.foodName.trim()) errs.foodName = "Nama makanan wajib diisi.";
    if (!["INDONESIA", "INTERNATIONAL"].includes(values.menuType)) {
      errs.menuType = "Jenis menu wajib INDONESIA atau INTERNATIONAL.";
    }
    const numericFields = [
      ["caloriesPer100g", "Kalori/100g"],
      ["proteinGPer100g", "Protein/100g"],
      ["fatGPer100g", "Lemak/100g"],
      ["carbsGPer100g", "Karbohidrat/100g"],
    ];
    for (const [key, label] of numericFields) {
      const raw = String(values[key] ?? "").trim();
      const num = Number(raw);
      if (raw === "" || !Number.isFinite(num) || num < 0) {
        errs[key] = `${label} wajib berupa angka >= 0.`;
      }
    }
    return errs;
  }

  async function handleSave(event) {
    event.preventDefault();
    const errs = validateForm(form);
    setFormErrors(errs);
    setFormServerError("");
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    try {
      const payload = {
        foodName: form.foodName.trim(),
        menuType: form.menuType,
        caloriesPer100g: Number(form.caloriesPer100g),
        proteinGPer100g: Number(form.proteinGPer100g),
        fatGPer100g: Number(form.fatGPer100g),
        carbsGPer100g: Number(form.carbsGPer100g),
      };

      if (editingItem) {
        const id = editingItem.foodId ?? editingItem.food_id;
        await api(`/foods/${encodeURIComponent(id)}`, {
          method: "PUT",
          body: payload,
        });
        toast.success("Item katalog makanan berhasil diperbarui.");
      } else {
        await api("/foods", {
          method: "POST",
          body: payload,
        });
        toast.success("Item katalog makanan berhasil ditambahkan.");
      }

      setFormOpen(false);
      await fetchFoods(activeFilters);
    } catch (err) {
      const msg =
        err.status === 409
          ? err.message ||
            "Nama makanan sudah ada pada kategori menu tersebut (409 Conflict)."
          : err.message || "Gagal menyimpan item katalog makanan.";
      setFormServerError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const id = deleteTarget.foodId ?? deleteTarget.food_id;
    setDeleting(true);
    setDeleteError("");
    try {
      await api(`/foods/${encodeURIComponent(id)}`, { method: "DELETE" });
      toast.success("Item makanan berhasil dihapus.");
      setDeleteTarget(null);
      await fetchFoods(activeFilters);
    } catch (err) {
      const msg =
        err.status === 409
          ? err.message ||
            "Item tidak dapat dihapus karena masih dipakai di meal plan/custom meal."
          : err.message || "Gagal menghapus item makanan.";
      setDeleteError(msg);
      toast.error(msg);
    } finally {
      setDeleting(false);
    }
  }

  const columns = [
    {
      key: "foodName",
      label: "Makanan",
      render: (item) => (
        <div>
          <p className="font-semibold text-white">
            {item.foodName ?? item.food_name ?? "-"}
          </p>
          <p className="mt-0.5 font-mono text-[11px] text-zinc-500">
            {item.foodId ?? item.food_id}
          </p>
        </div>
      ),
    },
    {
      key: "menuType",
      label: "Jenis Menu",
      render: (item) => (
        <Badge variant={menuTypeBadgeVariant(item.menuType ?? item.menu_type)}>
          {menuTypeLabel(item.menuType ?? item.menu_type)}
        </Badge>
      ),
    },
    {
      key: "calories",
      label: activeFilters.grams ? `Kalori (${activeFilters.grams}g)` : "Kalori / 100g",
      render: (item) => {
        const nutr = extractNutrition(item);
        const scaled = item.calculatedPortion ?? null;
        const val = scaled?.calories ?? nutr.calories;
        return (
          <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-amber-300">
            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
            {Math.round(Number(val) || 0)} kkal
          </span>
        );
      },
    },
    {
      key: "macros",
      label: activeFilters.grams ? `Makro (${activeFilters.grams}g)` : "Makro / 100g (P / C / F)",
      render: (item) => {
        const nutr = extractNutrition(item);
        const scaled = item.calculatedPortion ?? null;
        const p = Number(scaled?.proteinG ?? scaled?.protein ?? nutr.protein) || 0;
        const c = Number(scaled?.carbsG ?? scaled?.carbs ?? nutr.carbs) || 0;
        const f = Number(scaled?.fatG ?? scaled?.fat ?? nutr.fat) || 0;
        return (
          <div className="flex flex-wrap gap-1.5 font-mono text-xs">
            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-emerald-300">
              P {p.toFixed(1)}g
            </span>
            <span className="rounded bg-sky-500/15 px-1.5 py-0.5 text-sky-300">
              C {c.toFixed(1)}g
            </span>
            <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-amber-300">
              F {f.toFixed(1)}g
            </span>
          </div>
        );
      },
    },
    ...(isAdmin
      ? [
          {
            key: "actions",
            label: "Aksi",
            headerClassName: "text-right",
            cellClassName: "text-right",
            render: (item) => (
              <div className="inline-flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => openEditModal(item)}
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    setDeleteError("");
                    setDeleteTarget(item);
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hapus</span>
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];

  const hasFilters = Boolean(
    activeFilters.q || activeFilters.menuType || activeFilters.grams
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-[#12E6DF]">Katalog Makanan</p>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {isAdmin ? "Manajemen Katalog Food" : "Perpustakaan Nutrisi & Makanan"}
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Referensi kalori dan makronutrien per 100g untuk menu Indonesia maupun
            Internasional yang dipakai AI meal plan generator.
          </p>
        </div>

        {isAdmin && (
          <Button type="button" variant="primary" size="md" onClick={openCreateModal}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Makanan</span>
          </Button>
        )}
      </div>

      {/* Filter Bar */}
      <Card>
        <CardContent className="p-5">
          <form
            onSubmit={handleApplyFilter}
            className="grid gap-4 md:grid-cols-[1.6fr_1fr_0.9fr_auto]"
          >
            <AdminFormField label="Cari Makanan" htmlFor="food-q">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <Input
                  id="food-q"
                  type="search"
                  value={qInput}
                  onChange={(e) => setQInput(e.target.value)}
                  placeholder="Dada ayam, nasi merah, tempe, oatmeal..."
                  className="pl-9"
                />
              </div>
            </AdminFormField>

            <AdminFormField label="Jenis Menu" htmlFor="food-menuType">
              <Select
                id="food-menuType"
                value={menuTypeInput}
                onChange={(e) => setMenuTypeInput(e.target.value)}
              >
                <option value="">Semua Menu</option>
                <option value="INDONESIA">Indonesia</option>
                <option value="INTERNATIONAL">Internasional</option>
              </Select>
            </AdminFormField>

            <AdminFormField label="Hitung Porsi (gram)" htmlFor="food-grams">
              <Input
                id="food-grams"
                type="number"
                min="1"
                step="1"
                value={gramsInput}
                onChange={(e) => setGramsInput(e.target.value)}
                placeholder="Default 100g"
              />
            </AdminFormField>

            <div className="flex items-end gap-2">
              <Button type="submit" variant="primary" size="md">
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span>Filter</span>
              </Button>
              {hasFilters && (
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={handleResetFilter}
                >
                  Reset
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Table Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#12E6DF]/12 text-[#12E6DF]">
              <Salad className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <CardTitle>Daftar Makanan</CardTitle>
              <CardDescription>
                {isAdmin
                  ? "ADMIN dapat menambah, mengedit nilai makro, dan menghapus item katalog."
                  : "Data gizi per 100g atau sesuai porsi gram yang dihitung."}
              </CardDescription>
            </div>
          </div>
          <Badge variant="primary">
            {pagination.total ?? foods.length} makanan
          </Badge>
        </CardHeader>

        <CardContent className="space-y-4">
          <AdminTable
            columns={columns}
            rows={foods}
            rowKey={(item) => item.foodId ?? item.food_id}
            loading={loading}
            error={error}
            onRetry={() => fetchFoods(activeFilters)}
            emptyIcon={Salad}
            emptyTitle="Tidak ada makanan yang cocok"
            emptyDescription="Coba ubah kata kunci pencarian atau reset filter."
          />

          <AdminPagination
            total={pagination.total ?? null}
            limit={PAGE_SIZE}
            offset={activeFilters.offset}
            currentCount={foods.length}
            disabled={loading}
            onChangeOffset={(nextOffset) => {
              const next = { ...activeFilters, offset: nextOffset };
              setActiveFilters(next);
              fetchFoods(next);
            }}
          />
        </CardContent>
      </Card>

      {/* Modal Create / Edit Food */}
      <Dialog
        open={formOpen}
        onClose={saving ? undefined : () => setFormOpen(false)}
        title={editingItem ? "Edit Makanan" : "Tambah Makanan Baru"}
        subtitle={
          editingItem
            ? `ID: ${editingItem.foodId ?? editingItem.food_id}`
            : "foodId otomatis dibuat dengan format IDN-#### atau MNU-####."
        }
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSave} className="space-y-4" noValidate>
          {formServerError && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/25 bg-red-500/10 p-3 text-xs font-medium text-red-200"
            >
              {formServerError}
            </div>
          )}

          <AdminFormField
            label="Nama Makanan"
            htmlFor="form-food-name"
            required
            error={formErrors.foodName}
          >
            <Input
              id="form-food-name"
              value={form.foodName}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, foodName: e.target.value }))
              }
              placeholder="Contoh: Dada Ayam Panggang"
            />
          </AdminFormField>

          <AdminFormField
            label="Jenis Menu (menuType)"
            htmlFor="form-food-menuType"
            required
            error={formErrors.menuType}
          >
            <Select
              id="form-food-menuType"
              value={form.menuType}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, menuType: e.target.value }))
              }
            >
              <option value="INDONESIA">INDONESIA</option>
              <option value="INTERNATIONAL">INTERNATIONAL</option>
            </Select>
          </AdminFormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <AdminFormField
              label="Kalori / 100g (kkal)"
              htmlFor="form-food-cal"
              required
              error={formErrors.caloriesPer100g}
            >
              <Input
                id="form-food-cal"
                type="number"
                min="0"
                step="0.1"
                value={form.caloriesPer100g}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, caloriesPer100g: e.target.value }))
                }
                placeholder="165"
              />
            </AdminFormField>

            <AdminFormField
              label="Protein / 100g (g)"
              htmlFor="form-food-pro"
              required
              error={formErrors.proteinGPer100g}
            >
              <Input
                id="form-food-pro"
                type="number"
                min="0"
                step="0.1"
                value={form.proteinGPer100g}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, proteinGPer100g: e.target.value }))
                }
                placeholder="31"
              />
            </AdminFormField>

            <AdminFormField
              label="Karbohidrat / 100g (g)"
              htmlFor="form-food-carbs"
              required
              error={formErrors.carbsGPer100g}
            >
              <Input
                id="form-food-carbs"
                type="number"
                min="0"
                step="0.1"
                value={form.carbsGPer100g}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, carbsGPer100g: e.target.value }))
                }
                placeholder="0"
              />
            </AdminFormField>

            <AdminFormField
              label="Lemak / 100g (g)"
              htmlFor="form-food-fat"
              required
              error={formErrors.fatGPer100g}
            >
              <Input
                id="form-food-fat"
                type="number"
                min="0"
                step="0.1"
                value={form.fatGPer100g}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, fatGPer100g: e.target.value }))
                }
                placeholder="3.6"
              />
            </AdminFormField>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              disabled={saving}
              onClick={() => setFormOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              {editingItem ? "Simpan Perubahan" : "Tambah Makanan"}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Confirm Delete */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        error={deleteError}
        title="Hapus Makanan?"
        description={`Anda akan menghapus "${
          deleteTarget?.foodName ?? deleteTarget?.food_name ?? ""
        }" dari katalog. Jika item masih dipakai pada meal plan atau custom meal, server akan menolak dengan error 409.`}
        confirmLabel="Ya, Hapus Makanan"
      />
    </div>
  );
}
