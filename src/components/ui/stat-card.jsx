import { cn } from "../../lib/utils";
import { Card } from "./card";

const iconToneMap = {
  primary: "bg-[#12E6DF]/12 text-[#12E6DF] border-[#12E6DF]/20",
  success: "bg-emerald-500/12 text-emerald-400 border-emerald-500/20",
  warning: "bg-amber-500/12 text-amber-400 border-amber-500/20",
  danger: "bg-red-500/12 text-red-400 border-red-500/20",
  info: "bg-sky-500/12 text-sky-400 border-sky-500/20",
};

export function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  tone = "primary",
  accent = "none",
  className,
}) {
  return (
    <Card
      variant="interactive"
      accent={accent}
      className={cn("p-5 flex flex-col justify-between gap-4", className)}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          {label}
        </span>
        {Icon && (
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border",
              iconToneMap[tone] || iconToneMap.primary
            )}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
          </div>
        )}
      </div>

      <div>
        <div className="font-mono text-3xl font-bold tracking-tight text-white tabular-nums">
          {value}
        </div>
        {subtext && (
          <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">
            {subtext}
          </p>
        )}
      </div>
    </Card>
  );
}
