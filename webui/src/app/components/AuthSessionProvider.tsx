'use client';

// Thin client-side wrapper around next-auth/react's SessionProvider so the
// root layout (a server component) can mount it without going client. Any
// useSession() / signIn() / signOut() call anywhere in the tree reads from
// this context.
//
// Rendering it with children={null} would still cost a tiny amount of
// client runtime; we only mount it when NEXT_PUBLIC_REQUIRE_AUTH=true so
// prod's bundle keeps the auth layer out of the critical path.

import React from 'react';
import { SessionProvider } from 'next-auth/react';

export function AuthSessionProvider({ children }: { children: React.ReactNode }) {
    return <SessionProvider>{children}</SessionProvider>;
}
