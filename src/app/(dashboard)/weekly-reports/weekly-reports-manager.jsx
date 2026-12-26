"use client";

import { useCallback, useState } from "react";
import {
  Eye,
  FileBarChart2,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Trash2,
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

function buildQuery(params) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      query.set(key, String(value));
    }
  }
  return query.toString();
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

function formatPct(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "-";
  }
  return `${Math.round(Number(value) * 10) / 10}%`;
}

function scoreVariant(score) {
  const n = Number(score);
  if (score === null || score === undefined || Number.isNaN(n)) return "neutral";
  if (n >= 80) return "success";
  if (n >= 50) return "warning";
  return "danger";
}

function normalizeReport(raw) {
  if (!raw) return null;
  let reportJson = raw.report_json ?? raw.reportJson ?? {};
  if (typeof reportJson === "string") {
    try {
      reportJson = JSON.parse(reportJson);
    } catch {
      reportJson = {};
    }
  }
  return {
    id: raw.id,
    weeklyPlanId: raw.weekly_plan_id ?? raw.weeklyPlanId ?? "",
    clientId: raw.client_id ?? raw.clientId ?? "",
    clientName: raw.client_name ?? raw.clientName ?? null,
    weekNumber: raw.week_number ?? raw.weekNumber ?? reportJson.weekNumber ?? "-",
    periodStart: raw.period_start ?? raw.periodStart ?? reportJson.periodStart,
    periodEnd: raw.period_end ?? raw.periodEnd ?? reportJson.periodEnd,
    complianceScore:
      raw.compliance_score ?? raw.complianceScore ?? reportJson.complianceScore,
    workoutPercentage:
      raw.workout_percentage ??
      raw.workoutPercentage ??
      reportJson.workoutPercentage,
    mealPercentage:
      raw.meal_percentage ?? raw.mealPercentage ?? reportJson.mealPercentage,
    stepPercentage:
      raw.step_percentage ?? raw.stepPercentage ?? reportJson.stepPercentage,
    isProvisional: Boolean(
      raw.is_provisional ?? raw.isProvisional ?? reportJson.isProvisional
    ),
    summaryText: raw.summary_text ?? raw.summaryText ?? reportJson.summaryText ?? "",
    aiEvaluation:
      raw.ai_evaluation ?? raw.aiEvaluation ?? reportJson.aiEvaluation ?? "",
    reportJson,
  };
}

