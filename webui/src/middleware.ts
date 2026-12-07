// Edge middleware. Gates the whole app behind an Alliance Cognito session
// WHEN the build sets NEXT_PUBLIC_REQUIRE_AUTH=true. Dev sets it; prod
// does not — so prod stays public and this middleware is a no-op there.
//
// Public bypass list (always reachable, even in require-auth mode):
//   - /api/auth/*                NextAuth callback + OIDC endpoints
//   - /api/health                Caddy / uptime probes
//   - /login                     where we land unauthenticated users
//   - /_next, /favicon, /pavi/_next, static assets served by Next.js
//
// NextAuth v5 exports `auth` as both a config object and a middleware
// wrapper — invoking it as a function with the handler gives Edge-compatible
// behavior that reads the session JWT from the request cookies.

import { auth } from '@/auth';
import { NextResponse } from 'next/server';

const REQUIRE_AUTH = process.env.NEXT_PUBLIC_REQUIRE_AUTH === 'true';

export default auth((req) => {
    if (!REQUIRE_AUTH) return; // prod: no-op

    const { nextUrl } = req;
    const path = nextUrl.pathname;

    // Bypass list.
    if (
        path.startsWith('/api/auth/') ||
        path === '/api/health' ||
        path.startsWith('/_next/') ||
        path.startsWith('/pavi/_next/') ||
        path === '/favicon.ico' ||
        path === '/login'
    ) {
        return;
    }

    // Signed in — carry on.
    if (req.auth) return;

    // Not signed in — send them to the login page, preserving where they
    // were headed via ?callbackUrl so NextAuth can round-trip them back.
    const loginUrl = new URL('/login', nextUrl.origin);
    loginUrl.searchParams.set('callbackUrl', nextUrl.toString());
    return NextResponse.redirect(loginUrl);
});

export const config = {
    // Run on every path except Next's static-asset chunks (middleware can't
    // trade on these anyway; excluding them cuts invocations and bill).
    matcher: ['/((?!_next/static|_next/image|favicon\\.ico|pavi/_next/static).*)'],
};
