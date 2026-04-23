import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options as Parameters<typeof supabaseResponse.cookies.set>[2])
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  // Public routes that don't need auth
  const publicRoutes = ["/inscription", "/verification-email", "/login", "/trouver-kine", "/mot-de-passe-oublie"];
  const isPublicRoute = publicRoutes.some((r) => pathname.startsWith(r));

  if (!user && !isPublicRoute && pathname !== "/") {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // Redirect authenticated users away from auth pages
  if (user && (pathname === "/login" || pathname === "/")) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    const url = request.nextUrl.clone();
    if (profile?.role === "patient") {
      url.pathname = "/espace";
    } else {
      url.pathname = "/patients";
    }
    return NextResponse.redirect(url);
  }

  // For kine routes, check MFA enrollment
  if (user && (pathname.startsWith("/patients") || pathname.startsWith("/agenda") || pathname.startsWith("/messages") || pathname.startsWith("/ressources") || pathname.startsWith("/bibliotheque") || pathname.startsWith("/demandes") || pathname.startsWith("/parametres"))) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role === "kine" || profile?.role === "kine_admin") {
      const { data: kineProfile } = await supabase
        .from("kine_profiles")
        .select("mfa_enrolled_at")
        .eq("user_id", user.id)
        .single();

      if (!kineProfile?.mfa_enrolled_at && !pathname.startsWith("/onboarding")) {
        const url = request.nextUrl.clone();
        url.pathname = "/onboarding/mfa";
        return NextResponse.redirect(url);
      }
    }
  }

  return supabaseResponse;
}