export function WeeklyReportsManager({
  initialReports = [],
  clients = [],
  weeklyPlans = [],
  initialError = "",
}) {
  const [reports, setReports] = useState(
    initialReports.map(normalizeReport).filter(Boolean)
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);

  const [clientFilter, setClientFilter] = useState("");

  // Generate modal
  const [genOpen, setGenOpen] = useState(false);
  const [genPlanId, setGenPlanId] = useState("");
  const [genForce, setGenForce] = useState(false);
  const [genError, setGenError] = useState("");
  const [generating, setGenerating] = useState(false);

  // Detail & Edit modal
  const [detailReport, setDetailReport] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [editAiEval, setEditAiEval] = useState("");
  const [editProvisional, setEditProvisional] = useState(false);
  const [editJsonText, setEditJsonText] = useState("{}");
  const [editServerError, setEditServerError] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const clientMap = new Map(
    clients.map((u) => [u.id, u.full_name ?? u.fullName ?? u.email])
  );

  const fetchReports = useCallback(async (nextClientId) => {
    setLoading(true);
    setError("");
    try {
      const qs = buildQuery({
        clientId: nextClientId,
        limit: 50,
      });
      const res = await api(qs ? `/weekly-reports?${qs}` : "/weekly-reports");
      const rawList = res?.data?.reports ?? res?.data?.weeklyReports ?? [];
      setReports(rawList.map(normalizeReport).filter(Boolean));
    } catch (err) {
      setError(err.message || "Gagal memuat daftar weekly reports.");
    } finally {
      setLoading(false);
    }
  }, []);

  async function openDetailModal(reportId) {
    setDetailLoading(true);
    setEditServerError("");
    try {
      const res = await api(`/weekly-reports/${reportId}`);
      const raw = res?.data?.report ?? res?.data?.weeklyReport ?? res?.data;
      const norm = normalizeReport(raw);
      setDetailReport(norm);
      setEditAiEval(norm?.aiEvaluation ?? "");
      setEditProvisional(Boolean(norm?.isProvisional));
      setEditJsonText(JSON.stringify(norm?.reportJson ?? {}, null, 2));
    } catch (err) {
      toast.error(err.message || "Gagal mengambil detail report.");
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleGenerate(event) {
    event.preventDefault();
    if (!genPlanId.trim()) {
      setGenError("Weekly Plan wajib dipilih atau diisi ID-nya.");
      return;
    }
    setGenError("");
    setGenerating(true);
    try {
      await api("/weekly-reports/generate", {
        method: "POST",
        body: {
          weeklyPlanId: genPlanId.trim(),
          force: genForce,
        },
      });
      toast.success("Weekly report berhasil di-generate.");
      setGenOpen(false);
      setGenPlanId("");
      setGenForce(false);
      await fetchReports(clientFilter);
    } catch (err) {
      const msg = err.message || "Gagal generate weekly report.";
      setGenError(msg);
      toast.error(msg);
    } finally {
      setGenerating(false);
    }
  }

  async function handleSaveEdit(event) {
    event.preventDefault();
    if (!detailReport) return;

    let parsedJson;
    try {
      parsedJson = JSON.parse(editJsonText);
      if (parsedJson === null || typeof parsedJson !== "object" || Array.isArray(parsedJson)) {
        throw new Error("reportJson harus berupa JSON object.");
      }
    } catch (err) {
      setEditServerError(`reportJson tidak valid: ${err.message}`);
      return;
    }

    setEditServerError("");
    setSavingEdit(true);
    try {
      await api(`/weekly-reports/${detailReport.id}`, {
        method: "PATCH",
        body: {
          aiEvaluation: editAiEval.trim(),
          isProvisional: editProvisional,
          reportJson: parsedJson,
        },
      });
      toast.success("Weekly report berhasil diperbarui.");
      setDetailReport(null);
      await fetchReports(clientFilter);
    } catch (err) {
      const msg = err.message || "Gagal memperbarui weekly report.";
      setEditServerError(msg);
      toast.error(msg);
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await api(`/weekly-reports/${deleteTarget.id}`, { method: "DELETE" });
      toast.success("Weekly report berhasil dihapus.");
      if (detailReport?.id === deleteTarget.id) {
        setDetailReport(null);
      }
      setDeleteTarget(null);
      await fetchReports(clientFilter);
    } catch (err) {
      const msg = err.message || "Gagal menghapus weekly report.";
      setDeleteError(msg);
      toast.error(msg);
    } finally {
      setDeleting(false);
    }
  }

  const columns = [
    {
      key: "client",
      label: "Klien & Periode",
      render: (rep) => (
        <div>
          <p className="font-semibold text-white">
            {rep.clientName ?? clientMap.get(rep.clientId) ?? rep.clientId ?? "-"}
          </p>
          <p className="mt-0.5 font-mono text-xs text-zinc-400">
            Minggu #{rep.weekNumber} · {formatDate(rep.periodStart)} –{" "}
            {formatDate(rep.periodEnd)}
          </p>
        </div>
      ),
    },
    {
      key: "compliance",
      label: "Compliance Score",
      render: (rep) => (
        <Badge variant={scoreVariant(rep.complianceScore)}>
          {rep.complianceScore !== null && rep.complianceScore !== undefined
            ? `${Math.round(Number(rep.complianceScore))}%`
            : "N/A"}
        </Badge>
      ),
    },
    {
      key: "breakdown",
      label: "Workout / Meal / Step",
      render: (rep) => (
        <div className="flex flex-wrap gap-1.5 font-mono text-xs">
          <span className="rounded bg-[#12E6DF]/12 px-2 py-0.5 text-[#12E6DF]">
            W: {formatPct(rep.workoutPercentage)}
          </span>
          <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
            M: {formatPct(rep.mealPercentage)}
          </span>
          <span className="rounded bg-zinc-500/20 px-2 py-0.5 text-zinc-300">
            S: {formatPct(rep.stepPercentage)}
          </span>
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (rep) =>
        rep.isProvisional ? (
          <Badge variant="warning">Sementara</Badge>
        ) : (
          <Badge variant="success">Final</Badge>
        ),
    },
    {
      key: "actions",
      label: "Aksi",
      headerClassName: "text-right",
      cellClassName: "text-right",
      render: (rep) => (
        <div className="inline-flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => openDetailModal(rep.id)}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Detail / Edit</span>
          </Button>
          <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={() => {
              setDeleteError("");
              setDeleteTarget(rep);
            }}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Hapus</span>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-[#12E6DF]">Administrasi</p>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Manajemen Weekly Reports
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Tinjau skor kepatuhan 60% workout + 40% meal, status provisional,
            evaluasi AI, serta generate atau edit laporan mingguan.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="md"
          onClick={() => {
            setGenError("");
            setGenOpen(true);
          }}
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>Generate Report</span>
        </Button>
      </div>

      {/* Filter Bar */}
      <Card>
        <CardContent className="p-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchReports(clientFilter);
            }}
            className="grid gap-4 md:grid-cols-[1.5fr_auto]"
          >
            <AdminFormField label="Filter Klien" htmlFor="wr-filter-client">
              <Select
                id="wr-filter-client"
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

            <div className="flex items-end gap-2">
              <Button type="submit" variant="primary" size="md">
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span>Filter</span>
              </Button>
              {clientFilter && (
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => {
                    setClientFilter("");
                    fetchReports("");
                  }}
                >
                  Reset
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Reports Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#12E6DF]/12 text-[#12E6DF]">
              <FileBarChart2 className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <CardTitle>Daftar Laporan Mingguan</CardTitle>
              <CardDescription>
                Langkah kaki (S) ditampilkan sebagai metrik tambahan dan tidak masuk bobot skor.
              </CardDescription>
            </div>
          </div>
          <Badge variant="primary">{reports.length} laporan</Badge>
        </CardHeader>

        <CardContent>
          <AdminTable
            columns={columns}
            rows={reports}
            loading={loading}
            error={error}
            onRetry={() => fetchReports(clientFilter)}
            emptyIcon={FileBarChart2}
            emptyTitle="Belum ada weekly report"
            emptyDescription="Gunakan tombol Generate Report untuk membuat laporan dari weekly plan."
          />
        </CardContent>
      </Card>

      {/* Generate Report Modal */}
      <Dialog
        open={genOpen}
        onClose={generating ? undefined : () => setGenOpen(false)}
        title="Generate Weekly Report"
        subtitle="Pilih Weekly Plan yang akan dihitung kepatuhannya."
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleGenerate} className="space-y-4">
          {genError && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/25 bg-red-500/10 p-3 text-xs font-medium text-red-200"
            >
              {genError}
            </div>
          )}

          <AdminFormField label="Pilih Weekly Plan" htmlFor="gen-plan-select">
            <Select
              id="gen-plan-select"
              value={genPlanId}
              onChange={(e) => setGenPlanId(e.target.value)}
            >
              <option value="">Pilih dari daftar plan...</option>
              {weeklyPlans.map((p) => (
                <option key={p.id} value={p.id}>
                  Minggu #{p.week_number} ·{" "}
                  {p.client_name ?? clientMap.get(p.client_id) ?? p.client_id} (
                  {formatDate(p.start_date)})
                </option>
              ))}
            </Select>
          </AdminFormField>

          <AdminFormField
            label="Atau Masukkan Weekly Plan ID Manual"
            htmlFor="gen-plan-id"
            required
          >
            <Input
              id="gen-plan-id"
              value={genPlanId}
              onChange={(e) => setGenPlanId(e.target.value)}
              placeholder="UUID weekly plan..."
            />
          </AdminFormField>

          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-zinc-300">
            <input
              type="checkbox"
              checked={genForce}
              onChange={(e) => setGenForce(e.target.checked)}
              className="h-4 w-4 rounded border-white/20 bg-[#131617] accent-[#12E6DF]"
            />
            <span>Force regenerate (timpa report yang sudah ada)</span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              disabled={generating}
              onClick={() => setGenOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" variant="primary" loading={generating}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Generate</span>
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Detail & Edit Report Modal */}
      <Dialog
        open={Boolean(detailReport) || detailLoading}
        onClose={savingEdit ? undefined : () => setDetailReport(null)}
        title={
          detailReport
            ? `Detail & Edit Report · Minggu #${detailReport.weekNumber}`
            : "Memuat detail report..."
        }
        subtitle={
          detailReport
            ? `${
                detailReport.clientName ??
                clientMap.get(detailReport.clientId) ??
                detailReport.clientId
              } · ${formatDate(detailReport.periodStart)} – ${formatDate(
                detailReport.periodEnd
              )}`
            : ""
        }
        maxWidth="max-w-2xl"
      >
        {detailLoading && !detailReport ? (
          <div className="py-10 text-center text-sm text-zinc-400">
            Memuat detail laporan...
          </div>
        ) : detailReport ? (
          <form onSubmit={handleSaveEdit} className="space-y-5">
            {/* Metric Summary Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-white/[0.08] bg-[#131617] p-3">
                <p className="text-[11px] font-semibold text-zinc-400">Compliance</p>
                <p className="mt-1 font-mono text-lg font-bold text-[#12E6DF]">
                  {formatPct(detailReport.complianceScore)}
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#131617] p-3">
                <p className="text-[11px] font-semibold text-zinc-400">Workout (60%)</p>
                <p className="mt-1 font-mono text-lg font-bold text-white">
                  {formatPct(detailReport.workoutPercentage)}
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#131617] p-3">
                <p className="text-[11px] font-semibold text-zinc-400">Meal (40%)</p>
                <p className="mt-1 font-mono text-lg font-bold text-emerald-300">
                  {formatPct(detailReport.mealPercentage)}
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#131617] p-3">
                <p className="text-[11px] font-semibold text-zinc-400">Steps (NEAT)</p>
                <p className="mt-1 font-mono text-lg font-bold text-zinc-200">
                  {formatPct(detailReport.stepPercentage)}
                </p>
              </div>
            </div>

            {detailReport.summaryText && (
              <div className="rounded-xl border border-white/[0.08] bg-[#131617] p-3.5 text-xs leading-relaxed text-zinc-300">
                <p className="mb-1 font-semibold text-zinc-400">Ringkasan Deterministik</p>
                {detailReport.summaryText}
              </div>
            )}

            {editServerError && (
              <div
                role="alert"
                className="rounded-xl border border-red-500/25 bg-red-500/10 p-3 text-xs font-medium text-red-200"
              >
                {editServerError}
              </div>
            )}

            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-zinc-300">
              <input
                type="checkbox"
                checked={editProvisional}
                onChange={(e) => setEditProvisional(e.target.checked)}
                className="h-4 w-4 rounded border-white/20 bg-[#131617] accent-[#12E6DF]"
              />
              <span>Tandai sebagai laporan sementara (isProvisional)</span>
            </label>

            <AdminFormField label="Evaluasi AI (aiEvaluation)" htmlFor="edit-ai-eval">
              <Textarea
                id="edit-ai-eval"
                value={editAiEval}
                onChange={(e) => setEditAiEval(e.target.value)}
                placeholder="Tulis atau sesuaikan evaluasi mingguan..."
              />
            </AdminFormField>

            <AdminFormField
              label="Payload reportJson (JSON Object)"
              htmlFor="edit-report-json"
              hint="Pastikan format JSON valid sebelum menyimpan."
            >
              <Textarea
                id="edit-report-json"
                className="min-h-[180px] font-mono text-xs"
                value={editJsonText}
                onChange={(e) => setEditJsonText(e.target.value)}
              />
            </AdminFormField>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="secondary"
                disabled={savingEdit}
                onClick={() => setDetailReport(null)}
              >
                Tutup
              </Button>
              <Button type="submit" variant="primary" loading={savingEdit}>
                Simpan Perubahan
              </Button>
            </div>
          </form>
        ) : null}
      </Dialog>

      {/* Confirm Delete Report */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        error={deleteError}
        title="Hapus Weekly Report?"
        description={`Anda akan menghapus laporan Minggu #${
          deleteTarget?.weekNumber ?? "-"
        }. Tindakan ini permanen dan tidak dapat dibatalkan.`}
        confirmLabel="Ya, Hapus Report"
      />
    </div>
  );
}
