'use client';

// Small sign-in / signed-in indicator for the header. Renders NOTHING
// when NEXT_PUBLIC_REQUIRE_AUTH is unset (prod build), so the production
// header is pixel-identical to today's. On dev:
//   - Not signed in → "Sign in" link to /login
//   - Signed in     → email + "Sign out" (Cognito global sign-out via Hosted UI)

import React from 'react';
import { useSession, signOut } from 'next-auth/react';

const REQUIRE_AUTH = process.env.NEXT_PUBLIC_REQUIRE_AUTH === 'true';

export function AuthChip() {
    const { data: session, status } = useSession();

    if (!REQUIRE_AUTH) return null;
    if (status === 'loading') return null;

    if (!session?.user) {
        return (
            <a
                href="/login"
                style={{
                    fontSize: '0.8rem',
                    color: 'var(--agr-primary, #2563eb)',
                    textDecoration: 'none',
                    padding: '0.3rem 0.65rem',
                    border: '1px solid var(--agr-border-color, #e5e7eb)',
                    borderRadius: 6,
                }}
            >
                Sign in
            </a>
        );
    }

    const email = session.user.email ?? 'signed in';
    return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem' }}>
            <span style={{ color: 'var(--agr-text-secondary, #6b7280)', maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {email}
            </span>
            <button
                type="button"
                onClick={() => signOut({ callbackUrl: '/' })}
                style={{
                    fontSize: '0.75rem',
                    background: 'transparent',
                    color: 'var(--agr-text-secondary, #6b7280)',
                    border: '1px solid var(--agr-border-color, #e5e7eb)',
                    borderRadius: 6,
                    padding: '0.2rem 0.55rem',
                    cursor: 'pointer',
                }}
            >
                Sign out
            </button>
        </span>
    );
}
