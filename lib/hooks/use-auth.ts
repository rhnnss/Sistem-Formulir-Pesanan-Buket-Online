import { useQuery } from "@tanstack/react-query";

import { createClient } from "@/lib/supabase/client";
import { getStoreDisplayName } from "@/lib/utils/store-display";

type User = {
  id: string;
  email: string | null;
  user_metadata: {
    full_name?: string;
    name?: string;
    [key: string]: any;
  };
};

/**
 * Hook untuk mendapatkan current user
 * Menggunakan React Query untuk caching dan automatic refetch
 */
export function useAuth() {
  return useQuery({
    queryKey: ["auth", "user"],
    queryFn: async () => {
      const supabase = createClient();
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error) {
        throw error;
      }

      return user as User | null;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false,
  });
}

/**
 * Hook untuk mendapatkan session
 */
export function useSession() {
  return useQuery({
    queryKey: ["auth", "session"],
    queryFn: async () => {
      const supabase = createClient();
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error) {
        throw error;
      }

      return session;
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}

/**
 * Hook untuk mendapatkan toko milik user yang sedang login.
 * Mengembalikan null jika user belum punya toko.
 */
export function useUserStore() {
  return useQuery({
    queryKey: ["auth", "userStore"],
    queryFn: async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return null;

      const { data: store, error } = await supabase
        .from("stores")
        .select("id, slug, name")
        .eq("owner_id", user.id)
        .maybeSingle();

      if (error) throw error;

      if (store) {
        store.name = getStoreDisplayName(store.slug, store.name);
      }

      return store as { id: string; slug: string; name: string } | null;
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}
