'use client';

// Unauthenticated landing page. Kicks straight to Cognito's Hosted UI
// when the user clicks the Sign-in button. Browsers that already carry
// an Alliance SSO cookie (curation.alliancegenome.org, Textpresso, etc.)
// come back signed in without seeing the Alliance login form.

import React from 'react';
import { signIn } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';

export default function LoginPage() {
    const search = useSearchParams();
    const callbackUrl = search.get('callbackUrl') ?? '/';

    return (
        <div style={{
            minHeight: 'calc(100vh - 160px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
        }}>
            <div style={{
                maxWidth: 420,
                width: '100%',
                padding: '2rem',
                background: 'var(--agr-surface, #ffffff)',
                border: '1px solid var(--agr-border-color, #e5e7eb)',
                borderRadius: 10,
                boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                textAlign: 'center',
            }}>
                <h1 style={{ fontSize: '1.4rem', margin: '0 0 0.5rem' }}>Sign in to PAVI dev</h1>
                <p style={{ color: 'var(--agr-text-secondary, #6b7280)', fontSize: '0.9rem', margin: '0 0 1.5rem' }}>
                    Dev access requires an Alliance account. The same credentials
                    work across <strong>curation</strong>, <strong>Textpresso</strong>,
                    and the AI Curation portals.
                </p>
                <button
                    type="button"
                    onClick={() => signIn('cognito', { callbackUrl })}
                    style={{
                        width: '100%',
                        padding: '0.65rem 1rem',
                        background: 'var(--agr-primary, #2563eb)',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: 6,
                        fontSize: '0.95rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                    }}
                >
                    Sign in with Alliance
                </button>
                <p style={{ color: 'var(--agr-text-muted, #9ca3af)', fontSize: '0.75rem', marginTop: '1rem' }}>
                    Trouble signing in? Contact the Alliance team.
                </p>
            </div>
        </div>
    );
}
