import { NextResponse, type NextRequest } from "next/server";

import { createClient as createServerSupabase } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  const host = request.headers.get("host");
  const protocol = request.headers.get("x-forwarded-proto") || "http";
  const actualOrigin = `${protocol}://${host}`;

  if (code) {
    const supabase = await createServerSupabase();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        // Check if user has access to any stores (as owner or member)
        const { data: storeMembers } = await supabase
          .from("store_members")
          .select("store_id")
          .eq("user_id", user.id)
          .order("created_at", { ascending: true });

        let redirectUrl = "/admin/buat-toko";

        // If user has stores, redirect to the first store's dashboard
        if (storeMembers && storeMembers.length > 0) {
          const { data: store } = await supabase
            .from("stores")
            .select("slug")
            .eq("id", storeMembers[0].store_id)
            .single();

          if (store) {
            redirectUrl = `/admin/${store.slug}`;
          }
        }

        // const requestUrl = new URL(request.url);
        return NextResponse.redirect(`${actualOrigin}${redirectUrl}`);
      }
    }
  }

  // const requestUrl = new URL(request.url);
  return NextResponse.redirect(`${actualOrigin}/auth/auth-code-error`);
}
