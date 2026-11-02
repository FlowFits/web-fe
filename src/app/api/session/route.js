import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const TOKEN_COOKIE = "flowfits_token";

export async function POST(request) {
  try {
    const body = await request.json();
    const { token, remember = false } = body;

    if (!token || typeof token !== "string") {
      return NextResponse.json(
        { message: "Token tidak valid." },
        { status: 400 }
      );
    }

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
      message: "Session berhasil disimpan.",
    });
  } catch (error) {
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
  } catch (error) {
    return NextResponse.json(
      { message: "Gagal menghapus session." },
      { status: 500 }
    );
  }
}