export function EmptyState({
  title = "Belum ada data",
  description = "Data akan muncul secara otomatis setelah aktivitas tercatat.",
  action = null,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/12 bg-[#181B1D]/60 px-6 py-12 text-center">
      <h2 className="text-base font-bold text-white">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-zinc-400">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export default EmptyState;
