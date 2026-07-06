import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe config shared by the full auth.ts (route handlers, Node runtime)
 * and proxy.ts (route protection). Deliberately has NO providers here - the
 * Credentials provider's authorize() needs bcryptjs/DB access, which must
 * stay out of the proxy/edge bundle. See Task 3 in the plan.
 */
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  session: { strategy: "jwt" },
  callbacks: {
    authorized({ auth, request }) {
      const isLoggedIn = !!auth?.user;
      const isOnLogin = request.nextUrl.pathname === "/login";
      if (isOnLogin) {
        if (isLoggedIn) {
          return Response.redirect(new URL("/", request.nextUrl));
        }
        return true;
      }
      return isLoggedIn;
    },
    session({ session, token }) {
      // Auth.js sets `token.sub` to the user id automatically for the JWT
      // strategy - no custom jwt() callback/claim needed.
      if (session.user && token.sub) session.user.id = token.sub;
      return session;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
