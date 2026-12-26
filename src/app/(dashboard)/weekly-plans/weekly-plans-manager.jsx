"use client";

import { useCallback, useState } from "react";
import {
  CalendarRange,
  CheckCircle2,
  Dumbbell,
  Edit3,
  Eye,
  Lock,
  Plus,
  Send,
  SlidersHorizontal,
  Trash2,
  Utensils,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "../../../lib/api";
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
  AdminTable,
  ConfirmDialog,
} from "../../../components/admin";

const DAYS = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
];

const MEAL_CATEGORIES = ["BREAKFAST", "LUNCH", "DINNER", "SNACK"];

function buildQuery(params) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      query.set(key, String(value));
    }
  }
  return query.toString();
}

function statusBadgeVariant(status) {
  const upper = String(status || "").toUpperCase();
  if (upper === "APPROVED") return "success";
  if (upper === "OVERRIDDEN") return "primary";
  if (upper === "DRAFT") return "warning";
  return "neutral";
}

function reviewBadgeVariant(reviewState) {
  const upper = String(reviewState || "").toUpperCase();
  if (upper === "LOCKED") return "danger";
  if (upper === "TRAINER_APPROVED" || upper === "AUTO_WEEK1") return "success";
  if (upper === "TRAINER_EDITED" || upper === "SCHEDULED") return "primary";
  return "neutral";
}

