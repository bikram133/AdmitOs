import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import type { Database } from "@/types/database";

export async function proxy(request: NextRequest) {
  const { url, key } = getSupabaseConfig();
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
        Object.entries(headers).forEach(([name, value]) => {
          response.headers.set(name, value);
        });
      },
    },
  });

  const { error } = await supabase.auth.getClaims();
  if (
    error &&
    error.name !== "AuthSessionMissingError" &&
    error.status !== 401
  ) {
    throw new Error(`Unable to refresh the Supabase session: ${error.message}`);
  }

  return response;
}

export const config = {
  matcher: [
    "/onboarding/:path*",
    "/dashboard/:path*",

    "/universities/:path*",
    "/financial-planner/:path*",
    "/scholarships/:path*",
    "/scholarship-applications/:path*",
    "/application-lab/:path*",
    "/essays/:path*",
    "/assistant/:path*",

    "/documents/:path*",
    "/settings/:path*",
  ],
};
