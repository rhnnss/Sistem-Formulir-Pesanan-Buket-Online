import { addToast } from "@heroui/toast";
import { useMutation } from "@tanstack/react-query";

import { createClient } from "@/lib/supabase/client";

type DeleteAccountInput = {
  storeId: string;
};

/**
 * Hook untuk menghapus akun dan semua data toko
 */
export function useDeleteAccount() {
  return useMutation({
    mutationFn: async ({ storeId }: DeleteAccountInput) => {
      const response = await fetch("/api/auth/delete-account", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ storeId }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to delete account");
      }

      return response.json();
    },
    onSuccess: async () => {
      // Clear session from Supabase client locally
      const supabase = createClient();
      await supabase.auth.signOut();

      addToast({
        title: "Akun berhasil dihapus",
        description: "Anda akan diarahkan ke halaman login",
        color: "success",
      });
      // Redirect to login after a short delay
      setTimeout(() => {
        globalThis.location.href = "/admin";
      }, 1500);
    },
    onError: (error: Error) => {
      addToast({
        title: "Gagal menghapus akun",
        description: error.message,
        color: "danger",
      });
    },
  });
}
