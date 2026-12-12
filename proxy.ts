import { NextRequest, NextResponse } from "next/server";
import { checkSession } from "./lib/api/serverApi";

const privateRoutes = ["/profile", "/notes"];
const publicRoutes = ["/sign-in", "/sign-up"];

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isPrivate = privateRoutes.some((route) => pathname === route || pathname.startsWith(`${route}/`));
  const isPublic = publicRoutes.some((route) => pathname === route || pathname.startsWith(`${route}/`));
  if (!isPrivate && !isPublic) return NextResponse.next();

  const cookie = request.headers.get("cookie") ?? "";
  const accessToken = request.cookies.get("accessToken")?.value;
  const refreshToken = request.cookies.get("refreshToken")?.value;
  let isAuthenticated = Boolean(accessToken);

  if (!isAuthenticated && refreshToken) {
    try { isAuthenticated = (await checkSession(cookie)).success; } catch { isAuthenticated = false; }
  }

  if (isPrivate && !isAuthenticated) return NextResponse.redirect(new URL("/sign-in", request.url));
  if (isPublic && isAuthenticated) return NextResponse.redirect(new URL("/profile", request.url));
  return NextResponse.next();
}

export const config = { matcher: ["/profile/:path*", "/notes/:path*", "/sign-in", "/sign-up"] };
