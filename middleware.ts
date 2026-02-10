import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySessionToken } from "./app/lib/session";
import { verifyStudentSessionToken } from "./app/lib/student-session";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAdminRoute = pathname.startsWith("/admin");
  const isApiRoute = pathname.startsWith("/api");
  const isStudentRoute =
    pathname.startsWith("/banking") ||
    pathname.startsWith("/ssc") ||
    pathname.startsWith("/student") ||
    pathname.startsWith("/exams") ||
    pathname.startsWith("/subjects");
  const splashSeen = request.cookies.get("splash_seen")?.value === "1";

  if (!isAdminRoute && !isApiRoute && !isStudentRoute) {
    return NextResponse.next();
  }

  if (
    pathname.startsWith("/admin/login") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/public") ||
    pathname.startsWith("/student/login") ||
    pathname.startsWith("/student/register")
  ) {
    return NextResponse.next();
  }

  if (isAdminRoute || isApiRoute) {
    const token = request.cookies.get("admin_session")?.value;
    const session = await verifySessionToken(token);

    if (!session) {
      if (isApiRoute) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/admin/login";
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
  }

  if (isStudentRoute && !splashSeen) {
    const splashUrl = request.nextUrl.clone();
    splashUrl.pathname = "/splash";
    splashUrl.searchParams.set(
      "next",
      `${pathname}${request.nextUrl.search}`
    );
    return NextResponse.redirect(splashUrl);
  }

  if (isStudentRoute) {
    const token = request.cookies.get("student_session")?.value;
    const session = await verifyStudentSessionToken(token);
    if (!session) {
      const splashUrl = request.nextUrl.clone();
      splashUrl.pathname = "/splash";
      splashUrl.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
      return NextResponse.redirect(splashUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/:path*",
    "/banking/:path*",
    "/ssc/:path*",
    "/student/:path*",
    "/exams/:path*",
    "/subjects/:path*",
    "/splash",
  ],
};
