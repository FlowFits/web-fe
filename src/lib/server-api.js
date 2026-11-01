import "server-only";

import { cookies } from "next/headers";

const API_URL =
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000/api/v1";

const TOKEN_COOKIE = "flowfits_token";

export class ServerApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ServerApiError";
    this.status = status;
  }
}

export async function serverApi(
  path,
  {
    method = "GET",
    body,
    headers = {},
  } = {}
) {
  const cookieStore = await cookies();
  const token = cookieStore.get(TOKEN_COOKIE)?.value;

  if (!token) {
    throw new ServerApiError("Sesi tidak ditemukan. Silakan login.", 401);
  }

  const finalHeaders = {
    Accept: "application/json",
    ...headers,
    Authorization: `Bearer ${token}`,
  };

  if (body !== undefined) {
    finalHeaders["Content-Type"] = "application/json";
  }

  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: finalHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new ServerApiError(
      "Tidak dapat terhubung ke server FlowFits.",
      503
    );
  }

  let json = null;

  try {
    json = await response.json();
  } catch {
    // Response bukan JSON.
  }

  if (!response.ok) {
    const message =
      json?.message ||
      json?.error ||
      `Request gagal (${response.status})`;

    throw new ServerApiError(message, response.status);
  }

  return json;
}

export async function serverGet(path) {
  return serverApi(path);
}

export async function serverPost(path, body) {
  return serverApi(path, {
    method: "POST",
    body,
  });
}

export async function serverPut(path, body) {
  return serverApi(path, {
    method: "PUT",
    body,
  });
}

export async function serverDelete(path) {
  return serverApi(path, {
    method: "DELETE",
  });
}