"use client";

import { AlertTriangle } from "lucide-react";
import { Dialog } from "../dialog";
import { Button } from "../ui";

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = "Konfirmasi penghapusan",
  description = "Tindakan ini tidak dapat dibatalkan. Lanjutkan?",
  confirmLabel = "Hapus",
  cancelLabel = "Batal",
  loading = false,
  variant = "danger",
  error = "",
}) {
  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} title={title} maxWidth="max-w-md">
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/10 p-3.5 text-sm text-amber-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
          <p className="leading-relaxed">{description}</p>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/25 bg-red-500/10 p-3 text-xs font-medium text-red-200"
          >
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="secondary"
            size="md"
            disabled={loading}
            onClick={onClose}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={variant}
            size="md"
            loading={loading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
