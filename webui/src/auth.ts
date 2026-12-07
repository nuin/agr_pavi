// Auth.js (NextAuth v5) configuration: PAVI uses the shared
// AllianceGenomeResources Cognito user pool (the same one that fronts
// curation.alliancegenome.org, Textpresso, the AI Curation portals, etc.).
//
// The pool's own Hosted-UI endpoints are served under the custom domain
// `auth.alliancegenome.org`. We pass Cognito's standard OIDC issuer
// (https://cognito-idp.us-east-1.amazonaws.com/{pool-id}); NextAuth loads
// /.well-known/openid-configuration there and discovers the custom-domain
// endpoints automatically.
//
// All three secrets come from env (set in the dev server start command —
// NEVER committed): AUTH_COGNITO_ID, AUTH_COGNITO_SECRET, AUTH_COGNITO_ISSUER.
// AUTH_SECRET is the NextAuth session-encryption key (openssl rand -hex 32).
//
// The `require-auth` build flag (NEXT_PUBLIC_REQUIRE_AUTH) is what the
// middleware checks: when unset or "false", the app behaves exactly like
// before this commit (no sign-in prompt). Only the dev build sets it true.

import NextAuth from 'next-auth';
import Cognito from 'next-auth/providers/cognito';

export const { handlers, auth, signIn, signOut } = NextAuth({
    providers: [
        Cognito({
            clientId: process.env.AUTH_COGNITO_ID,
            clientSecret: process.env.AUTH_COGNITO_SECRET,
            issuer: process.env.AUTH_COGNITO_ISSUER,
        }),
    ],
    // Access tokens live 60 min in the pool — align the session cookie
    // window so a stale cookie doesn't survive the token's lifetime. The
    // refresh-token cycle in the jwt() callback below extends it.
    session: {
        strategy: 'jwt',
        maxAge: 60 * 60, // 1 hour
    },
    callbacks: {
        async jwt({ token, account }) {
            // First sign-in: stash the refresh token + access-token expiry.
            if (account) {
                token.accessToken = account.access_token;
                token.refreshToken = account.refresh_token;
                token.expiresAt = account.expires_at ?? 0;
                return token;
            }
            // Still valid — return as-is.
            if (typeof token.expiresAt === 'number' && Date.now() < token.expiresAt * 1000) {
                return token;
            }
            // Access token expired: swap it out via the Hosted-UI token endpoint.
            // Refresh-token grant goes to the custom-domain /oauth2/token per
            // ctabone's handoff note. Failure marks the token so the middleware
            // kicks the user back to the login page.
            if (!token.refreshToken) {
                return { ...token, error: 'NoRefreshToken' };
            }
            try {
                const res = await fetch('https://auth.alliancegenome.org/oauth2/token', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                        Authorization: `Basic ${Buffer.from(
                            `${process.env.AUTH_COGNITO_ID}:${process.env.AUTH_COGNITO_SECRET}`,
                        ).toString('base64')}`,
                    },
                    body: new URLSearchParams({
                        grant_type: 'refresh_token',
                        refresh_token: token.refreshToken as string,
                    }),
                });
                if (!res.ok) return { ...token, error: 'RefreshFailed' };
                const data = (await res.json()) as { access_token: string; expires_in: number; refresh_token?: string };
                return {
                    ...token,
                    accessToken: data.access_token,
                    refreshToken: data.refresh_token ?? token.refreshToken,
                    expiresAt: Math.floor(Date.now() / 1000) + data.expires_in,
                };
            } catch {
                return { ...token, error: 'RefreshException' };
            }
        },
        async session({ session, token }) {
            // Surface a minimal shape to client code — no raw tokens.
            if (token.error) (session as unknown as { error?: string }).error = token.error as string;
            return session;
        },
    },
    pages: {
        // Let NextAuth serve its defaults; the SignInWithAlliance button on
        // the login page kicks straight to Cognito's Hosted UI.
    },
});
