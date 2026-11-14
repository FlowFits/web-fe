"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Save, UserCircle } from "lucide-react";
import { api, getUser, logout } from "../../../lib/api";

export default function SettingsForm() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [fullName, setFullName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      const currentUser = getUser();
      if (currentUser) {
        setUser(currentUser);
        setFullName(
          currentUser.fullName ||
            currentUser.full_name ||
            currentUser.name ||
            ""
        );
        setAvatarUrl(
          currentUser.avatarUrl || currentUser.avatar_url || ""
        );
      }
      setLoading(false);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  async function handleSave(event) {
    event.preventDefault();

    setMessage("");
    setError("");

    const userId = user?.id ?? user?.userId ?? user?.user_id;

    if (!userId) {
      setError("ID akun tidak ditemukan. Silakan login kembali.");
      return;
    }

    if (!fullName.trim()) {
      setError("Nama lengkap wajib diisi.");
      return;
    }

    setSaving(true);

    try {
      const response = await api(`/users/${encodeURIComponent(userId)}`, {
        method: "PUT",
        body: {
          fullName: fullName.trim(),
          avatarUrl: avatarUrl.trim() || null,
        },
      });

      const updatedUser = {
        ...user,
        ...(response?.data?.user || {}),
        fullName: fullName.trim(),
        avatarUrl: avatarUrl.trim() || null,
      };

      localStorage.setItem(
        "flowfits_user",
        JSON.stringify(updatedUser)
      );

      setUser(updatedUser);
      setMessage("Profil berhasil diperbarui.");
    } catch (err) {
      setError(err.message || "Gagal memperbarui profil.");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    setError("");
    setLoggingOut(true);

    try {
      await logout();
      router.replace("/login");
      router.refresh();
    } catch (err) {
      setError(err.message || "Gagal melakukan logout.");
      setLoggingOut(false);
    }
  }

  if (loading) {
    return (
      <section className="panel">
        <div className="state-card">
          <p>Memuat informasi profil...</p>
        </div>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="panel">
        <div className="state-card">
          <h2>Session tidak ditemukan</h2>
          <p>Silakan login kembali untuk mengakses pengaturan profil.</p>

          <button
            type="button"
            onClick={() => router.replace("/login")}
            className="button button-primary mt-4"
          >
            Go to Login
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      {/* Profile Information */}
      <section className="panel rounded-xl p-5 md:p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-full bg-[#12e6df]/10 p-3">
            <UserCircle size={24} className="text-[#12e6df]" />
          </div>

          <div>
            <h2 className="text-lg font-bold">Profile Information</h2>
            <p className="text-sm text-gray-400">
              Update your account information.
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label
              htmlFor="fullName"
              className="mb-2 block text-sm font-medium"
            >
              Full Name
            </label>

            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Enter your full name"
              required
              className="w-full rounded-lg border border-white/10 bg-[#202324] px-4 py-3 text-sm text-white outline-none focus:border-[#12e6df]"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium"
            >
              Email Address
            </label>

            <input
              id="email"
              type="email"
              value={user.email || ""}
              readOnly
              className="w-full cursor-not-allowed rounded-lg border border-white/10 bg-[#292d2e] px-4 py-3 text-sm text-gray-400"
            />

            <p className="mt-1 text-xs text-gray-500">
              Email address cannot be changed here.
            </p>
          </div>

          <div>
            <label
              htmlFor="avatarUrl"
              className="mb-2 block text-sm font-medium"
            >
              Avatar URL
            </label>

            <input
              id="avatarUrl"
              type="url"
              value={avatarUrl}
              onChange={(event) => setAvatarUrl(event.target.value)}
              placeholder="https://example.com/avatar.png"
              className="w-full rounded-lg border border-white/10 bg-[#202324] px-4 py-3 text-sm text-white outline-none focus:border-[#12e6df]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Account Role
            </label>

            <div className="w-full rounded-lg border border-white/10 bg-[#292d2e] px-4 py-3 text-sm text-gray-400">
              {user.role || "-"}
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400"
            >
              {error}
            </p>
          )}

          {message && (
            <p
              role="status"
              className="rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-400"
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="button button-primary inline-flex items-center gap-2 disabled:opacity-50"
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </section>

      {/* Account Session */}
      <section className="panel rounded-xl p-5 md:p-6">
        <div className="mb-4">
          <h2 className="text-lg font-bold">Account Security</h2>
          <p className="mt-1 text-sm text-gray-400">
            Manage your current application session.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-semibold">Log Out</h3>
            <p className="mt-1 text-sm text-gray-400">
              Sign out from your FlowFits account on this device.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 px-4 py-2.5 text-sm font-semibold text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
          >
            <LogOut size={17} />
            {loggingOut ? "Logging out..." : "Log Out"}
          </button>
        </div>
      </section>
    </div>
  );
}