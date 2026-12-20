import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/session-cookie";

// Optimistic check only: bounce visitors with no session cookie to /login.
// The cookie's signature and the user's role are verified server-side by
// requireAdmin() in every page and action — this file is a convenience, not security.
export function proxy(request: NextRequest) {
  const hasSession = request.cookies.has(SESSION_COOKIE);
  if (!hasSession) {
    // The main address is the public welcome page for visitors (Blue, 2026-11-27): it routes
    // angel investors and learners. Everything else that needs a login goes to /login.
    const to = request.nextUrl.pathname === "/" ? "/welcome" : "/login";
    return NextResponse.redirect(new URL(to, request.url));
  }
  return NextResponse.next();
}

export const config = {
  // Everything except the login page, invite links (/join: the one-time token is the
  // check), the Google/Microsoft sign-in callback (/api/auth: its signed state cookie is
  // the check), unsubscribe links (a signed token naming one angel), the founder application
  // (/apply, public by design) and its dev-only deck upload, the privacy notice and member terms
  // (/privacy, /terms: public legal pages), the public welcome page (/welcome) and brand images and app icons (/brand/, /icon, /apple-icon, /manifest.webmanifest: phones fetch them signed out), the Angel Foundations course (/learn and its progress
  // API: open to anyone who signs up; every page and the API check the session themselves), scheduled jobs (/api/cron: a
  // signed token is the check), Next internals, static files, and Netlify's own function endpoints (the
  // workers authenticate their calls themselves).
  matcher: [
    "/((?!login|join|apply|privacy|terms|welcome|brand/|icon|apple-icon|manifest.webmanifest|learn|api/learn/|unsubscribe/|api/auth/|api/unsubscribe/|api/cron/|api/dev/deck-upload/|_next/static|_next/image|favicon.ico|\\.netlify).*)",
  ],
};
