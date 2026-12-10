"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  UserPlus,
  Copy,
  Check,
  Clock,
  AlertCircle,
  KeyRound,
} from "lucide-react";
import { Dialog } from "../../../components/dialog";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
} from "../../../components/ui";
import {
  createTrainerInvite,
  fetchTrainerInvites,
  approveTrainerInvite,
  rejectTrainerInvite,
} from "../../../lib/api";

export default function ClientInviteManager() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = useState(
    () => searchParams.get("invite") === "1"
  );
  const [showInvitesList, setShowInvitesList] = useState(false);
  const [email, setEmail] = useState("");
  const [invites, setInvites] = useState([]);
  const [trainerCode, setTrainerCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [error, setError] = useState("");
  const [successInfo, setSuccessInfo] = useState(null);
  const [copiedCode, setCopiedCode] = useState(null);

  useEffect(() => {
    loadInvites();
  }, []);

  // Topbar "Klien baru" dan tautan lain memakai ?invite=1 untuk membuka dialog.
  useEffect(() => {
    if (searchParams.get("invite") === "1") {
      router.replace("/clients");
    }
  }, [searchParams, router]);

  async function loadInvites() {
    try {
      const res = await fetchTrainerInvites();
      const list = res?.data?.invites || [];
      setInvites(list);
      if (res?.data?.trainerCode) {
        setTrainerCode(res.data.trainerCode);
      }
      if (
        list.some(
          (inv) => inv.initiated_by === "CLIENT" && inv.status === "PENDING"
        )
      ) {
        setShowInvitesList(true);
      }
    } catch {
      // Ignored if trainer has no invites yet
    }
  }

  async function handleSendInvite(e) {
    e.preventDefault();
    if (!email.trim()) return;

    setError("");
    setSuccessInfo(null);
    setLoading(true);

    try {
      const res = await createTrainerInvite(email.trim());
      setEmail("");
      setSuccessInfo(res.data);
      await loadInvites();
      router.refresh();
    } catch (err) {
      setError(err.message || "Gagal membuat undangan.");
    } finally {
      setLoading(false);
    }
  }

  async function handleApprove(inviteId) {
    setActionId(inviteId);
    setError("");
    try {
      await approveTrainerInvite(inviteId);
      await loadInvites();
      router.refresh();
    } catch (err) {
      setError(err.message || "Gagal menyetujui permintaan klien.");
    } finally {
      setActionId(null);
    }
  }

  async function handleReject(inviteId) {
    setActionId(inviteId);
    setError("");
    try {
      await rejectTrainerInvite(inviteId);
      await loadInvites();
      router.refresh();
    } catch (err) {
      setError(err.message || "Gagal menolak permintaan klien.");
    } finally {
      setActionId(null);
    }
  }

  function handleCopy(code) {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2000);
    }
  }

  const pendingClientRequests = invites.filter(
    (inv) => inv.initiated_by === "CLIENT" && inv.status === "PENDING"
  );

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {trainerCode && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => handleCopy(trainerCode)}
            title="Salin kode trainer untuk dibagikan ke klien di aplikasi mobile"
          >
            <KeyRound className="h-3.5 w-3.5 text-[#12E6DF]" />
            <span>Kode trainer:</span>
            <span className="font-mono font-bold text-[#12E6DF]">
              {trainerCode}
            </span>
            {copiedCode === trainerCode ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-zinc-400" />
            )}
          </Button>
        )}

        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => setShowInvitesList(!showInvitesList)}
        >
          <Clock className="h-3.5 w-3.5" />
          <span>
            {showInvitesList
              ? "Sembunyikan undangan"
              : pendingClientRequests.length > 0
              ? `Permintaan masuk (${pendingClientRequests.length})`
              : `Riwayat undangan (${invites.length})`}
          </span>
        </Button>

        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={() => {
            setIsOpen(true);
            setError("");
            setSuccessInfo(null);
          }}
        >
          <UserPlus className="h-3.5 w-3.5" />
          <span>Undang klien</span>
        </Button>
      </div>

      {/* Modal Dialog Undang Klien */}
      <Dialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        title="Undang klien baru"
        icon={<UserPlus className="h-5 w-5 text-[#12E6DF]" />}
      >
        <p className="mt-2 text-xs leading-relaxed text-zinc-400">
          Masukkan email klien. Undangan akan berstatus{" "}
          <strong className="text-zinc-200">Menunggu</strong> dan dikirim ke
          notifikasi aplikasi mobile serta email klien hingga klien
          menyetujuinya.
        </p>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successInfo && (
          <div className="mt-4 space-y-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-300">
            <p className="font-semibold text-emerald-400">
              Undangan berhasil dibuat, menunggu persetujuan klien
            </p>
            <p className="text-zinc-300">
              Klien dapat menyetujui dari notifikasi aplikasi mobile atau
              memasukkan kode berikut:
            </p>
            <div className="mt-2 flex items-center justify-between rounded-lg border border-white/10 bg-[#121516] p-2.5">
              <span className="font-mono text-sm font-bold tracking-wider text-[#12E6DF]">
                {successInfo.invite?.invite_code ||
                  successInfo.invite?.inviteCode}
              </span>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() =>
                  handleCopy(
                    successInfo.invite?.invite_code ||
                      successInfo.invite?.inviteCode
                  )
                }
              >
                {copiedCode ===
                (successInfo.invite?.invite_code ||
                  successInfo.invite?.inviteCode) ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>
                  {copiedCode ===
                  (successInfo.invite?.invite_code ||
                    successInfo.invite?.inviteCode)
                    ? "Tersalin"
                    : "Salin"}
                </span>
              </Button>
            </div>
          </div>
        )}

        <form onSubmit={handleSendInvite} className="mt-5 space-y-4">
          <div>
            <Label htmlFor="invite-email">Email klien</Label>
            <Input
              id="invite-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="klien@email.com"
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setIsOpen(false)}
            >
              Tutup
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={loading}>
              {loading ? "Memproses..." : "Kirim undangan"}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Panel Daftar Undangan & Permintaan Masuk */}
      {showInvitesList && (
        <Card className="mt-2 w-full basis-full">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#12E6DF]" />
              <CardTitle className="text-sm">
                Undangan dan permintaan koneksi klien
              </CardTitle>
            </div>
            <Badge variant="neutral">{invites.length} entri</Badge>
          </CardHeader>

          <CardContent>
            {error && (
              <div className="mb-3 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {invites.length === 0 ? (
              <p className="text-xs text-zinc-400">
                Belum ada riwayat undangan atau permintaan masuk.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/[0.08] text-xs font-semibold text-zinc-400">
                      <th className="pb-2.5 pr-4 font-semibold">Klien</th>
                      <th className="pb-2.5 pr-4 font-semibold">Arah</th>
                      <th className="pb-2.5 pr-4 font-semibold">Kode</th>
                      <th className="pb-2.5 pr-4 font-semibold">Status</th>
                      <th className="pb-2.5 pr-4 font-semibold">Kedaluwarsa</th>
                      <th className="pb-2.5 font-semibold">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {invites.map((inv) => {
                      const isClientRequest = inv.initiated_by === "CLIENT";
                      const isPending = inv.status === "PENDING";
                      const statusVariant =
                        inv.status === "ACCEPTED"
                          ? "success"
                          : inv.status === "EXPIRED" ||
                            inv.status === "REJECTED"
                          ? "danger"
                          : "warning";

                      return (
                        <tr key={inv.id} className="hover:bg-white/[0.02]">
                          <td className="py-3 pr-4">
                            <div className="font-semibold text-white">
                              {inv.client_name || inv.client_email}
                            </div>
                            {inv.client_name && (
                              <div className="text-xs text-zinc-400">
                                {inv.client_email}
                              </div>
                            )}
                          </td>
                          <td className="py-3 pr-4">
                            <Badge variant={isClientRequest ? "info" : "neutral"}>
                              {isClientRequest
                                ? "Permintaan Klien"
                                : "Undangan trainer"}
                            </Badge>
                          </td>
                          <td className="py-3 pr-4">
                            <span className="font-mono font-semibold text-[#12E6DF]">
                              {inv.invite_code}
                            </span>
                          </td>
                          <td className="py-3 pr-4">
                            <Badge variant={statusVariant}>{inv.status}</Badge>
                          </td>
                          <td className="py-3 pr-4 font-mono text-zinc-400">
                            {String(inv.expires_at).slice(0, 10)}
                          </td>
                          <td className="py-3">
                            {isClientRequest && isPending ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={actionId === inv.id}
                                  onClick={() => handleApprove(inv.id)}
                                  className="rounded-lg bg-emerald-500/20 px-2.5 py-1 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/30 cursor-pointer disabled:opacity-50"
                                >
                                  Terima
                                </button>
                                <button
                                  type="button"
                                  disabled={actionId === inv.id}
                                  onClick={() => handleReject(inv.id)}
                                  className="rounded-lg bg-red-500/20 px-2.5 py-1 text-xs font-semibold text-red-300 transition hover:bg-red-500/30 cursor-pointer disabled:opacity-50"
                                >
                                  Tolak
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleCopy(inv.invite_code)}
                                className="inline-flex items-center gap-1 text-zinc-400 transition hover:text-white cursor-pointer"
                              >
                                {copiedCode === inv.invite_code ? (
                                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                                <span>
                                  {copiedCode === inv.invite_code
                                    ? "Tersalin"
                                    : "Salin"}
                                </span>
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </>
  );
}
