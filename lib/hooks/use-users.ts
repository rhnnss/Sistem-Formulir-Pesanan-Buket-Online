import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createClient } from "@/lib/supabase/client";

type UpdateProfileInput = {
  name?: string;
  email?: string;
};

type UpdatePasswordInput = {
  currentPassword: string;
  newPassword: string;
};

type UpdateProfileResult = {
  emailUpdated: boolean;
  message: string;
};

type UpdatePasswordResult = {
  success: boolean;
  message: string;
};

/**
 * Hook untuk update user profile (name, email)
 */
export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation<UpdateProfileResult, Error, UpdateProfileInput>({
    mutationFn: async ({ name, email }) => {
      const supabase = createClient();

      const updates: {
        email?: string;
        data?: { full_name?: string };
      } = {};

      if (name) {
        updates.data = { full_name: name };
      }

      if (email) {
        updates.email = email;
      }

      const { error } = await supabase.auth.updateUser(updates);

      if (error) {
        throw new Error("Gagal mengupdate profil: " + error.message);
      }

      const emailUpdated = !!email;

      return {
        emailUpdated,
        message: emailUpdated
          ? "Profil berhasil diupdate. Silakan cek email Anda untuk verifikasi email baru."
          : "Profil berhasil diupdate",
      };
    },
    onSuccess: () => {
      // Invalidate auth queries to refetch user data
      queryClient.invalidateQueries({ queryKey: ["auth"] });
    },
  });
}

/**
 * Hook untuk update password
 */
export function useUpdatePassword() {
  const queryClient = useQueryClient();

  return useMutation<UpdatePasswordResult, Error, UpdatePasswordInput>({
    mutationFn: async ({ currentPassword, newPassword }) => {
      const supabase = createClient();

      // Get current user to verify email
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user?.email) {
        throw new Error("Sesi tidak valid. Silakan login kembali.");
      }

      // Verify current password by signing in
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });

      if (signInError) {
        throw new Error("Password saat ini salah");
      }

      // Update password
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        throw new Error("Gagal mengupdate password: " + error.message);
      }

      return {
        success: true,
        message: "Password berhasil diupdate",
      };
    },
    onSuccess: () => {
      // Invalidate auth queries
      queryClient.invalidateQueries({ queryKey: ["auth"] });
    },
  });
}
