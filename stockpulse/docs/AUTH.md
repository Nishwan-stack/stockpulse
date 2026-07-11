# Authentication Setup — Clerk (recommended) or Firebase Auth

The `/app` demo in this repo uses a simple `localStorage`-based mock auth so it runs with zero configuration. For production, wire up one of the following.

## Option A — Clerk (recommended for fastest setup)

1. Create a free account at clerk.com and a new application.
2. Install: `npm install @clerk/nextjs`
3. Add environment variables:
   ```
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
   CLERK_SECRET_KEY=sk_...
   ```
4. Wrap the root layout:
   ```tsx
   // app/layout.tsx
   import { ClerkProvider } from "@clerk/nextjs";

   export default function RootLayout({ children }: { children: React.ReactNode }) {
     return (
       <ClerkProvider>
         <html lang="en"><body>{children}</body></html>
       </ClerkProvider>
     );
   }
   ```
5. Guard the dashboard route group with `middleware.ts`:
   ```ts
   import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

   const isProtectedRoute = createRouteMatcher(["/dashboard(.*)", "/portfolio(.*)", "/watchlist(.*)"]);

   export default clerkMiddleware((auth, req) => {
     if (isProtectedRoute(req)) auth().protect();
   });

   export const config = { matcher: ["/((?!_next|.*\\..*).*)"] };
   ```
6. In API routes, verify the session with `auth()` from `@clerk/nextjs/server` before touching Supabase — see `server-reference/config/auth.js` for the Express-equivalent pattern.

## Option B — Firebase Auth

1. Create a Firebase project, enable Email/Password (and optionally Google) sign-in.
2. Install: `npm install firebase firebase-admin`
3. Client-side: initialize the Firebase app and use `signInWithEmailAndPassword` / `createUserWithEmailAndPassword`.
4. Server-side: verify the ID token on each API request using `firebase-admin`'s `getAuth().verifyIdToken(token)`.
5. Pass the Firebase ID token in an `Authorization: Bearer <token>` header from the client on every API call.

## Connecting auth to Supabase Row-Level Security

Whichever provider you choose, the important step is getting a stable `user_id` into every database write:

- If using **Supabase Auth directly** (simplest — skip Clerk/Firebase), `auth.uid()` is available automatically in RLS policies (see `docs/DATABASE_SCHEMA.sql`).
- If using **Clerk or Firebase** as the identity provider, store their user ID as the `id` in your own `profiles` table, and pass that ID explicitly in every Supabase query from your authenticated API routes (since `auth.uid()` won't be populated by a non-Supabase session). Use the Supabase **service role** key server-side and enforce ownership checks in your route handlers instead of relying on RLS alone.

## Session handling in the client

- Use `useUser()` (Clerk) or `onAuthStateChanged` (Firebase) to drive the "Sign In / Sign Out" state in the topbar, matching the UI pattern already present in `app/js/auth.js` in the demo.
- Redirect unauthenticated users attempting to reach `/portfolio` or `/watchlist` to a sign-in modal or dedicated `/sign-in` page.
