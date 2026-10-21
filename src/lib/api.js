import { useSyncExternalStore } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

const TOKEN_KEY = "flowfits_token";
const USER_KEY = "flowfits_user";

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

export function setSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  cachedUserRaw = localStorage.getItem(USER_KEY);
  cachedUser = user;
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  cachedUserRaw = null;
  cachedUser = null;
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export async function api(path, { method = "GET", body, headers = {} } = {}) {
  const token = getToken();
  const finalHeaders = { "Content-Type": "application/json", ...headers };
  if (token) finalHeaders.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: finalHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let json = null;
  try {
    json = await res.json();
  } catch {
    // response bukan JSON
  }

  if (!res.ok) {
    const message = json?.message || json?.error || `Request gagal (${res.status})`;
    throw new ApiError(message, res.status);
  }

  return json;
}

export async function login(email, password) {
  const res = await api("/auth/login", { method: "POST", body: { email, password } });
  const { token, user } = res.data;
  setSession(token, user);
  return user;
}

export async function register({ fullName, email, password, role }) {
  const res = await api("/auth/register", {
    method: "POST",
    body: { fullName, email, password, role },
  });
  const { token, user } = res.data;
  setSession(token, user);
  return user;
}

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

export async function logout() {
  try {
    await api("/auth/logout", { method: "POST" });
  } catch {
    // token mungkin sudah invalid, tetap clear local
  }
  clearSession();
}

function subscribe() {
  return () => {};
}

export function useToken() {
  return useSyncExternalStore(subscribe, getToken, () => null);
}

export function useUser() {
  return useSyncExternalStore(subscribe, getUser, () => null);
}
