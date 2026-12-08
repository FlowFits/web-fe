"use client";

import { useEffect, useState, useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  CheckCircle2,
  Code2,
  FileBarChart2,
  Lock,
  Send,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import {
  Badge,
  Button,
  Input,
  Label,
  Select,
  Textarea,
} from "../../../components/ui";

import {
  approvePlanAction,
  generatePlanAction,
  generateReportAction,
  lockPlanAction,
  overridePlanAction,
  publishPlanAction,
} from "./actions";

function SubmitButton({ children, variant = "primary", size = "md", disabled = false }) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      variant={variant}
      size={size}
      loading={pending}
      disabled={disabled}
    >
      {children}
    </Button>
  );
}

function ActionMessage({ state }) {
  useEffect(() => {
    if (!state?.message) return;
    if (state.success) {
      toast.success(state.message);
    } else {
      toast.error(state.message);
    }
  }, [state]);

  if (!state?.message) return null;

  return (
    <p
      role="status"
      className={`mt-2.5 text-xs font-medium ${
        state.success ? "text-emerald-300" : "text-red-400"
      }`}
    >
      {state.message}
    </p>
  );
}

function toDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  const text = String(value).replace(" ", "T");
  const parsed = new Date(text);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatRemaining(target, now) {
  if (!target) return null;
  const diff = target.getTime() - now;
  if (diff <= 0) return "sudah lewat";

  const totalMinutes = Math.floor(diff / 60000);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) return `${days} hari ${hours} jam`;
  if (hours > 0) return `${hours} jam ${minutes} menit`;
  return `${minutes} menit`;
}

