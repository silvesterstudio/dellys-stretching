import { NextResponse, type NextRequest } from "next/server";
import { normalizeKioskToken } from "@/lib/kiosk-token";
import { isLocale } from "@/i18n/config";

const classSections = new Set([
  "admin", "book", "confidentialitate", "dashboard", "login", "memberships",
  "landing", "program", "register", "reserve", "staff", "welcome",
]);

const sharedPaths = new Set([
  "/admin", "/admin/check-in", "/cont", "/check-in", "/auth/callback", "/auth/confirm", "/reset-password",
  "/api/auth/dellys/authorize",
  "/api/auth/setup", "/api/me", "/api/dashboard", "/api/kiosk/version", "/api/kiosk/device", "/api/scan",
]);

const publicEntrySections = new Set(["program", "landing"]);

const checkInPaths = new Set(["/check-in", "/check-in?service=group", "/check-in?service=gym"]);

const impulsOrigin = "https://impulssport.md";

// These pages render on Impuls, and their scripts no longer load through this
// domain, so open them there. Emailed links keep their token in the query (or
// in the fragment, which browsers carry across a redirect). The group scanner
// stays: the tablet's device code is saved under this domain.
function opensOnImpuls(pathname: string) {
  if (/^\/classes(\/(ro|ru))?\/(kiosk|api)(\/|$)/.test(pathname)) return false;
  return pathname === "/classes" || pathname.startsWith("/classes/") || pathname === "/login" ||
    (sharedPaths.has(pathname) && !pathname.startsWith("/api/"));
}

function redirectWithinDellys(request: NextRequest, path: string, query: URLSearchParams) {
  const target = request.nextUrl.clone();
  target.pathname = path;
  target.search = query.toString();
  return NextResponse.redirect(target, {
    status: 307,
    headers: { "Cache-Control": "no-store" },
  });
}

export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  if (/^\/mutare\/(ro|ru)\/?$/.test(pathname)) return NextResponse.next();

  if (request.method === "GET" || request.method === "HEAD") {
    const entry = pathname.split("/").filter(Boolean);
    if (entry[0] === "classes") entry.shift();
    const explicitLocale = isLocale(entry[0] ?? "") ? entry.shift() : undefined;
    if (entry.length === 0 || (entry.length === 1 && publicEntrySections.has(entry[0]))) {
      const preferredLocale = explicitLocale ?? searchParams.get("lang")
        ?? request.cookies.get("classes-locale")?.value ?? request.cookies.get("NEXT_LOCALE")?.value;
      const locale = preferredLocale && isLocale(preferredLocale)
        ? preferredLocale
        : request.headers.get("accept-language")?.toLowerCase().startsWith("ru") ? "ru" : "ro";
      const query = new URLSearchParams();
      const location = searchParams.get("loc");
      if (location && /^[a-z0-9_-]{1,64}$/i.test(location)) query.set("loc", location);
      return redirectWithinDellys(request, `/mutare/${locale}`, query);
    }
  }

  if ((request.method === "GET" || request.method === "HEAD") && opensOnImpuls(pathname)) {
    return NextResponse.redirect(new URL(pathname + request.nextUrl.search, impulsOrigin), {
      status: 307,
      headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
    });
  }

  // Pass authenticated requests and form submissions to the upstream class app.
  if (pathname === "/classes" || pathname.startsWith("/classes/") || sharedPaths.has(pathname) ||
      (pathname === "/login" && checkInPaths.has(searchParams.get("next") ?? ""))) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/") || !["GET", "HEAD"].includes(request.method)) {
    return NextResponse.json({
      error: "Please reload Dellys to use the current class system",
      url: "/classes",
    }, { status: 410 });
  }

  const segments = pathname.split("/").filter(Boolean);
  const prefix = segments[0] === "ro" || segments[0] === "ru" ? segments.shift() : null;
  const query = new URLSearchParams();
  if (segments[0] === "kiosk") {
    // Staying on Dellys keeps the device token already saved by the tablet.
    const token = normalizeKioskToken(searchParams.get("token") ?? "");
    if (/^[a-f0-9]{32}$/.test(token)) query.set("token", token);
    if (prefix === "ru" || searchParams.get("lang") === "ru") query.set("lang", "ru");
    return redirectWithinDellys(request, "/classes/kiosk", query);
  }

  const locale = prefix || request.cookies.get("classes-locale")?.value || request.cookies.get("NEXT_LOCALE")?.value;
  let target = locale === "ro" || locale === "ru" ? `/classes/${locale}` : "/classes";
  if (segments[0] === "auth") {
    target += "/login";
  } else if (classSections.has(segments[0])) {
    target += "/" + segments.join("/");
  }
  for (const key of ["loc", "session"]) {
    const value = searchParams.get(key);
    if (value && /^[a-z0-9_-]{1,64}$/i.test(value)) query.set(key, value);
  }
  return redirectWithinDellys(request, target, query);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|js|mjs|css|map|json|txt|xml|webmanifest|woff|woff2|ttf|otf|mp4|webm)$).*)",
  ],
};
