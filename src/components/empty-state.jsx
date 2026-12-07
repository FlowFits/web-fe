import { Inbox } from "lucide-react";

export function EmptyState({
  title = "Belum ada data",
  description = "Data akan muncul secara otomatis setelah aktivitas tercatat.",
  icon: Icon = Inbox,
  action = null,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/12 bg-[#181B1D]/60 px-6 py-12 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#12E6DF]/25 bg-[#12E6DF]/10 text-[#12E6DF]">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <h2 className="text-base font-bold text-white">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm text-zinc-400 leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export default EmptyState;
