"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { UserPlus, Copy, Check, Clock, AlertCircle, X, KeyRound } from "lucide-react";
import {
  createTrainerInvite,
  fetchTrainerInvites,
  approveTrainerInvite,
  rejectTrainerInvite,
} from "../../../lib/api";

export default function ClientInviteManager() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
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

  async function loadInvites() {
    try {
      const res = await fetchTrainerInvites();
      const list = res?.data?.invites || [];
      setInvites(list);
      if (res?.data?.trainerCode) {
        setTrainerCode(res.data.trainerCode);
      }
      if (list.some((inv) => inv.initiated_by === "CLIENT" && inv.status === "PENDING")) {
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
      <div className="flex gap-2 items-center flex-wrap">
        {trainerCode && (
          <button
            type="button"
            onClick={() => handleCopy(trainerCode)}
            title="Salin Kode Coach untuk dibagikan ke klien di aplikasi mobile"
            className="button button-secondary text-xs flex items-center gap-1.5"
          >
            <KeyRound className="w-3.5 h-3.5 text-[#12E6DF]" />
            <span>Kode Coach:</span>
            <span className="font-mono font-bold text-[#12E6DF]">{trainerCode}</span>
            {copiedCode === trainerCode ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-gray-400" />
            )}
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowInvitesList(!showInvitesList)}
          className="button button-secondary text-xs"
        >
          <Clock className="w-4 h-4 mr-1.5 inline" />
          {showInvitesList
            ? "Sembunyikan Undangan"
            : pendingClientRequests.length > 0
            ? `Permintaan Masuk (${pendingClientRequests.length})`
            : `Riwayat Undangan (${invites.length})`}
        </button>

        <button
          type="button"
          onClick={() => {
            setIsOpen(true);
            setError("");
            setSuccessInfo(null);
          }}
          className="button button-primary text-xs"
        >
          <UserPlus className="w-4 h-4 mr-1.5 inline" />
          + Undang Klien
        </button>
      </div>

      {/* Modal Dialog Undang Klien */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#202324] p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#12E6DF]" />
                Undang Klien Baru
              </h2>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="mt-3 text-xs text-gray-400">
              Masukkan email klien. Undangan akan berstatus <strong>PENDING</strong> dan dikirim ke notifikasi aplikasi mobile serta email klien hingga klien menyetujuinya.
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {successInfo && (
              <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-300 space-y-2">
                <p className="font-semibold text-emerald-400 mb-1">
                  ✓ Undangan berhasil dibuat (Menunggu Persetujuan Klien)
                </p>
                <p className="text-gray-300">
                  Klien dapat menyetujui dari notifikasi aplikasi mobile atau memasukkan kode berikut:
                </p>
                <div className="mt-2 flex items-center justify-between bg-black/40 rounded-lg p-2.5 border border-white/10">
                  <span className="font-mono font-bold text-sm tracking-wider text-[#12E6DF]">
                    {successInfo.invite?.invite_code || successInfo.invite?.inviteCode}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        successInfo.invite?.invite_code || successInfo.invite?.inviteCode
                      )
                    }
                    className="button button-secondary text-xs py-1 px-2.5"
                  >
                    {copiedCode ===
                    (successInfo.invite?.invite_code || successInfo.invite?.inviteCode) ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span className="ml-1">
                      {copiedCode ===
                      (successInfo.invite?.invite_code || successInfo.invite?.inviteCode)
                        ? "Tersalin"
                        : "Salin"}
                    </span>
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={handleSendInvite} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="invite-email"
                  className="block text-xs font-semibold text-gray-300 mb-1"
                >
                  Email Klien
                </label>
                <input
                  id="invite-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="klien@email.com"
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#17191A] px-3.5 py-2.5 text-sm text-white placeholder-gray-500 focus:border-[#12E6DF] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="button button-secondary text-xs"
                >
                  Tutup
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="button button-primary text-xs"
                >
                  {loading ? "Memproses..." : "Kirim Undangan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Panel Daftar Undangan & Permintaan Masuk */}
      {showInvitesList && (
        <section className="panel w-full basis-full mt-2">
          <h2 className="text-sm font-bold text-gray-300 mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#12E6DF]" />
            Undangan &amp; Permintaan Koneksi Klien
          </h2>

          {error && (
            <div className="mb-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {invites.length === 0 ? (
            <p className="text-xs text-gray-400">
              Belum ada riwayat undangan atau permintaan masuk.
            </p>
          ) : (
            <div className="table-wrapper">
              <table className="data-table text-xs">
                <thead>
                  <tr>
                    <th>Klien</th>
                    <th>Arah</th>
                    <th>Kode</th>
                    <th>Status</th>
                    <th>Kedaluwarsa</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {invites.map((inv) => {
                    const isClientRequest = inv.initiated_by === "CLIENT";
                    const isPending = inv.status === "PENDING";
                    return (
                      <tr key={inv.id}>
                        <td>
                          <div className="font-semibold text-white">
                            {inv.client_name || inv.client_email}
                          </div>
                          {inv.client_name && (
                            <div className="text-[11px] text-gray-400">
                              {inv.client_email}
                            </div>
                          )}
                        </td>
                        <td>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              isClientRequest
                                ? "bg-sky-500/20 text-sky-300"
                                : "bg-white/10 text-gray-300"
                            }`}
                          >
                            {isClientRequest ? "Permintaan Klien" : "Undangan Coach"}
                          </span>
                        </td>
                        <td>
                          <span className="font-mono font-semibold text-[#12E6DF]">
                            {inv.invite_code}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              inv.status === "ACCEPTED"
                                ? "bg-emerald-500/20 text-emerald-400"
                                : inv.status === "EXPIRED" || inv.status === "REJECTED"
                                ? "bg-red-500/20 text-red-400"
                                : "bg-amber-500/20 text-amber-400"
                            }`}
                          >
                            {inv.status}
                          </span>
                        </td>
                        <td className="text-gray-400">
                          {String(inv.expires_at).slice(0, 10)}
                        </td>
                        <td>
                          {isClientRequest && isPending ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={actionId === inv.id}
                                onClick={() => handleApprove(inv.id)}
                                className="rounded-lg bg-emerald-500/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/30"
                              >
                                Terima
                              </button>
                              <button
                                type="button"
                                disabled={actionId === inv.id}
                                onClick={() => handleReject(inv.id)}
                                className="rounded-lg bg-red-500/20 px-2.5 py-1 text-[11px] font-semibold text-red-300 hover:bg-red-500/30"
                              >
                                Tolak
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleCopy(inv.invite_code)}
                              className="text-gray-400 hover:text-white flex items-center gap-1"
                            >
                              {copiedCode === inv.invite_code ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                              <span>
                                {copiedCode === inv.invite_code ? "Tersalin" : "Salin"}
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
        </section>
      )}
    </>
  );
}
