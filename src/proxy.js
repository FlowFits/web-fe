import { NextResponse } from "next/server";
import {
  decodeJwtRole,
  getDefaultRouteForRole,
  isRouteAllowedForRole,
} from "./lib/rbac";

export function proxy(request) {
  const token = request.cookies.get("flowfits_token")?.value;

  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const role = decodeJwtRole(token);
  const { pathname } = request.nextUrl;

  if (role && !isRouteAllowedForRole(pathname, role)) {
    return NextResponse.redirect(
      new URL(getDefaultRouteForRole(role), request.url)
    );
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
    "/weekly-plans/:path*",
    "/weekly-reports/:path*",
    "/workout-library/:path*",
    "/food-library/:path*",
  ],
};