function formatDate(value) {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function WeeklyPlansManager({
  initialPlans = [],
  clients = [],
  trainers = [],
  initialError = "",
}) {
  const [plans, setPlans] = useState(initialPlans);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);

  const [clientFilter, setClientFilter] = useState("");
  const [trainerFilter, setTrainerFilter] = useState("");

  // Create plan state
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    clientId: "",
    trainerId: "",
    weekNumber: "1",
    startDate: "",
    endDate: "",
    status: "DRAFT",
    evalMessage: "",
  });
  const [createErrors, setCreateErrors] = useState({});
  const [createServerError, setCreateServerError] = useState("");
  const [creating, setCreating] = useState(false);

  // Detail modal state
  const [detailPlan, setDetailPlan] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [actionBusy, setActionBusy] = useState("");

  // Override inline modal
  const [overrideOpen, setOverrideOpen] = useState(false);
  const [overrideMessage, setOverrideMessage] = useState("");

  // Force delete confirm
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Workout Plan / Item modals
  const [newWpOpen, setNewWpOpen] = useState(false);
  const [newWpForm, setNewWpForm] = useState({ day: "MONDAY", title: "" });

  const [newWiTargetPlanId, setNewWiTargetPlanId] = useState(null);
  const [newWiForm, setNewWiForm] = useState({
    exerciseName: "",
    sets: "3",
    reps: "10",
    recommendedWeight: "",
    notes: "",
  });

  const [batchWiTarget, setBatchWiTarget] = useState(null);
  const [batchWiJson, setBatchWiJson] = useState("[]");

  // Meal Plan / Item modals
  const [newMpOpen, setNewMpOpen] = useState(false);
  const [newMpForm, setNewMpForm] = useState({
    day: "MONDAY",
    targetCalories: "2000",
    targetProtein: "140",
    targetCarbs: "220",
    targetFats: "65",
  });

  const [newMiTargetPlanId, setNewMiTargetPlanId] = useState(null);
  const [newMiForm, setNewMiForm] = useState({
    mealCategory: "BREAKFAST",
    foodName: "",
    portionDescription: "",
    calories: "",
  });

  const [batchMiTarget, setBatchMiTarget] = useState(null);
  const [batchMiJson, setBatchMiJson] = useState("[]");

  const clientMap = new Map(
    clients.map((u) => [u.id, u.full_name ?? u.fullName ?? u.email])
  );
  const trainerMap = new Map(
    trainers.map((u) => [u.id, u.full_name ?? u.fullName ?? u.email])
  );

  const fetchPlans = useCallback(async (nextClientId, nextTrainerId) => {
    setLoading(true);
    setError("");
    try {
      const qs = buildQuery({
        clientId: nextClientId,
        trainerId: nextTrainerId,
        limit: 50,
      });
      const res = await api(qs ? `/weekly-plans?${qs}` : "/weekly-plans");
      setPlans(res?.data?.weeklyPlans ?? []);
    } catch (err) {
      setError(err.message || "Gagal memuat daftar weekly plan.");
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshDetail = useCallback(async (planId) => {
    setDetailLoading(true);
    try {
      const res = await api(`/weekly-plans/${planId}`);
      setDetailPlan(res?.data?.weeklyPlan ?? null);
    } catch (err) {
      toast.error(err.message || "Gagal memuat detail weekly plan.");
    } finally {
      setDetailLoading(false);
    }
  }, []);

  function handleFilterSubmit(event) {
    event.preventDefault();
    fetchPlans(clientFilter, trainerFilter);
  }

  function handleResetFilter() {
    setClientFilter("");
    setTrainerFilter("");
    fetchPlans("", "");
  }

  async function handleCreatePlan(event) {
    event.preventDefault();
    const errs = {};
    if (!createForm.clientId) errs.clientId = "Klien wajib dipilih.";
    const wk = Number(createForm.weekNumber);
    if (!Number.isInteger(wk) || wk < 1) errs.weekNumber = "Minggu minimal 1.";
    if (!createForm.startDate) errs.startDate = "Tanggal mulai wajib diisi.";
    if (!createForm.endDate) errs.endDate = "Tanggal selesai wajib diisi.";
    setCreateErrors(errs);
    setCreateServerError("");
    if (Object.keys(errs).length > 0) return;

    setCreating(true);
    try {
      const body = {
        clientId: createForm.clientId,
        weekNumber: wk,
        startDate: createForm.startDate,
        endDate: createForm.endDate,
        status: createForm.status,
        evalMessage: createForm.evalMessage.trim() || undefined,
        workoutPlans: [],
        mealPlans: [],
      };
      if (createForm.trainerId) {
        body.trainerId = createForm.trainerId;
      }

      await api("/weekly-plans", { method: "POST", body });
      toast.success("Weekly plan berhasil dibuat.");
      setCreateOpen(false);
      setCreateForm({
        clientId: "",
        trainerId: "",
        weekNumber: "1",
        startDate: "",
        endDate: "",
        status: "DRAFT",
        evalMessage: "",
      });
      await fetchPlans(clientFilter, trainerFilter);
    } catch (err) {
      const msg = err.message || "Gagal membuat weekly plan.";
      setCreateServerError(msg);
      toast.error(msg);
    } finally {
      setCreating(false);
    }
  }

  async function runPlanAction(actionName, endpoint, method = "POST", body) {
    if (!detailPlan) return;
    setActionBusy(actionName);
    try {
      await api(endpoint, { method, body });
      toast.success(`Aksi ${actionName} berhasil dijalankan.`);
      await Promise.all([
        refreshDetail(detailPlan.id),
        fetchPlans(clientFilter, trainerFilter),
      ]);
    } catch (err) {
      toast.error(err.message || `Gagal menjalankan ${actionName}.`);
    } finally {
      setActionBusy("");
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await api(`/weekly-plans/${deleteTarget.id}`, { method: "DELETE" });
      toast.success("Weekly plan berhasil dihapus.");
      if (detailPlan?.id === deleteTarget.id) {
        setDetailPlan(null);
      }
      setDeleteTarget(null);
      await fetchPlans(clientFilter, trainerFilter);
    } catch (err) {
      const msg = err.message || "Gagal menghapus weekly plan.";
      setDeleteError(msg);
      toast.error(msg);
    } finally {
      setDeleting(false);
    }
  }

  // Workout Plan / Item handlers
  async function handleCreateWorkoutPlan(event) {
    event.preventDefault();
    if (!detailPlan || !newWpForm.title.trim()) {
      toast.error("Judul workout plan wajib diisi.");
      return;
    }
    setActionBusy("create-wp");
    try {
      await api("/workout-plans", {
        method: "POST",
        body: {
          weeklyPlanId: detailPlan.id,
          day: newWpForm.day,
          title: newWpForm.title.trim(),
        },
      });
      toast.success("Workout plan harian berhasil ditambahkan.");
      setNewWpOpen(false);
      setNewWpForm({ day: "MONDAY", title: "" });
      await refreshDetail(detailPlan.id);
    } catch (err) {
      toast.error(err.message || "Gagal menambah workout plan.");
    } finally {
      setActionBusy("");
    }
  }

  async function handleAddWorkoutItem(event) {
    event.preventDefault();
    if (!newWiTargetPlanId || !newWiForm.exerciseName.trim()) {
      toast.error("Nama latihan wajib diisi.");
      return;
    }
    setActionBusy("add-wi");
    try {
      const body = {
        workoutPlanId: newWiTargetPlanId,
        exerciseName: newWiForm.exerciseName.trim(),
        sets: Number(newWiForm.sets) || 3,
        reps: Number(newWiForm.reps) || 10,
      };
      if (newWiForm.recommendedWeight !== "") {
        body.recommendedWeight = Number(newWiForm.recommendedWeight);
      }
      if (newWiForm.notes.trim()) {
        body.notes = newWiForm.notes.trim();
      }
      await api("/workout-items", { method: "POST", body });
      toast.success("Workout item berhasil ditambahkan.");
      setNewWiTargetPlanId(null);
      setNewWiForm({
        exerciseName: "",
        sets: "3",
        reps: "10",
        recommendedWeight: "",
        notes: "",
      });
      await refreshDetail(detailPlan.id);
    } catch (err) {
      toast.error(err.message || "Gagal menambah workout item.");
    } finally {
      setActionBusy("");
    }
  }

  async function handleBatchUpdateWorkoutItems(event) {
    event.preventDefault();
    if (!batchWiTarget) return;
    let parsed;
    try {
      parsed = JSON.parse(batchWiJson);
      if (!Array.isArray(parsed)) {
        throw new Error("Format harus berupa JSON array.");
      }
    } catch (err) {
      toast.error(`JSON tidak valid: ${err.message}`);
      return;
    }

    setActionBusy("batch-wi");
    try {
      await api(`/workout-plans/${batchWiTarget.id}/items`, {
        method: "PUT",
        body: { items: parsed },
      });
      toast.success("Workout items berhasil diperbarui.");
      setBatchWiTarget(null);
      await refreshDetail(detailPlan.id);
    } catch (err) {
      toast.error(err.message || "Gagal memperbarui workout items.");
    } finally {
      setActionBusy("");
    }
  }

  async function handleDeleteWorkoutItem(itemId) {
    setActionBusy(`del-wi-${itemId}`);
    try {
      await api(`/workout-items/${itemId}`, { method: "DELETE" });
      toast.success("Workout item dihapus.");
      await refreshDetail(detailPlan.id);
    } catch (err) {
      toast.error(err.message || "Gagal menghapus workout item.");
    } finally {
      setActionBusy("");
    }
  }

  // Meal Plan / Item handlers
  async function handleCreateMealPlan(event) {
    event.preventDefault();
    if (!detailPlan) return;
    setActionBusy("create-mp");
    try {
      await api("/meal-plans", {
        method: "POST",
        body: {
          weeklyPlanId: detailPlan.id,
          day: newMpForm.day,
          targetCalories: Number(newMpForm.targetCalories) || 2000,
          targetProtein: Number(newMpForm.targetProtein) || 140,
          targetCarbs: Number(newMpForm.targetCarbs) || 220,
          targetFats: Number(newMpForm.targetFats) || 65,
        },
      });
      toast.success("Meal plan harian berhasil ditambahkan.");
      setNewMpOpen(false);
      await refreshDetail(detailPlan.id);
    } catch (err) {
      toast.error(err.message || "Gagal menambah meal plan.");
    } finally {
      setActionBusy("");
    }
  }

  async function handleAddMealItem(event) {
    event.preventDefault();
    if (!newMiTargetPlanId || !newMiForm.foodName.trim()) {
      toast.error("Nama makanan wajib diisi.");
      return;
    }
    setActionBusy("add-mi");
    try {
      await api("/meal-items", {
        method: "POST",
        body: {
          mealPlanId: newMiTargetPlanId,
          mealCategory: newMiForm.mealCategory,
          foodName: newMiForm.foodName.trim(),
          portionDescription: newMiForm.portionDescription.trim() || "1 porsi",
          calories: Number(newMiForm.calories) || 0,
        },
      });
      toast.success("Meal item berhasil ditambahkan.");
      setNewMiTargetPlanId(null);
      setNewMiForm({
        mealCategory: "BREAKFAST",
        foodName: "",
        portionDescription: "",
        calories: "",
      });
      await refreshDetail(detailPlan.id);
    } catch (err) {
      toast.error(err.message || "Gagal menambah meal item.");
    } finally {
      setActionBusy("");
    }
  }

  async function handleBatchUpdateMealItems(event) {
    event.preventDefault();
    if (!batchMiTarget) return;
    let parsed;
    try {
      parsed = JSON.parse(batchMiJson);
      if (!Array.isArray(parsed)) {
        throw new Error("Format harus berupa JSON array.");
      }
    } catch (err) {
      toast.error(`JSON tidak valid: ${err.message}`);
      return;
    }

    setActionBusy("batch-mi");
    try {
      await api(`/meal-plans/${batchMiTarget.id}/items`, {
        method: "PUT",
        body: { items: parsed },
      });
      toast.success("Meal items berhasil diperbarui.");
      setBatchMiTarget(null);
      await refreshDetail(detailPlan.id);
    } catch (err) {
      toast.error(err.message || "Gagal memperbarui meal items.");
    } finally {
      setActionBusy("");
    }
  }

  async function handleDeleteMealItem(itemId) {
    setActionBusy(`del-mi-${itemId}`);
    try {
      await api(`/meal-items/${itemId}`, { method: "DELETE" });
      toast.success("Meal item dihapus.");
      await refreshDetail(detailPlan.id);
    } catch (err) {
      toast.error(err.message || "Gagal menghapus meal item.");
    } finally {
      setActionBusy("");
    }
  }

  const columns = [
    {
      key: "client",
      label: "Klien & Trainer",
      render: (plan) => (
        <div>
          <p className="font-semibold text-white">
            {plan.client_name ?? clientMap.get(plan.client_id) ?? plan.client_id ?? "-"}
          </p>
          <p className="mt-0.5 text-xs text-zinc-400">
            Trainer:{" "}
            {plan.trainer_name ??
              trainerMap.get(plan.trainer_id) ??
              (plan.trainer_id ? plan.trainer_id : "Mandiri (Tanpa Trainer)")}
          </p>
        </div>
      ),
    },
    {
      key: "week",
      label: "Minggu & Periode",
      render: (plan) => (
        <div>
          <p className="font-semibold text-white">Minggu #{plan.week_number ?? "-"}</p>
          <p className="mt-0.5 font-mono text-xs text-zinc-400">
            {formatDate(plan.start_date)} – {formatDate(plan.end_date)}
          </p>
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (plan) => (
        <div className="flex flex-wrap gap-1.5">
          <Badge variant={statusBadgeVariant(plan.status)}>
            {plan.status ?? "-"}
          </Badge>
          {plan.review_state && (
            <Badge variant={reviewBadgeVariant(plan.review_state)}>
              {plan.review_state}
            </Badge>
          )}
        </div>
      ),
    },
    {
      key: "actions",
      label: "Aksi",
      headerClassName: "text-right",
      cellClassName: "text-right",
      render: (plan) => (
        <div className="inline-flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => refreshDetail(plan.id)}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Detail</span>
          </Button>
          <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={() => {
              setDeleteError("");
              setDeleteTarget(plan);
            }}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Hapus</span>
          </Button>
        </div>
      ),
    },
  ];

  const hasFilters = Boolean(clientFilter || trainerFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-[#12E6DF]">Administrasi</p>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Manajemen Weekly Plans
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Pantau, buat, approve, override, publish, lock, dan kelola item workout/meal
            seluruh program mingguan di sistem.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="md"
          onClick={() => {
            setCreateErrors({});
            setCreateServerError("");
            setCreateOpen(true);
          }}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Buat Weekly Plan</span>
        </Button>
      </div>

      {/* Filter Bar */}
      <Card>
        <CardContent className="p-5">
          <form
            onSubmit={handleFilterSubmit}
            className="grid gap-4 md:grid-cols-[1fr_1fr_auto]"
          >
            <AdminFormField label="Filter Klien" htmlFor="wp-filter-client">
              <Select
                id="wp-filter-client"
                value={clientFilter}
                onChange={(e) => setClientFilter(e.target.value)}
              >
                <option value="">Semua Klien</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.full_name ?? c.fullName ?? c.email} ({c.email})
                  </option>
                ))}
              </Select>
            </AdminFormField>

            <AdminFormField label="Filter Trainer" htmlFor="wp-filter-trainer">
              <Select
                id="wp-filter-trainer"
                value={trainerFilter}
                onChange={(e) => setTrainerFilter(e.target.value)}
              >
                <option value="">Semua Trainer</option>
                {trainers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.full_name ?? t.fullName ?? t.email} ({t.email})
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

      {/* Plans Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#12E6DF]/12 text-[#12E6DF]">
              <CalendarRange className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <CardTitle>Daftar Weekly Plan</CardTitle>
              <CardDescription>
                Klik Detail untuk mengelola approval, publish, lock, serta workout & meal items.
              </CardDescription>
            </div>
          </div>
          <Badge variant="primary">{plans.length} plan</Badge>
        </CardHeader>

        <CardContent>
          <AdminTable
            columns={columns}
            rows={plans}
            loading={loading}
            error={error}
            onRetry={() => fetchPlans(clientFilter, trainerFilter)}
            emptyIcon={CalendarRange}
            emptyTitle="Belum ada weekly plan"
            emptyDescription="Buat weekly plan baru atau ubah filter klien/trainer."
          />
        </CardContent>
      </Card>

      {/* Create Plan Modal */}
      <Dialog
        open={createOpen}
        onClose={creating ? undefined : () => setCreateOpen(false)}
        title="Buat Weekly Plan Baru"
        subtitle="Admin dapat menentukan trainer secara opsional (biarkan kosong untuk plan mandiri)."
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleCreatePlan} className="space-y-4" noValidate>
          {createServerError && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/25 bg-red-500/10 p-3 text-xs font-medium text-red-200"
            >
              {createServerError}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <AdminFormField
              label="Klien"
              htmlFor="create-wp-client"
              required
              error={createErrors.clientId}
            >
              <Select
                id="create-wp-client"
                value={createForm.clientId}
                onChange={(e) =>
                  setCreateForm((prev) => ({ ...prev, clientId: e.target.value }))
                }
              >
                <option value="">Pilih klien...</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.full_name ?? c.fullName ?? c.email}
                  </option>
                ))}
              </Select>
            </AdminFormField>

            <AdminFormField label="Trainer (Opsional)" htmlFor="create-wp-trainer">
              <Select
                id="create-wp-trainer"
                value={createForm.trainerId}
                onChange={(e) =>
                  setCreateForm((prev) => ({ ...prev, trainerId: e.target.value }))
                }
              >
                <option value="">Tanpa trainer (null)</option>
                {trainers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.full_name ?? t.fullName ?? t.email}
                  </option>
                ))}
              </Select>
            </AdminFormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <AdminFormField
              label="Minggu ke-"
              htmlFor="create-wp-week"
              required
              error={createErrors.weekNumber}
            >
              <Input
                id="create-wp-week"
                type="number"
                min="1"
                value={createForm.weekNumber}
                onChange={(e) =>
                  setCreateForm((prev) => ({ ...prev, weekNumber: e.target.value }))
                }
              />
            </AdminFormField>

            <AdminFormField
              label="Tanggal Mulai"
              htmlFor="create-wp-start"
              required
              error={createErrors.startDate}
            >
              <Input
                id="create-wp-start"
                type="date"
                value={createForm.startDate}
                onChange={(e) =>
                  setCreateForm((prev) => ({ ...prev, startDate: e.target.value }))
                }
              />
            </AdminFormField>

            <AdminFormField
              label="Tanggal Selesai"
              htmlFor="create-wp-end"
              required
              error={createErrors.endDate}
            >
              <Input
                id="create-wp-end"
                type="date"
                value={createForm.endDate}
                onChange={(e) =>
                  setCreateForm((prev) => ({ ...prev, endDate: e.target.value }))
                }
              />
            </AdminFormField>
          </div>

          <AdminFormField label="Status Awal" htmlFor="create-wp-status">
            <Select
              id="create-wp-status"
              value={createForm.status}
              onChange={(e) =>
                setCreateForm((prev) => ({ ...prev, status: e.target.value }))
              }
            >
              <option value="DRAFT">DRAFT</option>
              <option value="APPROVED">APPROVED</option>
              <option value="OVERRIDDEN">OVERRIDDEN</option>
            </Select>
          </AdminFormField>

          <AdminFormField label="Catatan Evaluasi (Opsional)" htmlFor="create-wp-eval">
            <Textarea
              id="create-wp-eval"
              value={createForm.evalMessage}
              onChange={(e) =>
                setCreateForm((prev) => ({ ...prev, evalMessage: e.target.value }))
              }
              placeholder="Catatan fokus latihan atau nutrisi minggu ini..."
            />
          </AdminFormField>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              disabled={creating}
              onClick={() => setCreateOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" variant="primary" loading={creating}>
              Buat Plan
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Detail Plan Modal */}
      <Dialog
        open={Boolean(detailPlan) || detailLoading}
        onClose={() => setDetailPlan(null)}
        title={
          detailPlan
            ? `Detail Weekly Plan · Minggu #${detailPlan.week_number ?? "-"}`
            : "Memuat detail plan..."
        }
        subtitle={
          detailPlan
            ? `${detailPlan.client_name ?? clientMap.get(detailPlan.client_id) ?? detailPlan.client_id} · ${formatDate(
                detailPlan.start_date
              )} – ${formatDate(detailPlan.end_date)}`
            : ""
        }
        maxWidth="max-w-4xl"
      >
        {detailLoading && !detailPlan ? (
          <div className="py-10 text-center text-sm text-zinc-400">
            Memuat detail weekly plan...
          </div>
        ) : detailPlan ? (
          <div className="space-y-6">
            {/* Status & Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#131617] p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={statusBadgeVariant(detailPlan.status)}>
                  {detailPlan.status ?? "-"}
                </Badge>
                {detailPlan.review_state && (
                  <Badge variant={reviewBadgeVariant(detailPlan.review_state)}>
                    {detailPlan.review_state}
                  </Badge>
                )}
                {detailPlan.eval_message && (
                  <span className="text-xs text-zinc-300">
                    Catatan: {detailPlan.eval_message}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="success"
                  size="sm"
                  loading={actionBusy === "Approve"}
                  onClick={() =>
                    runPlanAction(
                      "Approve",
                      `/weekly-plans/${detailPlan.id}/approve`,
                      "PATCH"
                    )
                  }
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Approve</span>
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setOverrideMessage(detailPlan.eval_message ?? "");
                    setOverrideOpen(true);
                  }}
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Override</span>
                </Button>

                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  loading={actionBusy === "Publish"}
                  onClick={() =>
                    runPlanAction(
                      "Publish",
                      `/weekly-plans/${detailPlan.id}/publish`,
                      "POST"
                    )
                  }
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Publish</span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  loading={actionBusy === "Lock"}
                  onClick={() =>
                    runPlanAction("Lock", `/weekly-plans/${detailPlan.id}/lock`, "POST")
                  }
                >
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Lock</span>
                </Button>

                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    setDeleteError("");
                    setDeleteTarget(detailPlan);
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Force Delete</span>
                </Button>
              </div>
            </div>

            {/* Workout Plans Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Dumbbell className="h-4 w-4 text-[#12E6DF]" aria-hidden="true" />
                  <h3 className="text-sm font-bold text-white">
                    Workout Plans ({(detailPlan.workoutPlans ?? []).length})
                  </h3>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setNewWpOpen(true)}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tambah Hari Latihan</span>
                </Button>
              </div>

              {(detailPlan.workoutPlans ?? []).length === 0 ? (
                <p className="rounded-xl border border-white/[0.06] bg-[#131617] p-4 text-xs text-zinc-400">
                  Belum ada workout plan harian.
                </p>
              ) : (
                <div className="space-y-3">
                  {(detailPlan.workoutPlans ?? []).map((wp) => (
                    <div
                      key={wp.id}
                      className="rounded-xl border border-white/[0.08] bg-[#131617] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Badge variant="primary">{wp.day}</Badge>
                          <span className="text-sm font-semibold text-white">
                            {wp.title || "Sesi Latihan"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => setNewWiTargetPlanId(wp.id)}
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Tambah Item</span>
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setBatchWiTarget(wp);
                              const mapped = (wp.items ?? []).map((it) => ({
                                exerciseName: it.exercise_name ?? it.exerciseName ?? "",
                                sets: it.sets ?? 3,
                                reps: it.reps ?? 10,
                                recommendedWeight:
                                  it.recommended_weight ?? it.recommendedWeight ?? 0,
                                notes: it.notes ?? "",
                              }));
                              setBatchWiJson(JSON.stringify(mapped, null, 2));
                            }}
                          >
                            Batch Edit JSON
                          </Button>
                        </div>
                      </div>

                      {(wp.items ?? []).length > 0 && (
                        <ul className="mt-3 divide-y divide-white/[0.06] text-xs">
                          {(wp.items ?? []).map((it) => (
                            <li
                              key={it.id}
                              className="flex items-center justify-between gap-2 py-2"
                            >
                              <div>
                                <span className="font-semibold text-white">
                                  {it.exercise_name ?? it.exerciseName}
                                </span>
                                <span className="ml-2 font-mono text-zinc-400">
                                  {it.sets}×{it.reps}
                                  {it.recommended_weight || it.recommendedWeight
                                    ? ` · ${it.recommended_weight ?? it.recommendedWeight} kg`
                                    : ""}
                                </span>
                                {it.notes && (
                                  <span className="ml-2 text-zinc-500">
                                    ({it.notes})
                                  </span>
                                )}
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                loading={actionBusy === `del-wi-${it.id}`}
                                onClick={() => handleDeleteWorkoutItem(it.id)}
                                aria-label="Hapus workout item"
                              >
                                <Trash2 className="h-3.5 w-3.5 text-red-400" />
                              </Button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Meal Plans Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Utensils className="h-4 w-4 text-[#12E6DF]" aria-hidden="true" />
                  <h3 className="text-sm font-bold text-white">
                    Meal Plans ({(detailPlan.mealPlans ?? []).length})
                  </h3>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setNewMpOpen(true)}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tambah Hari Nutrisi</span>
                </Button>
              </div>

              {(detailPlan.mealPlans ?? []).length === 0 ? (
                <p className="rounded-xl border border-white/[0.06] bg-[#131617] p-4 text-xs text-zinc-400">
                  Belum ada meal plan harian.
                </p>
              ) : (
                <div className="space-y-3">
                  {(detailPlan.mealPlans ?? []).map((mp) => (
                    <div
                      key={mp.id}
                      className="rounded-xl border border-white/[0.08] bg-[#131617] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="info">{mp.day}</Badge>
                          <span className="font-mono text-xs text-zinc-300">
                            Target: {mp.target_calories ?? mp.targetCalories ?? 0} kkal · P{" "}
                            {mp.target_protein ?? mp.targetProtein ?? 0}g · C{" "}
                            {mp.target_carbs ?? mp.targetCarbs ?? 0}g · F{" "}
                            {mp.target_fats ?? mp.targetFats ?? 0}g
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => setNewMiTargetPlanId(mp.id)}
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Tambah Menu</span>
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setBatchMiTarget(mp);
                              const mapped = (mp.items ?? []).map((it) => ({
                                mealCategory:
                                  it.meal_category ?? it.mealCategory ?? "BREAKFAST",
                                foodName: it.food_name ?? it.foodName ?? "",
                                portionDescription:
                                  it.portion_description ?? it.portionDescription ?? "",
                                calories: it.calories ?? 0,
                              }));
                              setBatchMiJson(JSON.stringify(mapped, null, 2));
                            }}
                          >
                            Batch Edit JSON
                          </Button>
                        </div>
                      </div>

                      {(mp.items ?? []).length > 0 && (
                        <ul className="mt-3 divide-y divide-white/[0.06] text-xs">
                          {(mp.items ?? []).map((it) => (
                            <li
                              key={it.id}
                              className="flex items-center justify-between gap-2 py-2"
                            >
                              <div>
                                <Badge variant="neutral" className="mr-2">
                                  {it.meal_category ?? it.mealCategory}
                                </Badge>
                                <span className="font-semibold text-white">
                                  {it.food_name ?? it.foodName}
                                </span>
                                <span className="ml-2 text-zinc-400">
                                  {it.portion_description ?? it.portionDescription}
                                </span>
                                <span className="ml-2 font-mono text-amber-300">
                                  {it.calories ?? 0} kkal
                                </span>
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                loading={actionBusy === `del-mi-${it.id}`}
                                onClick={() => handleDeleteMealItem(it.id)}
                                aria-label="Hapus meal item"
                              >
                                <Trash2 className="h-3.5 w-3.5 text-red-400" />
                              </Button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </Dialog>

      {/* Override Modal */}
      <Dialog
        open={overrideOpen}
        onClose={() => setOverrideOpen(false)}
        title="Override Weekly Plan"
        subtitle="Tambahkan catatan modifikasi untuk menandai status plan menjadi OVERRIDDEN."
        maxWidth="max-w-md"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await runPlanAction(
              "Override",
              `/weekly-plans/${detailPlan.id}/override`,
              "PUT",
              { evalMessage: overrideMessage.trim() }
            );
            setOverrideOpen(false);
          }}
          className="space-y-4"
        >
          <AdminFormField label="Catatan Override (evalMessage)" htmlFor="override-msg">
            <Textarea
              id="override-msg"
              value={overrideMessage}
              onChange={(e) => setOverrideMessage(e.target.value)}
              placeholder="Catatan modifikasi dari admin/trainer..."
            />
          </AdminFormField>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setOverrideOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" variant="primary" loading={actionBusy === "Override"}>
              Simpan Override
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Add Daily Workout Plan Modal */}
      <Dialog
        open={newWpOpen}
        onClose={() => setNewWpOpen(false)}
        title="Tambah Workout Plan Harian"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreateWorkoutPlan} className="space-y-4">
          <AdminFormField label="Hari" htmlFor="new-wp-day" required>
            <Select
              id="new-wp-day"
              value={newWpForm.day}
              onChange={(e) =>
                setNewWpForm((prev) => ({ ...prev, day: e.target.value }))
              }
            >
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </Select>
          </AdminFormField>
          <AdminFormField label="Judul Sesi" htmlFor="new-wp-title" required>
            <Input
              id="new-wp-title"
              value={newWpForm.title}
              onChange={(e) =>
                setNewWpForm((prev) => ({ ...prev, title: e.target.value }))
              }
              placeholder="Contoh: Day 1 - Upper Body Push"
            />
          </AdminFormField>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setNewWpOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" variant="primary" loading={actionBusy === "create-wp"}>
              Tambah
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Add Single Workout Item Modal */}
      <Dialog
        open={Boolean(newWiTargetPlanId)}
        onClose={() => setNewWiTargetPlanId(null)}
        title="Tambah Workout Item"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAddWorkoutItem} className="space-y-4">
          <AdminFormField label="Nama Exercise" htmlFor="new-wi-name" required>
            <Input
              id="new-wi-name"
              value={newWiForm.exerciseName}
              onChange={(e) =>
                setNewWiForm((prev) => ({ ...prev, exerciseName: e.target.value }))
              }
              placeholder="Contoh: Overhead Press"
            />
          </AdminFormField>
          <div className="grid grid-cols-3 gap-3">
            <AdminFormField label="Sets" htmlFor="new-wi-sets" required>
              <Input
                id="new-wi-sets"
                type="number"
                min="1"
                value={newWiForm.sets}
                onChange={(e) =>
                  setNewWiForm((prev) => ({ ...prev, sets: e.target.value }))
                }
              />
            </AdminFormField>
            <AdminFormField label="Reps" htmlFor="new-wi-reps" required>
              <Input
                id="new-wi-reps"
                type="number"
                min="1"
                value={newWiForm.reps}
                onChange={(e) =>
                  setNewWiForm((prev) => ({ ...prev, reps: e.target.value }))
                }
              />
            </AdminFormField>
            <AdminFormField label="Beban (kg)" htmlFor="new-wi-weight">
              <Input
                id="new-wi-weight"
                type="number"
                min="0"
                step="0.5"
                value={newWiForm.recommendedWeight}
                onChange={(e) =>
                  setNewWiForm((prev) => ({
                    ...prev,
                    recommendedWeight: e.target.value,
                  }))
                }
              />
            </AdminFormField>
          </div>
          <AdminFormField label="Catatan (Opsional)" htmlFor="new-wi-notes">
            <Input
              id="new-wi-notes"
              value={newWiForm.notes}
              onChange={(e) =>
                setNewWiForm((prev) => ({ ...prev, notes: e.target.value }))
              }
              placeholder="RPE 8, tempo 2-1-2..."
            />
          </AdminFormField>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setNewWiTargetPlanId(null)}
            >
              Batal
            </Button>
            <Button type="submit" variant="primary" loading={actionBusy === "add-wi"}>
              Tambah Item
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Batch Update Workout Items Modal */}
      <Dialog
        open={Boolean(batchWiTarget)}
        onClose={() => setBatchWiTarget(null)}
        title={`Batch Edit Workout Items · ${batchWiTarget?.day ?? ""}`}
        subtitle="Edit array JSON items sesuai kontrak PUT /workout-plans/:id/items."
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleBatchUpdateWorkoutItems} className="space-y-4">
          <Textarea
            className="min-h-[220px] font-mono text-xs"
            value={batchWiJson}
            onChange={(e) => setBatchWiJson(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setBatchWiTarget(null)}
            >
              Batal
            </Button>
            <Button type="submit" variant="primary" loading={actionBusy === "batch-wi"}>
              Simpan Batch Items
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Add Daily Meal Plan Modal */}
      <Dialog
        open={newMpOpen}
        onClose={() => setNewMpOpen(false)}
        title="Tambah Meal Plan Harian"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreateMealPlan} className="space-y-4">
          <AdminFormField label="Hari" htmlFor="new-mp-day" required>
            <Select
              id="new-mp-day"
              value={newMpForm.day}
              onChange={(e) =>
                setNewMpForm((prev) => ({ ...prev, day: e.target.value }))
              }
            >
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </Select>
          </AdminFormField>
          <div className="grid grid-cols-2 gap-3">
            <AdminFormField label="Target Kalori" htmlFor="new-mp-cal" required>
              <Input
                id="new-mp-cal"
                type="number"
                min="0"
                value={newMpForm.targetCalories}
                onChange={(e) =>
                  setNewMpForm((prev) => ({ ...prev, targetCalories: e.target.value }))
                }
              />
            </AdminFormField>
            <AdminFormField label="Protein (g)" htmlFor="new-mp-pro" required>
              <Input
                id="new-mp-pro"
                type="number"
                min="0"
                value={newMpForm.targetProtein}
                onChange={(e) =>
                  setNewMpForm((prev) => ({ ...prev, targetProtein: e.target.value }))
                }
              />
            </AdminFormField>
            <AdminFormField label="Karbohidrat (g)" htmlFor="new-mp-carbs" required>
              <Input
                id="new-mp-carbs"
                type="number"
                min="0"
                value={newMpForm.targetCarbs}
                onChange={(e) =>
                  setNewMpForm((prev) => ({ ...prev, targetCarbs: e.target.value }))
                }
              />
            </AdminFormField>
            <AdminFormField label="Lemak (g)" htmlFor="new-mp-fats" required>
              <Input
                id="new-mp-fats"
                type="number"
                min="0"
                value={newMpForm.targetFats}
                onChange={(e) =>
                  setNewMpForm((prev) => ({ ...prev, targetFats: e.target.value }))
                }
              />
            </AdminFormField>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setNewMpOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" variant="primary" loading={actionBusy === "create-mp"}>
              Tambah
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Add Single Meal Item Modal */}
      <Dialog
        open={Boolean(newMiTargetPlanId)}
        onClose={() => setNewMiTargetPlanId(null)}
        title="Tambah Meal Item"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAddMealItem} className="space-y-4">
          <AdminFormField label="Kategori" htmlFor="new-mi-cat" required>
            <Select
              id="new-mi-cat"
              value={newMiForm.mealCategory}
              onChange={(e) =>
                setNewMiForm((prev) => ({ ...prev, mealCategory: e.target.value }))
              }
            >
              {MEAL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </AdminFormField>
          <AdminFormField label="Nama Makanan" htmlFor="new-mi-name" required>
            <Input
              id="new-mi-name"
              value={newMiForm.foodName}
              onChange={(e) =>
                setNewMiForm((prev) => ({ ...prev, foodName: e.target.value }))
              }
              placeholder="Contoh: Dada Ayam + Nasi Merah"
            />
          </AdminFormField>
          <div className="grid grid-cols-2 gap-3">
            <AdminFormField label="Porsi" htmlFor="new-mi-portion">
              <Input
                id="new-mi-portion"
                value={newMiForm.portionDescription}
                onChange={(e) =>
                  setNewMiForm((prev) => ({
                    ...prev,
                    portionDescription: e.target.value,
                  }))
                }
                placeholder="200gr ayam + 150gr nasi"
              />
            </AdminFormField>
            <AdminFormField label="Kalori (kkal)" htmlFor="new-mi-cal" required>
              <Input
                id="new-mi-cal"
                type="number"
                min="0"
                value={newMiForm.calories}
                onChange={(e) =>
                  setNewMiForm((prev) => ({ ...prev, calories: e.target.value }))
                }
                placeholder="650"
              />
            </AdminFormField>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setNewMiTargetPlanId(null)}
            >
              Batal
            </Button>
            <Button type="submit" variant="primary" loading={actionBusy === "add-mi"}>
              Tambah Menu
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Batch Update Meal Items Modal */}
      <Dialog
        open={Boolean(batchMiTarget)}
        onClose={() => setBatchMiTarget(null)}
        title={`Batch Edit Meal Items · ${batchMiTarget?.day ?? ""}`}
        subtitle="Edit array JSON items sesuai kontrak PUT /meal-plans/:id/items."
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleBatchUpdateMealItems} className="space-y-4">
          <Textarea
            className="min-h-[220px] font-mono text-xs"
            value={batchMiJson}
            onChange={(e) => setBatchMiJson(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setBatchMiTarget(null)}
            >
              Batal
            </Button>
            <Button type="submit" variant="primary" loading={actionBusy === "batch-mi"}>
              Simpan Batch Items
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Confirm Force Delete Plan */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        error={deleteError}
        title="Force Delete Weekly Plan?"
        description={`Sebagai ADMIN, Anda akan menghapus paksa Weekly Plan Minggu #${
          deleteTarget?.week_number ?? "-"
        } beserta seluruh workout/meal plan terkait. Tindakan ini permanen.`}
        confirmLabel="Ya, Force Delete"
      />
    </div>
  );
}
