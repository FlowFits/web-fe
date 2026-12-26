"use client";

import { useCallback, useState } from "react";
import {
  Dumbbell,
  Pencil,
  Plus,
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
  Textarea,
} from "../../../components/ui";
import { Dialog } from "../../../components/dialog";
import {
  AdminFormField,
  AdminPagination,
  AdminTable,
  ConfirmDialog,
} from "../../../components/admin";

const PAGE_SIZE = 24;
const LEVELS = ["Beginner", "Intermediate", "Expert"];

const EMPTY_FORM = {
  exerciseName: "",
  bodyPart: "",
  equipment: "",
  level: "Beginner",
  exerciseType: "Strength",
  description: "",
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

function levelBadgeVariant(level) {
  switch (String(level || "").toLowerCase()) {
    case "beginner":
      return "success";
    case "intermediate":
      return "warning";
    case "expert":
      return "danger";
    default:
      return "neutral";
  }
}

export function ExerciseCatalogManager({
  initialExercises = [],
  initialFilters = { bodyParts: [], equipment: [], levels: [], exerciseTypes: [] },
  initialPagination = { total: 0, limit: PAGE_SIZE, offset: 0 },
  initialError = "",
  initialRole = null,
}) {
  const storedUser = useUser();
  const role = normalizeRole(storedUser?.role || initialRole);
  const isAdmin = role === ROLES.ADMIN;

  const [exercises, setExercises] = useState(initialExercises);
  const [filterOptions, setFilterOptions] = useState(initialFilters);
  const [pagination, setPagination] = useState(initialPagination);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);

  const [qInput, setQInput] = useState("");
  const [bodyPartInput, setBodyPartInput] = useState("");
  const [equipmentInput, setEquipmentInput] = useState("");
  const [levelInput, setLevelInput] = useState("");
  const [exerciseTypeInput, setExerciseTypeInput] = useState("");

  const [activeFilters, setActiveFilters] = useState({
    q: "",
    bodyPart: "",
    equipment: "",
    level: "",
    exerciseType: "",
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

  const fetchExercises = useCallback(async (nextFilters) => {
    setLoading(true);
    setError("");
    try {
      const qs = buildQuery({
        q: nextFilters.q,
        bodyPart: nextFilters.bodyPart,
        equipment: nextFilters.equipment,
        level: nextFilters.level,
        exerciseType: nextFilters.exerciseType,
        limit: PAGE_SIZE,
        offset: nextFilters.offset,
      });
      const res = await api(`/exercises?${qs}`);
      setExercises(res?.data?.exercises ?? []);
      if (res?.data?.filters) {
        setFilterOptions(res.data.filters);
      }
      setPagination(
        res?.data?.pagination ?? {
          total: 0,
          limit: PAGE_SIZE,
          offset: nextFilters.offset,
        }
      );
    } catch (err) {
      setError(err.message || "Gagal memuat katalog latihan.");
    } finally {
      setLoading(false);
    }
  }, []);

  function handleApplyFilter(event) {
    event.preventDefault();
    const next = {
      q: qInput.trim(),
      bodyPart: bodyPartInput,
      equipment: equipmentInput,
      level: levelInput,
      exerciseType: exerciseTypeInput,
      offset: 0,
    };
    setActiveFilters(next);
    fetchExercises(next);
  }

  function handleResetFilter() {
    setQInput("");
    setBodyPartInput("");
    setEquipmentInput("");
    setLevelInput("");
    setExerciseTypeInput("");
    const next = {
      q: "",
      bodyPart: "",
      equipment: "",
      level: "",
      exerciseType: "",
      offset: 0,
    };
    setActiveFilters(next);
    fetchExercises(next);
  }

  function openCreateModal() {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setFormServerError("");
    setFormOpen(true);
  }

  function openEditModal(item) {
    setEditingItem(item);
    setForm({
      exerciseName: item.exerciseName ?? item.exercise_name ?? "",
      bodyPart: item.bodyPart ?? item.body_part ?? "",
      equipment: item.equipment ?? "",
      level: item.level ?? "Beginner",
      exerciseType: item.exerciseType ?? item.exercise_type ?? "Strength",
      description: item.description ?? "",
    });
    setFormErrors({});
    setFormServerError("");
    setFormOpen(true);
  }

  function validateForm(values) {
    const errs = {};
    if (!values.exerciseName.trim()) {
      errs.exerciseName = "Nama latihan wajib diisi.";
    }
    if (!values.bodyPart.trim()) {
      errs.bodyPart = "Bagian tubuh wajib diisi.";
    }
    if (!values.equipment.trim()) {
      errs.equipment = "Peralatan wajib diisi.";
    }
    if (!LEVELS.includes(values.level)) {
      errs.level = "Level wajib Beginner, Intermediate, atau Expert.";
    }
    if (!values.exerciseType.trim()) {
      errs.exerciseType = "Tipe latihan wajib diisi.";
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
        exerciseName: form.exerciseName.trim(),
        bodyPart: form.bodyPart.trim(),
        equipment: form.equipment.trim(),
        level: form.level,
        exerciseType: form.exerciseType.trim(),
        description: form.description.trim(),
      };

      if (editingItem) {
        const id = editingItem.exerciseId ?? editingItem.exercise_id;
        await api(`/exercises/${encodeURIComponent(id)}`, {
          method: "PUT",
          body: payload,
        });
        toast.success("Item katalog latihan berhasil diperbarui.");
      } else {
        await api("/exercises", {
          method: "POST",
          body: payload,
        });
        toast.success("Item katalog latihan berhasil ditambahkan.");
      }

      setFormOpen(false);
      await fetchExercises(activeFilters);
    } catch (err) {
      const msg =
        err.status === 409
          ? err.message || "Nama latihan sudah ada di katalog (409 Conflict)."
          : err.message || "Gagal menyimpan item katalog latihan.";
      setFormServerError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const id = deleteTarget.exerciseId ?? deleteTarget.exercise_id;
    setDeleting(true);
    setDeleteError("");
    try {
      await api(`/exercises/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      toast.success("Item latihan berhasil dihapus.");
      setDeleteTarget(null);
      await fetchExercises(activeFilters);
    } catch (err) {
      const msg =
        err.status === 409
          ? err.message ||
            "Item tidak dapat dihapus karena masih dipakai di workout plan/item."
          : err.message || "Gagal menghapus item latihan.";
      setDeleteError(msg);
      toast.error(msg);
    } finally {
      setDeleting(false);
    }
  }

  const columns = [
    {
      key: "exerciseName",
      label: "Latihan",
      render: (item) => (
        <div className="max-w-md">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-white">
              {item.exerciseName ?? item.exercise_name ?? "-"}
            </span>
            <span className="font-mono text-[11px] text-zinc-500">
              {item.exerciseId ?? item.exercise_id}
            </span>
          </div>
          {item.description && (
            <p className="mt-1 line-clamp-2 text-xs text-zinc-400">
              {item.description}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "bodyPart",
      label: "Bagian Tubuh",
      render: (item) => (
        <Badge variant="neutral">{item.bodyPart ?? item.body_part ?? "-"}</Badge>
      ),
    },
    {
      key: "equipment",
      label: "Alat",
      render: (item) => (
        <span className="text-zinc-300">{item.equipment ?? "-"}</span>
      ),
    },
    {
      key: "exerciseType",
      label: "Tipe",
      render: (item) => (
        <Badge variant="info">
          {item.exerciseType ?? item.exercise_type ?? "-"}
        </Badge>
      ),
    },
    {
      key: "level",
      label: "Level",
      render: (item) => (
        <Badge variant={levelBadgeVariant(item.level)}>
          {item.level ?? "-"}
        </Badge>
      ),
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
    activeFilters.q ||
      activeFilters.bodyPart ||
      activeFilters.equipment ||
      activeFilters.level ||
      activeFilters.exerciseType
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-[#12E6DF]">Katalog Latihan</p>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {isAdmin ? "Manajemen Katalog Exercise" : "Katalog Latihan"}
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Cari gerakan berdasarkan nama, bagian tubuh, alat, tipe, dan level.
            Katalog ini dipakai langsung oleh AI weekly plan generator.
          </p>
        </div>

        {isAdmin && (
          <Button type="button" variant="primary" size="md" onClick={openCreateModal}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Exercise</span>
          </Button>
        )}
      </div>

      {/* Filter Bar */}
      <Card>
        <CardContent className="p-5">
          <form
            onSubmit={handleApplyFilter}
            className="grid gap-4 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr_auto]"
          >
            <AdminFormField label="Cari Latihan" htmlFor="ex-q">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <Input
                  id="ex-q"
                  type="search"
                  value={qInput}
                  onChange={(e) => setQInput(e.target.value)}
                  placeholder="Bench press, squat, plank..."
                  className="pl-9"
                />
              </div>
            </AdminFormField>

            <AdminFormField label="Bagian Tubuh" htmlFor="ex-bodyPart">
              <Select
                id="ex-bodyPart"
                value={bodyPartInput}
                onChange={(e) => setBodyPartInput(e.target.value)}
              >
                <option value="">Semua</option>
                {(filterOptions.bodyParts ?? []).map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Select>
            </AdminFormField>

            <AdminFormField label="Alat" htmlFor="ex-equipment">
              <Select
                id="ex-equipment"
                value={equipmentInput}
                onChange={(e) => setEquipmentInput(e.target.value)}
              >
                <option value="">Semua</option>
                {(filterOptions.equipment ?? []).map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Select>
            </AdminFormField>

            <AdminFormField label="Level" htmlFor="ex-level">
              <Select
                id="ex-level"
                value={levelInput}
                onChange={(e) => setLevelInput(e.target.value)}
              >
                <option value="">Semua</option>
                {(filterOptions.levels?.length ? filterOptions.levels : LEVELS).map(
                  (item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  )
                )}
              </Select>
            </AdminFormField>

            <AdminFormField label="Tipe Latihan" htmlFor="ex-type">
              <Select
                id="ex-type"
                value={exerciseTypeInput}
                onChange={(e) => setExerciseTypeInput(e.target.value)}
              >
                <option value="">Semua</option>
                {(filterOptions.exerciseTypes ?? []).map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Select>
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
              <Dumbbell className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <CardTitle>Daftar Exercise</CardTitle>
              <CardDescription>
                {isAdmin
                  ? "ADMIN dapat menambah, mengubah, dan menghapus item katalog."
                  : "Referensi latihan terstandardisasi untuk program klien."}
              </CardDescription>
            </div>
          </div>
          <Badge variant="primary">
            {pagination.total ?? exercises.length} latihan
          </Badge>
        </CardHeader>

        <CardContent className="space-y-4">
          <AdminTable
            columns={columns}
            rows={exercises}
            rowKey={(item) => item.exerciseId ?? item.exercise_id}
            loading={loading}
            error={error}
            onRetry={() => fetchExercises(activeFilters)}
            emptyIcon={Dumbbell}
            emptyTitle="Tidak ada latihan yang cocok"
            emptyDescription="Coba ubah kata kunci pencarian atau reset filter."
          />

          <AdminPagination
            total={pagination.total ?? null}
            limit={PAGE_SIZE}
            offset={activeFilters.offset}
            currentCount={exercises.length}
            disabled={loading}
            onChangeOffset={(nextOffset) => {
              const next = { ...activeFilters, offset: nextOffset };
              setActiveFilters(next);
              fetchExercises(next);
            }}
          />
        </CardContent>
      </Card>

      {/* Modal Create / Edit Exercise */}
      <Dialog
        open={formOpen}
        onClose={saving ? undefined : () => setFormOpen(false)}
        title={editingItem ? "Edit Exercise" : "Tambah Exercise Baru"}
        subtitle={
          editingItem
            ? `ID: ${editingItem.exerciseId ?? editingItem.exercise_id}`
            : "exerciseId otomatis dibuat dengan format EX-####."
        }
        maxWidth="max-w-xl"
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
            label="Nama Exercise"
            htmlFor="form-ex-name"
            required
            error={formErrors.exerciseName}
          >
            <Input
              id="form-ex-name"
              value={form.exerciseName}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, exerciseName: e.target.value }))
              }
              placeholder="Contoh: Incline Dumbbell Press"
            />
          </AdminFormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <AdminFormField
              label="Bagian Tubuh (bodyPart)"
              htmlFor="form-ex-bodyPart"
              required
              error={formErrors.bodyPart}
            >
              <Input
                id="form-ex-bodyPart"
                list="bodyPart-suggestions"
                value={form.bodyPart}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, bodyPart: e.target.value }))
                }
                placeholder="Chest, Back, Quadriceps..."
              />
              <datalist id="bodyPart-suggestions">
                {(filterOptions.bodyParts ?? []).map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </AdminFormField>

            <AdminFormField
              label="Peralatan (equipment)"
              htmlFor="form-ex-equipment"
              required
              error={formErrors.equipment}
            >
              <Input
                id="form-ex-equipment"
                list="equipment-suggestions"
                value={form.equipment}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, equipment: e.target.value }))
                }
                placeholder="Bodyweight, Dumbbell, Barbell..."
              />
              <datalist id="equipment-suggestions">
                {(filterOptions.equipment ?? []).map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </AdminFormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <AdminFormField
              label="Level"
              htmlFor="form-ex-level"
              required
              error={formErrors.level}
            >
              <Select
                id="form-ex-level"
                value={form.level}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, level: e.target.value }))
                }
              >
                {LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </Select>
            </AdminFormField>

            <AdminFormField
              label="Tipe Latihan (exerciseType)"
              htmlFor="form-ex-type"
              required
              error={formErrors.exerciseType}
            >
              <Input
                id="form-ex-type"
                list="exerciseType-suggestions"
                value={form.exerciseType}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, exerciseType: e.target.value }))
                }
                placeholder="Strength, Cardio, Stretching..."
              />
              <datalist id="exerciseType-suggestions">
                {(filterOptions.exerciseTypes ?? []).map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </AdminFormField>
          </div>

          <AdminFormField
            label="Deskripsi (Opsional)"
            htmlFor="form-ex-desc"
            hint="Panduan singkat teknik pelaksanaan gerakan."
          >
            <Textarea
              id="form-ex-desc"
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
              placeholder="Jelaskan posisi tubuh, tempo, dan fokus otot..."
            />
          </AdminFormField>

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
              {editingItem ? "Simpan Perubahan" : "Tambah Exercise"}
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
        title="Hapus Exercise?"
        description={`Anda akan menghapus "${
          deleteTarget?.exerciseName ?? deleteTarget?.exercise_name ?? ""
        }" dari katalog. Jika item masih dipakai pada workout plan/item, server akan menolak dengan error 409.`}
        confirmLabel="Ya, Hapus Exercise"
      />
    </div>
  );
}
