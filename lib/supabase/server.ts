import { getStoreDisplayName } from "@/lib/utils/store-display";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    },
  );
}

export async function createAdminClient() {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: {
        getAll() {
          return [];
        },
        setAll() {},
      },
    },
  );
}

/**
 * Get public store metadata by slug (server-side for metadata generation)
 */
export async function getPublicStoreMetadata(slug: string): Promise<{
  name: string | null;
  description: string | null;
  logo: string | null;
  phone: string | null;
  address: string | null;
  googleMapsUrl: string | null;
} | null> {
  const supabase = await createClient();

  const { data: store, error } = await supabase
    .from("stores")
    .select("name, description, logo_url, phone, address, google_maps_url")
    .eq("slug", slug)
    .single();

  if (error || !store) {
    return null;
  }

  return {
    name: getStoreDisplayName(slug, store.name),
    description: store.description,
    logo: store.logo_url,
    phone: store.phone,
    address: store.address,
    googleMapsUrl: store.google_maps_url,
  };
}
