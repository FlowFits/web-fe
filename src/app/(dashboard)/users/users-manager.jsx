"use client";

import { useCallback, useState } from "react";
import {
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { api, useUser } from "../../../lib/api";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Select,
} from "../../../components/ui";
import { Dialog } from "../../../components/dialog";
import {
  AdminFormField,
  AdminPagination,
  AdminTable,
  ConfirmDialog,
} from "../../../components/admin";

const PAGE_SIZE = 20;

const EMPTY_CREATE_FORM = {
  fullName: "",
  email: "",
  password: "",
  role: "CLIENT",
};

function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function roleBadgeVariant(role) {
  const upper = String(role || "").toUpperCase();
  if (upper === "ADMIN") return "warning";
  if (upper === "TRAINER") return "primary";
  return "neutral";
}

function buildQuery(params) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      query.set(key, String(value));
    }
  }
  return query.toString();
}

export function UsersManager({
  initialUsers = [],
  initialTotal = null,
  initialError = "",
  currentUserId = null,
}) {
  const storedUser = useUser();
  const activeUserId = storedUser?.id || currentUserId;

  const [users, setUsers] = useState(initialUsers);
  const [total, setTotal] = useState(initialTotal);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);

  const [qInput, setQInput] = useState("");
  const [roleInput, setRoleInput] = useState("");
  const [filters, setFilters] = useState({ q: "", role: "", offset: 0 });

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState(EMPTY_CREATE_FORM);
  const [createErrors, setCreateErrors] = useState({});
  const [createServerError, setCreateServerError] = useState("");
  const [creating, setCreating] = useState(false);

  const [editUser, setEditUser] = useState(null);
  const [editForm, setEditForm] = useState({
    fullName: "",
    email: "",
    role: "CLIENT",
    password: "",
  });
  const [editErrors, setEditErrors] = useState({});
  const [editServerError, setEditServerError] = useState("");
  const [editing, setEditing] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const fetchUsers = useCallback(async (nextFilters) => {
    setLoading(true);
    setError("");
    try {
      const qs = buildQuery({
        q: nextFilters.q,
        role: nextFilters.role,
        limit: PAGE_SIZE,
        offset: nextFilters.offset,
      });
      const res = await api(`/users?${qs}`);
      const list = res?.data?.users ?? [];
      const paginationTotal =
        typeof res?.data?.pagination?.total === "number"
          ? res.data.pagination.total
          : typeof res?.data?.total === "number"
          ? res.data.total
          : null;
      setUsers(list);
      setTotal(paginationTotal);
    } catch (err) {
      setError(err.message || "Gagal memuat daftar pengguna.");
    } finally {
      setLoading(false);
    }
  }, []);

  function handleApplyFilter(event) {
    event.preventDefault();
    const next = {
      q: qInput.trim(),
      role: roleInput,
      offset: 0,
    };
    setFilters(next);
    fetchUsers(next);
  }

  function handleResetFilter() {
    setQInput("");
    setRoleInput("");
    const next = { q: "", role: "", offset: 0 };
    setFilters(next);
    fetchUsers(next);
  }

  function validateCreate(form) {
    const errs = {};
    if (!form.fullName.trim()) errs.fullName = "Nama lengkap wajib diisi.";
    if (!form.email.trim()) {
      errs.email = "Email wajib diisi.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = "Format email tidak valid.";
    }
    if (!form.password || form.password.length < 6) {
      errs.password = "Password minimal 6 karakter.";
    }
    if (!["CLIENT", "TRAINER", "ADMIN"].includes(form.role)) {
      errs.role = "Role tidak valid.";
    }
    return errs;
  }

  async function handleCreateSubmit(event) {
    event.preventDefault();
    const errs = validateCreate(createForm);
    setCreateErrors(errs);
    setCreateServerError("");
    if (Object.keys(errs).length > 0) return;

    setCreating(true);
    try {
      await api("/users", {
        method: "POST",
        body: {
          fullName: createForm.fullName.trim(),
          email: createForm.email.trim(),
          password: createForm.password,
          role: createForm.role,
        },
      });
      toast.success("User baru berhasil dibuat.");
      setCreateOpen(false);
      setCreateForm(EMPTY_CREATE_FORM);
      await fetchUsers(filters);
    } catch (err) {
      const msg =
        err.status === 409
          ? err.message || "Email sudah terdaftar (409 Conflict)."
          : err.message || "Gagal membuat user baru.";
      setCreateServerError(msg);
      toast.error(msg);
    } finally {
      setCreating(false);
    }
  }

  function openEditModal(user) {
    setEditUser(user);
    setEditForm({
      fullName: user.full_name ?? user.fullName ?? "",
      email: user.email ?? "",
      role: String(user.role || "CLIENT").toUpperCase(),
      password: "",
    });
    setEditErrors({});
    setEditServerError("");
  }

  function validateEdit(form) {
    const errs = {};
    if (!form.fullName.trim()) errs.fullName = "Nama lengkap wajib diisi.";
    if (!form.email.trim()) {
      errs.email = "Email wajib diisi.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = "Format email tidak valid.";
    }
    if (form.password && form.password.length < 6) {
      errs.password = "Password baru minimal 6 karakter.";
    }
    if (!["CLIENT", "TRAINER", "ADMIN"].includes(form.role)) {
      errs.role = "Role tidak valid.";
    }
    return errs;
  }

  async function handleEditSubmit(event) {
    event.preventDefault();
    if (!editUser) return;
    const errs = validateEdit(editForm);
    setEditErrors(errs);
    setEditServerError("");
    if (Object.keys(errs).length > 0) return;

    setEditing(true);
    try {
      const payload = {
        fullName: editForm.fullName.trim(),
        email: editForm.email.trim(),
        role: editForm.role,
      };
      if (editForm.password.trim()) {
        payload.password = editForm.password;
      }

      await api(`/users/${editUser.id}`, {
        method: "PUT",
        body: payload,
      });
      toast.success("Data pengguna berhasil diperbarui.");
      setEditUser(null);
      await fetchUsers(filters);
    } catch (err) {
      const msg =
        err.status === 409
          ? err.message ||
            "Konflik: email sudah dipakai atau tidak dapat menurunkan role admin terakhir."
          : err.message || "Gagal memperbarui data pengguna.";
      setEditServerError(msg);
      toast.error(msg);
    } finally {
      setEditing(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await api(`/users/${deleteTarget.id}`, { method: "DELETE" });
      toast.success("Pengguna berhasil dihapus.");
      setDeleteTarget(null);
      await fetchUsers(filters);
    } catch (err) {
      const msg =
        err.status === 409
          ? err.message || "Admin terakhir tidak dapat dihapus."
          : err.message || "Gagal menghapus pengguna.";
      setDeleteError(msg);
      toast.error(msg);
    } finally {
      setDeleting(false);
    }
  }

  const columns = [
    {
      key: "name",
      label: "Nama",
      render: (user) => (
        <div>
          <p className="font-semibold text-white">
            {user.full_name ?? user.fullName ?? "-"}
          </p>
          <p className="mt-0.5 font-mono text-[11px] text-zinc-500">
            {user.id}
          </p>
        </div>
      ),
    },
    {
      key: "email",
      label: "Email",
      render: (user) => <span className="text-zinc-300">{user.email ?? "-"}</span>,
    },
    {
      key: "role",
      label: "Peran",
      render: (user) => (
        <Badge variant={roleBadgeVariant(user.role)}>{user.role ?? "-"}</Badge>
      ),
    },
    {
      key: "created_at",
      label: "Dibuat",
      render: (user) => (
        <span className="font-mono text-xs text-zinc-400">
          {formatDate(user.created_at ?? user.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Aksi",
      headerClassName: "text-right",
      cellClassName: "text-right",
      render: (user) => {
        const isSelf = activeUserId && user.id === activeUserId;
        return (
          <div className="inline-flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => openEditModal(user)}
              aria-label={`Edit ${user.full_name ?? user.email}`}
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Edit</span>
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={isSelf}
              title={isSelf ? "Tidak dapat menghapus akun sendiri" : "Hapus pengguna"}
              onClick={() => {
                setDeleteError("");
                setDeleteTarget(user);
              }}
              aria-label={`Hapus ${user.full_name ?? user.email}`}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hapus</span>
            </Button>
          </div>
        );
      },
    },
  ];

  const hasFilters = Boolean(filters.q || filters.role);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-[#12E6DF]">Administrasi</p>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Manajemen Pengguna
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Kelola akun CLIENT, TRAINER, dan ADMIN FlowFits secara terpusat.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="md"
          onClick={() => {
            setCreateForm(EMPTY_CREATE_FORM);
            setCreateErrors({});
            setCreateServerError("");
            setCreateOpen(true);
          }}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah User</span>
        </Button>
      </div>

      {/* Filter Bar */}
      <Card>
        <CardContent className="p-5">
          <form
            onSubmit={handleApplyFilter}
            className="grid gap-4 md:grid-cols-[1.6fr_1fr_auto]"
          >
            <AdminFormField label="Cari Nama / Email" htmlFor="user-search">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <Input
                  id="user-search"
                  type="search"
                  value={qInput}
                  onChange={(e) => setQInput(e.target.value)}
                  placeholder="Cari nama atau email pengguna..."
                  className="pl-9"
                />
              </div>
            </AdminFormField>

            <AdminFormField label="Filter Role" htmlFor="user-role-filter">
              <Select
                id="user-role-filter"
                value={roleInput}
                onChange={(e) => setRoleInput(e.target.value)}
              >
                <option value="">Semua Role</option>
                <option value="CLIENT">CLIENT</option>
                <option value="TRAINER">TRAINER</option>
                <option value="ADMIN">ADMIN</option>
              </Select>
            </AdminFormField>

            <div className="flex items-end gap-2">
              <Button type="submit" variant="primary" size="md">
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span>Filter</span>
              </Button>
              {hasFilters && (
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={handleResetFilter}
                >
                  Reset
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#12E6DF]/12 text-[#12E6DF]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <CardTitle>Akun Terdaftar</CardTitle>
              <CardDescription>
                Hanya role ADMIN yang dapat membuat, mengubah role, atau menghapus pengguna.
              </CardDescription>
            </div>
          </div>
          <Badge variant="primary">
            {total !== null ? `${total} pengguna` : `${users.length} ditampilkan`}
          </Badge>
        </CardHeader>

        <CardContent className="space-y-4">
          <AdminTable
            columns={columns}
            rows={users}
            loading={loading}
            error={error}
            onRetry={() => fetchUsers(filters)}
            emptyIcon={Users}
            emptyTitle="Tidak ada pengguna ditemukan"
            emptyDescription={
              hasFilters
                ? "Coba ubah kata kunci pencarian atau reset filter role."
                : "Tambahkan pengguna baru menggunakan tombol Tambah User."
            }
          />

          <AdminPagination
            total={total}
            limit={PAGE_SIZE}
            offset={filters.offset}
            currentCount={users.length}
            disabled={loading}
            onChangeOffset={(nextOffset) => {
              const next = { ...filters, offset: nextOffset };
              setFilters(next);
              fetchUsers(next);
            }}
          />
        </CardContent>
      </Card>

      {/* Modal Create User */}
      <Dialog
        open={createOpen}
        onClose={creating ? undefined : () => setCreateOpen(false)}
        title="Tambah Pengguna Baru"
        subtitle="Akun baru akan langsung aktif tanpa perlu verifikasi OTP."
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4" noValidate>
          {createServerError && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/25 bg-red-500/10 p-3 text-xs font-medium text-red-200"
            >
              {createServerError}
            </div>
          )}

          <AdminFormField
            label="Nama Lengkap"
            htmlFor="create-fullName"
            required
            error={createErrors.fullName}
          >
            <Input
              id="create-fullName"
              value={createForm.fullName}
              onChange={(e) =>
                setCreateForm((prev) => ({ ...prev, fullName: e.target.value }))
              }
              placeholder="Contoh: Coach Dimas"
            />
          </AdminFormField>

          <AdminFormField
            label="Email"
            htmlFor="create-email"
            required
            error={createErrors.email}
          >
            <Input
              id="create-email"
              type="email"
              value={createForm.email}
              onChange={(e) =>
                setCreateForm((prev) => ({ ...prev, email: e.target.value }))
              }
              placeholder="nama@flowfits.test"
            />
          </AdminFormField>

          <AdminFormField
            label="Password"
            htmlFor="create-password"
            required
            error={createErrors.password}
            hint="Minimal 6 karakter."
          >
            <Input
              id="create-password"
              type="password"
              value={createForm.password}
              onChange={(e) =>
                setCreateForm((prev) => ({ ...prev, password: e.target.value }))
              }
              placeholder="Minimal 6 karakter"
            />
          </AdminFormField>

          <AdminFormField
            label="Peran (Role)"
            htmlFor="create-role"
            required
            error={createErrors.role}
          >
            <Select
              id="create-role"
              value={createForm.role}
              onChange={(e) =>
                setCreateForm((prev) => ({ ...prev, role: e.target.value }))
              }
            >
              <option value="CLIENT">CLIENT</option>
              <option value="TRAINER">TRAINER</option>
              <option value="ADMIN">ADMIN</option>
            </Select>
          </AdminFormField>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              disabled={creating}
              onClick={() => setCreateOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" variant="primary" loading={creating}>
              Simpan User
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal Edit User */}
      <Dialog
        open={Boolean(editUser)}
        onClose={editing ? undefined : () => setEditUser(null)}
        title="Edit Pengguna"
        subtitle="Kosongkan password jika tidak ingin mengganti password pengguna."
      >
        <form onSubmit={handleEditSubmit} className="space-y-4" noValidate>
          {editServerError && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/25 bg-red-500/10 p-3 text-xs font-medium text-red-200"
            >
              {editServerError}
            </div>
          )}

          <AdminFormField
            label="Nama Lengkap"
            htmlFor="edit-fullName"
            required
            error={editErrors.fullName}
          >
            <Input
              id="edit-fullName"
              value={editForm.fullName}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, fullName: e.target.value }))
              }
            />
          </AdminFormField>

          <AdminFormField
            label="Email"
            htmlFor="edit-email"
            required
            error={editErrors.email}
          >
            <Input
              id="edit-email"
              type="email"
              value={editForm.email}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, email: e.target.value }))
              }
            />
          </AdminFormField>

          <AdminFormField
            label="Peran (Role)"
            htmlFor="edit-role"
            required
            error={editErrors.role}
            hint="Admin terakhir tidak dapat diturunkan role-nya."
          >
            <Select
              id="edit-role"
              value={editForm.role}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, role: e.target.value }))
              }
            >
              <option value="CLIENT">CLIENT</option>
              <option value="TRAINER">TRAINER</option>
              <option value="ADMIN">ADMIN</option>
            </Select>
          </AdminFormField>

          <AdminFormField
            label="Password Baru (Opsional)"
            htmlFor="edit-password"
            error={editErrors.password}
            hint="Biarkan kosong jika tidak ingin mengubah password."
          >
            <Input
              id="edit-password"
              type="password"
              value={editForm.password}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, password: e.target.value }))
              }
              placeholder="Kosongkan jika tetap"
            />
          </AdminFormField>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              disabled={editing}
              onClick={() => setEditUser(null)}
            >
              Batal
            </Button>
            <Button type="submit" variant="primary" loading={editing}>
              Simpan Perubahan
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Confirm Delete */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        error={deleteError}
        title="Hapus Pengguna?"
        description={`Anda akan menghapus akun "${
          deleteTarget?.full_name ?? deleteTarget?.fullName ?? deleteTarget?.email ?? ""
        }" (${deleteTarget?.role ?? ""}). Tindakan ini permanen dan tidak dapat dibatalkan.`}
        confirmLabel="Ya, Hapus User"
      />
    </div>
  );
}
