import { NextResponse } from "next/server";

export function proxy(request) {
  const token = request.cookies.get("flowfits_token")?.value;

  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/analytics/:path*",
    "/client-progress/:path*",
    "/clients/:path*",
    "/ai-plan-reviewer/:path*",
    "/nutrition-plans/:path*",
    "/settings/:path*",
    "/users/:path*",
    "/workout-library/:path*",
    "/food-library/:path*",
  ],
};
