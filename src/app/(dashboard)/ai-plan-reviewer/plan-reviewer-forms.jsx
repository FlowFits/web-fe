"use client";

import { useEffect, useState } from "react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import {
  approvePlanAction,
  generatePlanAction,
  generateReportAction,
  lockPlanAction,
  overridePlanAction,
  publishPlanAction,
} from "./actions";

function SubmitButton({ children, variant = "primary", disabled = false }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending || disabled}
      className={`button ${
        variant === "primary" ? "button-primary" : "button-secondary"
      }`}
      style={{
        opacity: pending || disabled ? 0.6 : 1,
        cursor: pending || disabled ? "not-allowed" : "pointer",
      }}
    >
      {pending ? "Memproses..." : children}
    </button>
  );
}

function ActionMessage({ state }) {
  if (!state?.message) return null;

  return (
    <p
      role="status"
      style={{
        marginTop: 10,
        fontSize: 13,
        color: state.success ? "#34D399" : "#F87171",
      }}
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
      <p className="mt-2 text-xs text-gray-400">
        Menghitung jadwal review...
      </p>
    );
  }

  const publishRemaining = !isPublished ? formatRemaining(publishTarget, now) : null;
  const lockRemaining = !locked ? formatRemaining(lockTarget, now) : null;

  return (
    <div className="mt-2 space-y-1 text-xs text-gray-400">
      {!isPublished && publishTarget && (
        <p>
          <span className="font-semibold text-[#12e6df]">Publish otomatis:</span>{" "}
          {formatDateText(publishTarget)} ({publishRemaining})
        </p>
      )}

      {isPublished && (
        <p>
          <span className="font-semibold text-emerald-300">Sudah terlihat klien</span>{" "}
          sejak {formatDateTime(publishedAt)}
        </p>
      )}

      {lockTarget && (
        <p>
          <span className="font-semibold text-amber-300">
            {locked ? "Edit dikunci:" : "Batas edit trainer:"}
          </span>{" "}
          {formatDateTime(editLockedAt)}
          {!locked && lockRemaining ? ` (${lockRemaining})` : ""}
        </p>
      )}
    </div>
  );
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

