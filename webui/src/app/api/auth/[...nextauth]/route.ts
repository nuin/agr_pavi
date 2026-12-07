// Auth.js v5 catch-all route. Mirrors `handlers` from src/auth.ts into
// the App Router's expected GET/POST exports — NextAuth handles sign-in,
// sign-out, the OAuth callback (/api/auth/callback/cognito), session
// introspection, and CSRF under the same hood.
import { handlers } from '@/auth';
export const { GET, POST } = handlers;
