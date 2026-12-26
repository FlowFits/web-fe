"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "../ui";

export function AdminPagination({
  total = null,
  limit = 20,
  offset = 0,
  currentCount = 0,
  onChangeOffset,
  disabled = false,
}) {
  const safeLimit = Math.max(Number(limit) || 20, 1);
  const safeOffset = Math.max(Number(offset) || 0, 0);
  const currentPage = Math.floor(safeOffset / safeLimit) + 1;
  const hasKnownTotal = typeof total === "number" && Number.isFinite(total);
  const totalPages = hasKnownTotal
    ? Math.max(Math.ceil(total / safeLimit), 1)
    : null;

  const canPrev = safeOffset > 0 && !disabled;
  const canNext = hasKnownTotal
    ? safeOffset + safeLimit < total && !disabled
    : currentCount >= safeLimit && !disabled;

  const startItem = currentCount > 0 ? safeOffset + 1 : 0;
  const endItem = safeOffset + currentCount;

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-white/[0.08] pt-4 text-xs text-zinc-400 sm:flex-row">
      <p>
        {hasKnownTotal ? (
          <>
            Menampilkan{" "}
            <span className="font-semibold text-white">
              {startItem}–{endItem}
            </span>{" "}
            dari <span className="font-semibold text-white">{total}</span> data ·
            Halaman <span className="font-semibold text-white">{currentPage}</span>{" "}
            / {totalPages}
          </>
        ) : (
          <>
            Halaman <span className="font-semibold text-white">{currentPage}</span>{" "}
            · Menampilkan{" "}
            <span className="font-semibold text-white">{currentCount}</span> item
          </>
        )}
      </p>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={!canPrev}
          onClick={() => onChangeOffset?.(Math.max(safeOffset - safeLimit, 0))}
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Sebelumnya</span>
        </Button>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={!canNext}
          onClick={() => onChangeOffset?.(safeOffset + safeLimit)}
        >
          <span>Berikutnya</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
