import { useSyncExternalStore } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

const TOKEN_KEY = "flowfits_token";
const USER_KEY = "flowfits_user";
const SESSION_EVENT = "flowfits:session-changed";

function notifySessionChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(SESSION_EVENT));
  }
}

export function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

let cachedUserRaw = null;
let cachedUser = null;

export function getUser() {
  if (typeof window === "undefined") return null;

  const raw = localStorage.getItem(USER_KEY);

  if (raw === cachedUserRaw) return cachedUser;

  cachedUserRaw = raw;

  if (!raw) {
    cachedUser = null;
    return null;
  }

  try {
    cachedUser = JSON.parse(raw);
  } catch {
    cachedUser = null;
  }

  return cachedUser;
}

// Simpan session ke HttpOnly Cookie dan localStorage
export async function setSession(token, user, { remember = false } = {}) {
  const response = await fetch("/api/session", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      token,
      remember,
    }),
  });

  let json = null;

  try {
    json = await response.json();
  } catch {
    // Response bukan JSON.
  }

  if (!response.ok) {
    throw new Error(
      json?.message || "Gagal menyimpan session."
    );
  }

  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));

  cachedUserRaw = localStorage.getItem(USER_KEY);
  cachedUser = user;
  notifySessionChange();
}

export function updateStoredUser(user) {
  if (typeof window === "undefined") return;
  if (!user) {
    localStorage.removeItem(USER_KEY);
    cachedUserRaw = null;
    cachedUser = null;
  } else {
    const raw = JSON.stringify(user);
    localStorage.setItem(USER_KEY, raw);
    cachedUserRaw = raw;
    cachedUser = user;
  }
  notifySessionChange();
}

// Hapus session dari server dan browser
export async function clearSession() {
  try {
    await fetch("/api/session", {
      method: "DELETE",
    });
  } catch {
    // Tetap hapus session lokal jika server tidak tersedia.
  } finally {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);

    cachedUserRaw = null;
    cachedUser = null;
    notifySessionChange();
  }
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

// Request ke backend
export async function api(
  path,
  { method = "GET", body, headers = {} } = {}
) {
  const token = getToken();
  // FormData (mis. upload avatar) tidak boleh di-JSON-kan atau diberi
  // Content-Type manual; browser yang menulis boundary-nya.
  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  const finalHeaders = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...headers,
  };

  if (token) {
    finalHeaders.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: finalHeaders,
    body:
      body === undefined
        ? undefined
        : isFormData
          ? body
          : JSON.stringify(body),
  });

  let json = null;

  try {
    json = await res.json();
  } catch {
    // Response bukan JSON.
  }

  if (!res.ok) {
    const message =
      json?.message ||
      json?.error ||
      `Request gagal (${res.status})`;

    const isAuthEndpoint = path.startsWith("/auth/");
    if (res.status === 401 && !isAuthEndpoint && typeof window !== "undefined") {
      await clearSession();
      if (!window.location.pathname.startsWith("/login")) {
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.href = "/login";
      }
    }

    throw new ApiError(message, res.status);
  }

  return json;
}

// Login
export async function login(email, password, remember = false) {
  const res = await api("/auth/login", {
    method: "POST",
    body: { email, password },
  });

  const { token, user } = res.data;

  await setSession(token, user, { remember });

  return user;
}

// Register
export async function register({ fullName, email, password, role, trainerCode }) {
  const res = await api("/auth/register", {
    method: "POST",
    body: {
      fullName,
      email,
      password,
      role,
      ...(trainerCode ? { trainerCode } : {}),
    },
  });

  const { token, user } = res.data;

  await setSession(token, user);

  return user;
}

// Upload avatar (multipart, field "avatar"; backend menyimpannya ke Cloudinary)
export async function uploadAvatar(userId, file) {
  const form = new FormData();
  form.append("avatar", file);
  return api(`/users/${encodeURIComponent(userId)}/avatar`, {
    method: "POST",
    body: form,
  });
}

// Hapus avatar user (sekaligus menghapus file di Cloudinary jika ada)
export async function removeAvatar(userId) {
  return api(`/users/${encodeURIComponent(userId)}/avatar`, {
    method: "DELETE",
  });
}

// Get current user
export async function fetchMe() {
  const res = await api("/auth/me");
  const user = res.data.user;

  if (user && typeof window !== "undefined") {
    localStorage.setItem(USER_KEY, JSON.stringify(user));

    cachedUserRaw = localStorage.getItem(USER_KEY);
    cachedUser = user;
  }

  return user;
}

// Logout
export async function logout() {
  try {
    await api("/auth/logout", {
      method: "POST",
    });
  } catch {
    // Token mungkin sudah tidak valid.
  } finally {
    await clearSession();
  }
}

// ==================== OTP & PASSWORD RESET ====================

export async function sendOtp(email, type = "forget-password") {
  return api("/auth/otp/send", {
    method: "POST",
    body: { email, type },
  });
}

export async function verifyOtp(email, otp, type = "forget-password") {
  return api("/auth/otp/verify", {
    method: "POST",
    body: { email, otp, type },
  });
}

export async function resetPassword(email, otp, newPassword) {
  return api("/auth/reset-password", {
    method: "POST",
    body: { email, otp, newPassword },
  });
}

// ==================== CUSTOM MEALS ====================

export async function createCustomMeal(data) {
  return api("/custom-meals", {
    method: "POST",
    body: data,
  });
}

export async function fetchCustomMeals(clientId, date) {
  const query = new URLSearchParams();
  if (clientId) query.set("clientId", clientId);
  if (date) query.set("date", date);
  const qStr = query.toString();
  return api(qStr ? `/custom-meals?${qStr}` : "/custom-meals");
}

export async function deleteCustomMeal(id) {
  return api(`/custom-meals/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

// ==================== TODAY AGGREGATE ====================

export async function fetchToday(clientId, date) {
  const query = new URLSearchParams();
  if (clientId) query.set("clientId", clientId);
  if (date) query.set("date", date);
  const qStr = query.toString();
  return api(qStr ? `/today?${qStr}` : "/today");
}

// ==================== TRAINER INVITES ====================

export async function createTrainerInvite(clientEmail) {
  return api("/trainer/invites", {
    method: "POST",
    body: { clientEmail },
  });
}

export async function fetchTrainerInvites() {
  return api("/trainer/invites");
}

export async function approveTrainerInvite(inviteId) {
  return api(`/trainer/invites/${encodeURIComponent(inviteId)}/approve`, {
    method: "POST",
  });
}

export async function rejectTrainerInvite(inviteId) {
  return api(`/trainer/invites/${encodeURIComponent(inviteId)}/reject`, {
    method: "POST",
  });
}

export async function acceptInvite(inviteCode) {
  return api("/invites/accept", {
    method: "POST",
    body: { inviteCode },
  });
}

function subscribe(callback) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(SESSION_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(SESSION_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useToken() {
  return useSyncExternalStore(
    subscribe,
    getToken,
    () => null
  );
}

export function useUser() {
  return useSyncExternalStore(
    subscribe,
    getUser,
    () => null
  );
}