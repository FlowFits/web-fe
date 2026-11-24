const STATUS_STYLES = {
  green: "bg-emerald-400/10 text-emerald-300 border-emerald-400/20",
  yellow: "bg-amber-400/10 text-amber-300 border-amber-400/20",
  red: "bg-red-400/10 text-red-300 border-red-400/20",
};

export function ComplianceBar({ value = 0 }) {
  const safeValue = Math.max(0, Math.min(100, Number(value) || 0));

  return (
    <div className="flex min-w-[120px] items-center gap-2">
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-[#12e6df]"
          style={{ width: `${safeValue}%` }}
        />
      </div>
      <span className="w-10 text-right text-xs font-semibold">
        {safeValue}%
      </span>
    </div>
  );
}

export function ComplianceStatusBadge({ status = "red", value = 0 }) {
  const styles =
    STATUS_STYLES[String(status).toLowerCase()] ?? STATUS_STYLES.red;
  const label =
    status === "green" ? "On track" : status === "yellow" ? "Review" : "At risk";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${styles}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {label} · {Number(value) || 0}%
    </span>
  );
}
