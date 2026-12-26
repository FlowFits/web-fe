"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "../ui";
import { EmptyState } from "../empty-state";

export function AdminTable({
  columns = [],
  rows = [],
  rowKey = (row, index) => row?.id ?? index,
  loading = false,
  error = "",
  onRetry,
  emptyIcon,
  emptyTitle = "Belum ada data",
  emptyDescription = "Data akan tampil di sini setelah tersedia.",
  emptyAction,
  skeletonRows = 6,
}) {
  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-col items-start justify-between gap-3 rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-200 sm:flex-row sm:items-center"
      >
        <div className="flex items-start gap-2.5">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" aria-hidden="true" />
          <span>{error}</span>
        </div>
        {onRetry && (
          <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Coba lagi</span>
          </Button>
        )}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-white/[0.08] text-xs text-zinc-400">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`pb-3 pr-4 font-semibold ${col.headerClassName ?? ""}`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {Array.from({ length: skeletonRows }).map((_, rowIdx) => (
              <tr key={`skeleton-${rowIdx}`}>
                {columns.map((col) => (
                  <td key={col.key} className="py-3.5 pr-4">
                    <div className="h-4 w-24 animate-pulse rounded bg-white/[0.07]" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (!rows || rows.length === 0) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-white/[0.08] text-xs text-zinc-400">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`whitespace-nowrap pb-3 pr-4 font-semibold last:pr-0 ${col.headerClassName ?? ""}`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.06]">
          {rows.map((row, idx) => (
            <tr
              key={typeof rowKey === "function" ? rowKey(row, idx) : row?.[rowKey] ?? idx}
              className="transition-colors hover:bg-white/[0.02]"
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`py-3.5 pr-4 align-top last:pr-0 ${col.cellClassName ?? ""}`}
                >
                  {col.render ? col.render(row, idx) : row?.[col.key] ?? "-"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
