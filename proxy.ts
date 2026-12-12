import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { parseSetCookie } from "cookie";
import { checkSession } from "./lib/api/serverApi";

const privateRoutes = ["/profile", "/notes"];
const publicRoutes = ["/sign-in", "/sign-up"];

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isPrivate = privateRoutes.some((route) => pathname === route || pathname.startsWith(`${route}/`));
  const isPublic = publicRoutes.some((route) => pathname === route || pathname.startsWith(`${route}/`));
  if (!isPrivate && !isPublic) return NextResponse.next();

  const cookieStore = await cookies();
  const cookie = cookieStore.toString();
  const accessToken = cookieStore.get("accessToken")?.value;
  const refreshToken = cookieStore.get("refreshToken")?.value;
  let isAuthenticated = Boolean(accessToken);
  let refreshedCookies: string[] = [];

  if (!isAuthenticated && refreshToken) {
    try {
      const sessionResponse = await checkSession(cookie);
      isAuthenticated = sessionResponse.data.success;
      const setCookie = sessionResponse.headers["set-cookie"];
      refreshedCookies = Array.isArray(setCookie) ? setCookie : setCookie ? [setCookie] : [];
    } catch { isAuthenticated = false; }
  }

  const response = isPrivate && !isAuthenticated
    ? NextResponse.redirect(new URL("/sign-in", request.url))
    : isPublic && isAuthenticated
      ? NextResponse.redirect(new URL("/", request.url))
      : NextResponse.next();

  for (const cookieString of refreshedCookies) {
    const parsed = parseSetCookie(cookieString);
    if (parsed.value) response.cookies.set(parsed.name, parsed.value, parsed);
  }

  return response;
}

export const config = { matcher: ["/profile/:path*", "/notes/:path*", "/sign-in", "/sign-up"] };
