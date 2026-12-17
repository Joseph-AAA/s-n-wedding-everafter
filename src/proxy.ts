import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "@/lib/supabase/env";

/**
 * Runs before /dashboard pages only. Refreshes the couple's login session
 * (Supabase tokens expire hourly) and sends signed-out visitors to the login
 * page. This is a convenience check: every dashboard page and action still
 * verifies access itself (src/lib/dashboard/auth.ts).
 */
/** Dashboard pages a signed-out visitor may open: sign in, and the forgotten-password steps. */
const PUBLIC_PATHS = new Set(["/dashboard/login", "/dashboard/forgot", "/dashboard/auth/confirm"]);

export async function proxy(request: NextRequest) {
  if (!isSupabaseConfigured) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list) {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
      },
    },
  });

  // Verifies the token locally (public signing key) and refreshes it when it has expired.
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims && !PUBLIC_PATHS.has(request.nextUrl.pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  matcher: ["/dashboard", "/dashboard/:path*"],
};