export function GeneratePlanForm({ clients }) {
  const [state, formAction] = useActionState(generatePlanAction, null);

  return (
    <form action={formAction} className="space-y-3">
      <div className="grid gap-3 md:grid-cols-3">
        <div>
          <label className="text-xs font-semibold text-gray-400" htmlFor="ai-client">
            Klien
          </label>
          <select
            id="ai-client"
            name="clientId"
            required
            className="mt-1 w-full rounded-lg border border-white/10 bg-[#202324] px-3 py-2 text-sm text-white"
          >
            <option value="">Pilih klien...</option>
            {(clients || []).map((client) => (
              <option key={client.client_id} value={client.client_id}>
                {client.client_name || client.client_email || client.client_id}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold text-gray-400" htmlFor="ai-week-start">
            Mulai minggu (opsional)
          </label>
          <input
            id="ai-week-start"
            name="weekStart"
            type="date"
            className="mt-1 w-full rounded-lg border border-white/10 bg-[#202324] px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-gray-400" htmlFor="ai-publish-mode">
            Mode publish
          </label>
          <select
            id="ai-publish-mode"
            name="publishMode"
            defaultValue="auto"
            className="mt-1 w-full rounded-lg border border-white/10 bg-[#202324] px-3 py-2 text-sm text-white"
          >
            <option value="auto">Otomatis (week 1 langsung, week 2+ Senin 06:00)</option>
            <option value="schedule">Jadwalkan Senin 06:00</option>
            <option value="now">Publish sekarang</option>
          </select>
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold text-gray-400" htmlFor="ai-notes">
          Catatan untuk AI (opsional)
        </label>
        <textarea
          id="ai-notes"
          name="notes"
          rows={2}
          placeholder="Mis. klien sedang recovery lutut, hindari lompatan."
          className="mt-1 w-full rounded-lg border border-white/10 bg-[#202324] px-3 py-2 text-sm text-white"
        />
      </div>

      <SubmitButton variant="primary">Generate Plan dengan AI</SubmitButton>
      <ActionMessage state={state} />
    </form>
  );
}

export function ApprovePlanForm({ planId, label = "Approve Plan" }) {
  const [state, formAction] = useActionState(approvePlanAction, null);

  return (
    <div>
      <form action={formAction}>
        <input type="hidden" name="planId" value={planId} />
        <SubmitButton variant="primary">{label}</SubmitButton>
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
        <SubmitButton variant="primary">Publish Sekarang</SubmitButton>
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
        <SubmitButton variant="secondary">Kunci Edit</SubmitButton>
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
        <SubmitButton variant="secondary">Buat / Refresh Laporan</SubmitButton>
      </form>
      <ActionMessage state={state} />
    </div>
  );
}

export function VersionHistory({ versions }) {
  if (!versions || versions.length === 0) {
    return <p className="text-xs text-gray-400">Belum ada snapshot versi.</p>;
  }

  return (
    <ol className="space-y-2 text-xs text-gray-300">
      {versions.map((version) => (
        <li
          key={version.id}
          className="rounded-lg border border-white/10 bg-white/[0.02] p-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-[#12e6df]">
              Versi {version.version}
            </span>
            <span className="text-gray-400">
              {formatDateTime(version.createdAt)}
            </span>
          </div>
          <p className="mt-1 text-gray-400">
            {version.editReason || "snapshot"}
          </p>
        </li>
      ))}
    </ol>
  );
}

export function ReportSummary({ report }) {
  if (!report) {
    return <p className="text-xs text-gray-400">Laporan belum dibuat.</p>;
  }

  return (
    <div className="space-y-2 text-xs text-gray-300">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-[#12e6df]/10 px-2 py-0.5 font-semibold text-[#12e6df]">
          Skor {report.complianceScore ?? "-"}
        </span>
        {report.isProvisional && (
          <span className="rounded-full bg-amber-400/10 px-2 py-0.5 font-semibold text-amber-300">
            Sementara
          </span>
        )}
        {report.isFullyCompliant && (
          <span className="rounded-full bg-emerald-400/10 px-2 py-0.5 font-semibold text-emerald-300">
            Tuntas
          </span>
        )}
      </div>

      <p>
        Workout: {report.workoutCompleted}/{report.workoutTotal} (
        {report.workoutPercentage}%)
      </p>
      <p>
        Meal: {report.mealCompleted}/{report.mealTotal} ({report.mealPercentage}%)
      </p>
      {report.mealIntake?.daysOverTarget > 0 && (
        <p className="text-amber-300">
          Asupan melebihi target harian pada {report.mealIntake.daysOverTarget} hari
          (total kelebihan {report.mealIntake.totalExcessCalories} kkal).
        </p>
      )}
      {report.mealSubstitutions?.count > 0 && (
        <p className="text-gray-400">
          {report.mealSubstitutions.count} makan diganti custom meal
          {report.mealSubstitutions.categories?.length
            ? ` (${report.mealSubstitutions.categories.join(", ")})`
            : ""}
          .
        </p>
      )}
      <p>
        Langkah: {report.stepTotal}/{report.stepTargetTotal} (
        {report.stepPercentage}%) &middot; tidak masuk skor
      </p>
      <p className="text-gray-500">
        Skor = 60% workout + 40% meal
      </p>
    </div>
  );
}

export function OverridePlanForm({ plan }) {
  const [state, formAction] = useActionState(overridePlanAction, null);
  const [jsonError, setJsonError] = useState("");

  const initialResponse = plan.aiRawResponse ?? plan.ai_raw_response ?? {};
  const isPublished = Boolean(plan.published_at ?? plan.publishedAt);
  const lockAtRaw = plan.edit_locked_at ?? plan.editLockedAt;
  const lockAtDate = lockAtRaw ? new Date(lockAtRaw) : null;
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

  let formattedResponse = "";

  try {
    const parsed =
      typeof initialResponse === "string"
        ? JSON.parse(initialResponse)
        : initialResponse;

    formattedResponse = JSON.stringify(parsed, null, 2);
  } catch {
    formattedResponse = String(initialResponse);
  }

  return (
    <details style={{ marginTop: 16 }}>
      <summary
        style={{
          cursor: "pointer",
          color: "#12E6DF",
          fontWeight: 600,
          fontSize: 14,
        }}
      >
        Edit / Override Plan
      </summary>

      {isPublished && !isLocked && (
        <p className="mt-3 rounded-lg border border-amber-400/20 bg-amber-400/5 p-3 text-xs leading-5 text-amber-200">
          Plan ini sudah terlihat klien. Perubahan disimpan sebagai versi baru.
          Hari yang sudah berjalan atau sudah punya log user tidak bisa diubah.
        </p>
      )}

      {isLocked && (
        <p className="mt-3 rounded-lg border border-red-400/20 bg-red-400/5 p-3 text-xs leading-5 text-red-200">
          Batas edit sudah lewat. Plan terkunci dan tidak bisa diubah lagi.
        </p>
      )}

      <form action={formAction} style={{ marginTop: 16 }}>
        <input type="hidden" name="planId" value={plan.id} />

        <div className="auth-field">
          <label htmlFor={`evaluation-${plan.id}`}>Coach Evaluation</label>

          <textarea
            id={`evaluation-${plan.id}`}
            name="evalMessage"
            defaultValue={plan.evalMessage ?? plan.eval_message ?? ""}
            rows={4}
            placeholder="Masukkan catatan evaluasi..."
            style={{
              width: "100%",
              marginTop: 8,
              padding: 12,
              borderRadius: 8,
              background: "#202324",
              color: "white",
              border: "1px solid #454849",
              resize: "vertical",
            }}
          />
        </div>

        <div className="auth-field" style={{ marginTop: 16 }}>
          <label htmlFor={`response-${plan.id}`}>
            AI Raw Response (JSON)
          </label>

          <textarea
            id={`response-${plan.id}`}
            name="aiRawResponse"
            defaultValue={formattedResponse}
            rows={8}
            placeholder="Masukkan JSON plan..."
            spellCheck={false}
            onChange={(e) => {
              const raw = e.target.value.trim();
              if (!raw) {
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
            style={{
              width: "100%",
              marginTop: 8,
              padding: 12,
              borderRadius: 8,
              background: "#202324",
              color: "white",
              border: jsonError ? "1px solid #f87171" : "1px solid #454849",
              fontFamily: "monospace",
              fontSize: 12,
              resize: "vertical",
            }}
          />
          {jsonError && (
            <p className="mt-1.5 text-xs text-red-400" role="alert">
              {jsonError}
            </p>
          )}
        </div>

        <div style={{ marginTop: 16 }}>
          <SubmitButton variant="secondary" disabled={isLocked || Boolean(jsonError)}>
            Simpan Override
          </SubmitButton>
        </div>

        <ActionMessage state={state} />
      </form>
    </details>
  );
}
