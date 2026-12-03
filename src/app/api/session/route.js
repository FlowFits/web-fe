
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const TOKEN_COOKIE = "flowfits_token";

const API_URL = (
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000/api/v1"
).replace(/\/$/, "");

export async function POST(request) {
  let body;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Request tidak valid." },
      { status: 400 }
    );
  }

  const token =
    typeof body?.token === "string" ? body.token.trim() : "";

  const remember = body?.remember === true;

  if (!token) {
    return NextResponse.json(
      { message: "Token tidak valid." },
      { status: 400 }
    );
  }

  // Validasi token langsung ke backend FlowFits.
  let response;

  try {
    response = await fetch(`${API_URL}/auth/me`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { message: "Server FlowFits tidak dapat dihubungi." },
      { status: 503 }
    );
  }

  let result;

  try {
    result = await response.json();
  } catch {
    return NextResponse.json(
      { message: "Respons autentikasi backend tidak valid." },
      { status: 502 }
    );
  }

  if (!response.ok) {
    return NextResponse.json(
      { message: result?.message || "Token tidak valid." },
      {
        status:
          response.status === 401 || response.status === 403
            ? response.status
            : 502,
      }
    );
  }

  const user = result?.data?.user;

  if (!user?.id || !user?.role) {
    return NextResponse.json(
      { message: "Data pengguna tidak valid." },
      { status: 502 }
    );
  }

  // Cookie hanya dibuat setelah token berhasil diverifikasi.
  try {
    const cookieStore = await cookies();

    cookieStore.set(TOKEN_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      ...(remember ? { maxAge: 7 * 24 * 60 * 60 } : {}),
    });

    return NextResponse.json({
      success: true,
      message: "Session berhasil diverifikasi dan disimpan.",
    });
  } catch {
    return NextResponse.json(
      { message: "Gagal menyimpan session." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const cookieStore = await cookies();

    cookieStore.set(TOKEN_COOKIE, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });

    return NextResponse.json({
      success: true,
      message: "Session berhasil dihapus.",
    });
  } catch {
    return NextResponse.json(
      { message: "Gagal menghapus session." },
      { status: 500 }
    );
  }
}