function formatDateText(date) {
  return date.toLocaleString("id-ID", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDateTime(value) {
  const date = toDate(value);
  if (!date) return "-";
  return formatDateText(date);
}

export function ReviewCountdown({ publishAt, editLockedAt, publishedAt, locked }) {
  const [now, setNow] = useState(null);

  useEffect(() => {
    const initial = setTimeout(() => setNow(Date.now()), 0);
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => {
      clearTimeout(initial);
      clearInterval(timer);
    };
  }, []);

  const publishTarget = toDate(publishAt);
  const lockTarget = toDate(editLockedAt);
  const isPublished = Boolean(publishedAt);

  if (now == null) {
    return (
      <p className="mt-2 text-xs text-zinc-500">Menghitung jadwal review...</p>
    );
  }

  const publishRemaining = !isPublished ? formatRemaining(publishTarget, now) : null;
  const lockRemaining = !locked ? formatRemaining(lockTarget, now) : null;

  return (
    <div className="mt-2.5 flex flex-wrap gap-2 text-xs">
      {!isPublished && publishTarget && (
        <span className="rounded-lg border border-[#12E6DF]/20 bg-[#12E6DF]/8 px-2.5 py-1 text-zinc-300">
          <strong className="text-[#12E6DF]">Publish otomatis:</strong>{" "}
          {formatDateText(publishTarget)} ({publishRemaining})
        </span>
      )}

      {isPublished && (
        <span className="rounded-lg border border-emerald-500/20 bg-emerald-500/8 px-2.5 py-1 text-zinc-300">
          <strong className="text-emerald-300">Terlihat klien</strong> sejak{" "}
          {formatDateTime(publishedAt)}
        </span>
      )}

      {lockTarget && (
        <span className="rounded-lg border border-amber-500/20 bg-amber-500/8 px-2.5 py-1 text-zinc-300">
          <strong className="text-amber-300">
            {locked ? "Edit dikunci:" : "Batas edit trainer:"}
          </strong>{" "}
          {formatDateTime(editLockedAt)}
          {!locked && lockRemaining ? ` (${lockRemaining})` : ""}
        </span>
      )}
    </div>
  );
}

export function GeneratePlanForm({ clients }) {
  const [state, formAction] = useActionState(generatePlanAction, null);

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <Label htmlFor="ai-client">Klien</Label>
          <Select id="ai-client" name="clientId" required>
            <option value="">Pilih klien...</option>
            {(clients || []).map((client) => (
              <option key={client.client_id} value={client.client_id}>
                {client.client_name || client.client_email || client.client_id}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <Label htmlFor="ai-week-start">Mulai Minggu (Opsional)</Label>
          <Input id="ai-week-start" name="weekStart" type="date" />
        </div>

        <div>
          <Label htmlFor="ai-publish-mode">Mode Publish</Label>
          <Select id="ai-publish-mode" name="publishMode" defaultValue="auto">
            <option value="auto">
              Otomatis (Minggu 1 langsung, Minggu 2+ Senin 06:00)
            </option>
            <option value="schedule">Jadwalkan Senin 06:00</option>
            <option value="now">Publish sekarang</option>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="ai-notes">Catatan Khusus untuk AI (Opsional)</Label>
        <Textarea
          id="ai-notes"
          name="notes"
          rows={2}
          className="min-h-[72px]"
          placeholder="Contoh: klien sedang recovery lutut, hindari gerakan lompatan."
        />
      </div>

      <SubmitButton variant="primary">
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        <span>Generate Plan dengan AI</span>
      </SubmitButton>
      <ActionMessage state={state} />
    </form>
  );
}

export function ApprovePlanForm({ planId, label = "Setujui Plan" }) {
  const [state, formAction] = useActionState(approvePlanAction, null);

  return (
    <div>
      <form action={formAction}>
        <input type="hidden" name="planId" value={planId} />
        <SubmitButton variant="primary" size="sm">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{label}</span>
        </SubmitButton>
      </form>
      <ActionMessage state={state} />
    </div>
  );
}

export function PublishPlanForm({ planId }) {
  const [state, formAction] = useActionState(publishPlanAction, null);

  return (
    <div>
      <form action={formAction}>
        <input type="hidden" name="planId" value={planId} />
        <SubmitButton variant="primary" size="sm">
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Publish Sekarang</span>
        </SubmitButton>
      </form>
      <ActionMessage state={state} />
    </div>
  );
}

export function LockPlanForm({ planId }) {
  const [state, formAction] = useActionState(lockPlanAction, null);

  return (
    <div>
      <form action={formAction}>
        <input type="hidden" name="planId" value={planId} />
        <SubmitButton variant="secondary" size="sm">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kunci Edit</span>
        </SubmitButton>
      </form>
      <ActionMessage state={state} />
    </div>
  );
}

export function GenerateReportForm({ weeklyPlanId }) {
  const [state, formAction] = useActionState(generateReportAction, null);

  return (
    <div>
      <form action={formAction}>
        <input type="hidden" name="weeklyPlanId" value={weeklyPlanId} />
        <SubmitButton variant="secondary" size="sm">
          <FileBarChart2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Buat / Refresh Laporan</span>
        </SubmitButton>
      </form>
      <ActionMessage state={state} />
    </div>
  );
}

export function VersionHistory({ versions }) {
  if (!versions || versions.length === 0) {
    return <p className="text-xs text-zinc-500">Belum ada snapshot versi.</p>;
  }

  return (
    <ol className="space-y-2 text-xs text-zinc-300">
      {versions.map((version) => (
        <li
          key={version.id}
          className="rounded-xl border border-white/[0.08] bg-[#131617] p-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono font-semibold text-[#12E6DF]">
              Versi {version.version}
            </span>
            <span className="text-zinc-500">
              {formatDateTime(version.createdAt)}
            </span>
          </div>
          <p className="mt-1 text-zinc-400">
            {version.editReason || "Snapshot otomatis"}
          </p>
        </li>
      ))}
    </ol>
  );
}

export function ReportSummary({ report }) {
  if (!report) {
    return <p className="text-xs text-zinc-500">Laporan belum dibuat.</p>;
  }

  return (
    <div className="space-y-2.5 text-xs text-zinc-300">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="primary">Skor {report.complianceScore ?? "-"}</Badge>
        {report.isProvisional && <Badge variant="warning">Sementara</Badge>}
        {report.isFullyCompliant && <Badge variant="success">Tuntas</Badge>}
      </div>

      <div className="grid grid-cols-3 gap-2 pt-1">
        <div className="rounded-xl border border-white/[0.07] bg-[#131617] p-2.5">
          <p className="text-[10px] uppercase tracking-wider text-zinc-500">Workout</p>
          <p className="mt-0.5 font-mono font-bold text-white">
            {report.workoutCompleted}/{report.workoutTotal}
          </p>
          <p className="text-[11px] text-[#12E6DF]">{report.workoutPercentage}%</p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-[#131617] p-2.5">
          <p className="text-[10px] uppercase tracking-wider text-zinc-500">Nutrisi</p>
          <p className="mt-0.5 font-mono font-bold text-white">
            {report.mealCompleted}/{report.mealTotal}
          </p>
          <p className="text-[11px] text-emerald-300">{report.mealPercentage}%</p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-[#131617] p-2.5">
          <p className="text-[10px] uppercase tracking-wider text-zinc-500">Langkah</p>
          <p className="mt-0.5 font-mono font-bold text-white">
            {Number(report.stepTotal || 0).toLocaleString("id-ID")}
          </p>
          <p className="text-[11px] text-sky-300">{report.stepPercentage}%</p>
        </div>
      </div>

      {report.mealIntake?.daysOverTarget > 0 && (
        <p className="text-[11px] text-amber-300">
          Asupan melebihi target harian pada {report.mealIntake.daysOverTarget} hari
          (total kelebihan {report.mealIntake.totalExcessCalories} kkal).
        </p>
      )}
      {report.mealSubstitutions?.count > 0 && (
        <p className="text-[11px] text-zinc-400">
          {report.mealSubstitutions.count} makan diganti custom meal
          {report.mealSubstitutions.categories?.length
            ? ` (${report.mealSubstitutions.categories.join(", ")})`
            : ""}
          .
        </p>
      )}

      <p className="text-[11px] text-zinc-500">
        Rumus skor: 60% workout + 40% nutrisi (langkah sebagai indikator tambahan).
      </p>
    </div>
  );
}

function parsePlanJson(raw) {
  if (!raw) return {};
  if (typeof raw === "object") return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function OverridePlanForm({ plan }) {
  const [state, formAction] = useActionState(overridePlanAction, null);
  const initialObj = parsePlanJson(plan.aiRawResponse ?? plan.ai_raw_response);
  const [mode, setMode] = useState("visual"); // "visual" | "json"
  const [jsonText, setJsonText] = useState(() => JSON.stringify(initialObj, null, 2));
  const [jsonError, setJsonError] = useState("");
  const [summaryNote, setSummaryNote] = useState(
    initialObj?.summary || initialObj?.weeklyFocus || ""
  );
  const [dailyStepTarget, setDailyStepTarget] = useState(
    initialObj?.dailyStepTarget ?? initialObj?.stepTarget ?? ""
  );

  const isPublished = Boolean(plan.published_at ?? plan.publishedAt);
  const lockAtRaw = plan.edit_locked_at ?? plan.editLockedAt;
  const lockAtDate = toDate(lockAtRaw);
  const isLockPast =
    lockAtDate != null &&
    !Number.isNaN(lockAtDate.getTime()) &&
    lockAtDate <= new Date();
  const isLocked = Boolean(
    plan.isEditLocked === true ||
      plan.review_state === "LOCKED" ||
      plan.reviewState === "LOCKED" ||
      isLockPast
  );

  function syncVisualToJson(nextSummary, nextSteps) {
    try {
      const current = JSON.parse(jsonText || "{}");
      if (nextSummary !== undefined) current.summary = nextSummary;
      if (nextSteps !== undefined && nextSteps !== "") {
        current.dailyStepTarget = Number(nextSteps);
      }
      setJsonText(JSON.stringify(current, null, 2));
      setJsonError("");
    } catch {
      // Biarkan JSON text apa adanya jika sedang invalid
    }
  }

  return (
    <details className="mt-4 rounded-xl border border-white/[0.08] bg-[#131617] p-4">
      <summary className="flex cursor-pointer items-center justify-between text-sm font-semibold text-[#12E6DF] select-none">
        <span className="inline-flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          <span>Edit / Override Program</span>
        </span>
        <span className="text-xs font-normal text-zinc-500">Klik untuk buka</span>
      </summary>

      {isPublished && !isLocked && (
        <p className="mt-3 rounded-xl border border-amber-500/25 bg-amber-500/8 p-3 text-xs leading-relaxed text-amber-200">
          Program ini sudah terlihat oleh klien. Perubahan akan disimpan sebagai
          versi baru. Hari yang sudah berjalan atau memiliki log tidak dapat diubah.
        </p>
      )}

      {isLocked && (
        <p className="mt-3 rounded-xl border border-red-500/25 bg-red-500/8 p-3 text-xs leading-relaxed text-red-200">
          Batas waktu edit telah berakhir. Program terkunci dan tidak dapat diubah lagi.
        </p>
      )}

      <form action={formAction} className="mt-4 space-y-4">
        <input type="hidden" name="planId" value={plan.id} />

        <div>
          <Label htmlFor={`evaluation-${plan.id}`}>Catatan Evaluasi Trainer</Label>
          <Textarea
            id={`evaluation-${plan.id}`}
            name="evalMessage"
            defaultValue={plan.evalMessage ?? plan.eval_message ?? ""}
            rows={3}
            disabled={isLocked}
            placeholder="Masukkan catatan evaluasi atau arahan untuk klien minggu ini..."
          />
        </div>

        {/* Mode Switcher: Visual vs Raw JSON */}
        <div className="flex items-center justify-between gap-2 border-t border-white/[0.07] pt-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Data Program AI
          </span>
          <div className="inline-flex rounded-lg border border-white/10 bg-[#181B1D] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setMode("visual")}
              className={`rounded-md px-2.5 py-1 font-medium transition cursor-pointer ${
                mode === "visual"
                  ? "bg-[#12E6DF] text-[#0A1011]"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Ringkas
            </button>
            <button
              type="button"
              onClick={() => setMode("json")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition cursor-pointer ${
                mode === "json"
                  ? "bg-[#12E6DF] text-[#0A1011]"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <Code2 className="h-3 w-3" />
              <span>JSON Lanjutan</span>
            </button>
          </div>
        </div>

        {mode === "visual" ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor={`summary-${plan.id}`}>Ringkasan Fokus Mingguan</Label>
              <Input
                id={`summary-${plan.id}`}
                type="text"
                disabled={isLocked}
                value={summaryNote}
                placeholder="Contoh: Fokus hipertrofi upper body & defisit ringan"
                onChange={(e) => {
                  setSummaryNote(e.target.value);
                  syncVisualToJson(e.target.value, undefined);
                }}
              />
            </div>
            <div>
              <Label htmlFor={`steps-${plan.id}`}>Target Langkah Harian</Label>
              <Input
                id={`steps-${plan.id}`}
                type="number"
                min={1000}
                step={500}
                disabled={isLocked}
                value={dailyStepTarget}
                placeholder="Contoh: 8000"
                onChange={(e) => {
                  setDailyStepTarget(e.target.value);
                  syncVisualToJson(undefined, e.target.value);
                }}
              />
            </div>
            <input type="hidden" name="aiRawResponse" value={jsonText} />
          </div>
        ) : (
          <div>
            <Textarea
              id={`response-${plan.id}`}
              name="aiRawResponse"
              value={jsonText}
              rows={9}
              disabled={isLocked}
              spellCheck={false}
              className={`font-mono text-xs ${
                jsonError ? "border-red-400 focus:border-red-400" : ""
              }`}
              onChange={(e) => {
                const raw = e.target.value;
                setJsonText(raw);
                if (!raw.trim()) {
                  setJsonError("");
                  return;
                }
                try {
                  JSON.parse(raw);
                  setJsonError("");
                } catch (err) {
                  setJsonError(`Format JSON tidak valid: ${err.message}`);
                }
              }}
            />
            {jsonError && (
              <p className="mt-1.5 text-xs text-red-400" role="alert">
                {jsonError}
              </p>
            )}
          </div>
        )}

        <div className="pt-1">
          <SubmitButton
            variant="secondary"
            size="sm"
            disabled={isLocked || Boolean(jsonError)}
          >
            Simpan Override
          </SubmitButton>
        </div>

        <ActionMessage state={state} />
      </form>
    </details>
  );
}
