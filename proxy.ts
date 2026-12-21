
import { NextRequest, NextResponse } from "next/server";
import { verifyAdminSessionToken } from "@/lib/adminAuth";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/admin") &&
    pathname !== "/admin/login"
  ) {
    const session = request.cookies.get("admin_session")?.value;

    if (!session || !verifyAdminSessionToken(session)) {
      return NextResponse.redirect(
        new URL("/admin/login", request.url)
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
