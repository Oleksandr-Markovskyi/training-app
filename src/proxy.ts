import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

/**
 * Route protection for the whole app.
 *
 * Next.js 16 renamed the `middleware.ts` file convention to `proxy.ts`,
 * requiring a default export or one named `proxy` (verified against the
 * official Next 16 docs: https://nextjs.org/docs/app/api-reference/file-conventions/proxy).
 * No Auth.js v5 doc/changelog specifically documents Next 16 support yet
 * (verified during planning - see the plan's Task 3 Key Decisions), but its
 * request/event contract for `middleware.ts` is unchanged by the rename, so
 * building a dedicated NextAuth instance here and re-exporting its `auth`
 * function as `proxy` is the correct, minimal adaptation.
 *
 * This uses `authConfig` only (no Credentials provider, no bcryptjs) so the
 * edge/proxy bundle never pulls in Node-only password-hashing code - it only
 * needs to read the JWT session cookie to decide access.
 *
 * NOTE (verified via `npm run build`): Next 16's proxy-export detector
 * requires a plain `export { x as proxy }` / `export default` / `export
 * function proxy` statement. `export const { auth: proxy } = NextAuth(...)`
 * (destructuring directly in an export statement) builds fine but fails at
 * build time with "must export a function" - the const must be declared
 * separately, then re-exported.
 */
const { auth } = NextAuth(authConfig);

export { auth as proxy };

export const config = {
  // Public assets (manifest, icons) must stay reachable without a session -
  // the OS/browser fetches them for "Add to Home Screen" before any login.
  // Verified live: without these exclusions, `/manifest.webmanifest` and
  // `/icons/*` 307-redirected to /login (Task 11 PWA check caught this).
  //
  // `/login` itself is intentionally INCLUDED (not excluded) - authConfig's
  // `authorized` callback (auth.config.ts) has its own isOnLogin branch that
  // redirects an already-logged-in visitor away from /login back to "/".
  // Excluding /login from this matcher would make that branch unreachable
  // (spec-verify code review caught this - an authenticated user revisiting
  // /login just saw the form again instead of being redirected).
  matcher: [
    "/((?!api/auth|_next/static|_next/image|favicon.ico|manifest.webmanifest|icons/|apple-touch-icon.png).*)",
  ],
};
