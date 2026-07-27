import { addToast } from "@heroui/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { createClient } from "@/lib/supabase/client";
import { compressToWebP } from "@/lib/utils/image-compress";
import type { Store, PublicStoreData } from "@/types/store";
import { getStoreDisplayName } from "@/lib/utils/store-display";

// TYPES

type ImageFileInput = File | Blob | null;

type UpdateStoreInput = Partial<
  Omit<Store, "id" | "created_at" | "updated_at" | "user_id">
>;

type VerifyPinInput = {
  storeId: string;
  pin: string;
};

type UpdatePinInput = {
  storeId: string;
  pin: string;
};

type UpdateStoreProfileInput = {
  storeId: string;
  name: string;
  owner_name: string;
  phone: string;
  description?: string | null;
  email?: string | null;
  address?: string | null;
  google_maps_url?: string | null;
  instagram_handle?: string | null;
  tiktok_handle?: string | null;
  website_url?: string | null;
  opening_hours_weekday?: string | null;
  opening_hours_weekend?: string | null;
  logo_url?: string | null;
  banner_url?: string | null;
};

// QUERIES

/**
 * Hook untuk mendapatkan store berdasarkan slug
 */
export function useStoreBySlug(slug: string | null) {
  return useQuery({
    queryKey: ["store", "by-slug", slug || ""],
    queryFn: async () => {
      if (!slug) return null;

      const supabase = createClient();
      const { data, error } = await supabase
        .from("stores")
        .select("*")
        .eq("slug", slug)
        .single();

      if (error) {
        // If store not found, return null instead of throwing
        if (error.code === "PGRST116") {
          return null;
        }
        throw new Error(error.message);
      }

      if (data) {
        data.name = getStoreDisplayName(data.slug, data.name);
      }
      return data as Store | null;
    },
    enabled: !!slug,
    staleTime: 0,
  });
}

/**
 * Hook untuk mendapatkan store ID berdasarkan slug
 * Helper yang mengembalikan hanya ID dari store
 */
export function useStoreIdBySlug(slug: string | null) {
  return useQuery({
    queryKey: ["store", "id-by-slug", slug || ""],
    queryFn: async () => {
      if (!slug) return null;

      const supabase = createClient();
      const { data, error } = await supabase
        .from("stores")
        .select("id")
        .eq("slug", slug)
        .single();

      if (error) {
        if (error.code === "PGRST116") {
          return null;
        }
        throw new Error(error.message);
      }

      return data?.id || null;
    },
    enabled: !!slug,
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Query hook untuk mendapatkan semua stores milik user saat ini
 */
export function useUserStores() {
  return useQuery({
    queryKey: ["stores", "user"],
    queryFn: async () => {
      const supabase = createClient();

      const { data: userData } = await supabase.auth.getUser();

      if (!userData?.user) {
        return [];
      }

      const { data: stores, error } = await supabase
        .from("stores")
        .select("*")
        .eq("user_id", userData.user.id)
        .order("created_at", { ascending: true });

      if (error) throw new Error(error.message);

      return (stores || []).map((store) => ({
        ...store,
        name: getStoreDisplayName(store.slug, store.name),
      })) as Store[];
    },

    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Query hook untuk mendapatkan public store data (landing page)
 * Returns store, marketing posters, dan product catalogs
 */
export const usePublicStore = (slug: string | null) => {
  return useQuery({
    queryKey: ["store", "public", slug],
    queryFn: async () => {
      if (!slug) return null;

      const supabase = createClient();

      // Get store
      const { data: store, error: storeError } = await supabase
        .from("stores")
        .select("*")
        .eq("slug", slug)
        .single();

      if (storeError || !store) {
        return null;
      }

      // Get marketing posters (active only, ordered by position)
      const { data: posters } = await supabase
        .from("marketing_posters")
        .select("*")
        .eq("store_id", store.id)
        .eq("is_active", true)
        .order("position", { ascending: true });

      // Get active product catalogs
      const { data: catalogs } = await supabase
        .from("product_catalogs")
        .select("*")
        .eq("store_id", store.id)
        .eq("is_active", true)
        .order("position", { ascending: true });

      return {
        store: {
          ...store,
          name: getStoreDisplayName(store.slug, store.name),
        } as Store,
        marketingPosters: (posters ||
          []) as PublicStoreData["marketingPosters"],
        catalogs: (catalogs || []) as PublicStoreData["catalogs"],
      };
    },
    enabled: !!slug,
    refetchOnWindowFocus: false,
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });
};

/**
 * Query hook untuk mendapatkan public store dengan longer stale time
 * Gunakan untuk pages yang tidak sering berubah
 */
export const usePublicStoreLongPoll = (slug: string | null) => {
  return useQuery({
    queryKey: ["store", "public", slug, "long-poll"],
    queryFn: async () => {
      if (!slug) return null;

      const supabase = createClient();

      // Get store
      const { data: store, error: storeError } = await supabase
        .from("stores")
        .select("*")
        .eq("slug", slug)
        .single();

      if (storeError || !store) {
        return null;
      }

      // Get marketing posters (active only, ordered by position)
      const { data: posters } = await supabase
        .from("marketing_posters")
        .select("*")
        .eq("store_id", store.id)
        .eq("is_active", true)
        .order("position", { ascending: true });

      // Get active product catalogs
      const { data: catalogs } = await supabase
        .from("product_catalogs")
        .select("*")
        .eq("store_id", store.id)
        .eq("is_active", true)
        .order("position", { ascending: true });

      return {
        store: {
          ...store,
          name: getStoreDisplayName(store.slug, store.name),
        } as Store,
        marketingPosters: (posters ||
          []) as PublicStoreData["marketingPosters"],
        catalogs: (catalogs || []) as PublicStoreData["catalogs"],
      };
    },
    enabled: !!slug,
    refetchOnWindowFocus: false,
    retry: 1,
    staleTime: 15 * 60 * 1000,
  });
};

// MUTATIONS

/**
 * Hook untuk update store data
 */
export function useUpdateStore() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string;
      updates: UpdateStoreInput;
    }) => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("stores")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["store"] });
      queryClient.invalidateQueries({
        queryKey: ["store", "by-slug", data?.slug],
      });
    },
    onError: (error: Error) => {
      console.error("Gagal update store:", error.message);
    },
  });
}

// Helper untuk upload store image ke storage
const uploadStoreImage = async (
  storeId: string,
  type: "logo" | "banner",
  file: File | Blob,
): Promise<string> => {
  const supabase = createClient();

  // Compress to WebP before upload
  const compressed = file instanceof File ? await compressToWebP(file) : file;

  const fileName = `${storeId}/${type}/${crypto.randomUUID()}.webp`;

  const { error } = await supabase.storage
    .from("store-assets")
    .upload(fileName, compressed, {
      contentType: "image/webp",
      cacheControl: "3600",
      upsert: true,
    });

  if (error) {
    throw new Error("Gagal mengupload gambar: " + error.message);
  }

  return fileName;
};

// Helper untuk delete old image dari storage
const deleteStoreImage = async (imagePath: string): Promise<void> => {
  const supabase = createClient();

  const { error } = await supabase.storage
    .from("store-assets")
    .remove([imagePath]);

  if (error) {
    console.error("Failed to delete old image:", error);
  }
};

// Helper untuk update store profile dengan image upload
const updateStoreProfile = async (
  input: UpdateStoreProfileInput,
  logoFile?: ImageFileInput,
  bannerFile?: ImageFileInput,
  oldLogoPath?: string | null,
  oldBannerPath?: string | null,
): Promise<{ logo_url: string | null; banner_url: string | null }> => {
  const supabase = createClient();

  let logoUrl = input.logo_url || null;
  let bannerUrl = input.banner_url || null;

  // Handle logo upload
  if (logoFile) {
    // New logo file provided, upload and delete old one if exists
    if (oldLogoPath && !oldLogoPath.startsWith("http")) {
      try {
        await deleteStoreImage(oldLogoPath);
      } catch (error) {
        console.error("Failed to delete old logo:", error);
      }
    }
    logoUrl = await uploadStoreImage(input.storeId, "logo", logoFile);
  } else if (logoUrl && logoUrl.startsWith("http")) {
    // If it's a signed URL (starts with http) and no new logoFile,
    // revert to the old relative path to avoid saving the temporary URL
    logoUrl = oldLogoPath || null;
  }

  // Handle banner upload
  if (bannerFile) {
    // New banner file provided, upload and delete old one if exists
    if (oldBannerPath && !oldBannerPath.startsWith("http")) {
      try {
        await deleteStoreImage(oldBannerPath);
      } catch (error) {
        console.error("Failed to delete old banner:", error);
      }
    }
    bannerUrl = await uploadStoreImage(input.storeId, "banner", bannerFile);
  } else if (bannerUrl && bannerUrl.startsWith("http")) {
    // If it's a signed URL (starts with http) and no new bannerFile,
    // revert to the old relative path to avoid saving the temporary URL
    bannerUrl = oldBannerPath || null;
  }

  // Update store data
  const { data: updatedData, error } = await supabase
    .from("stores")
    .update({
      name: input.name,
      owner_name: input.owner_name,
      phone: input.phone,
      description: input.description || null,
      email: input.email || null,
      address: input.address || null,
      google_maps_url: input.google_maps_url || null,
      instagram_handle: input.instagram_handle || null,
      tiktok_handle: input.tiktok_handle || null,
      website_url: input.website_url || null,
      opening_hours_weekday: input.opening_hours_weekday || null,
      opening_hours_weekend: input.opening_hours_weekend || null,
      logo_url: logoUrl,
      banner_url: bannerUrl,
    })
    .eq("id", input.storeId)
    .select("logo_url, banner_url")
    .single();

  if (error) {
    throw new Error("Gagal mengupdate profil toko: " + error.message);
  }

  return {
    logo_url: updatedData.logo_url,
    banner_url: updatedData.banner_url,
  };
};

export type UpdateStoreProfileResult = {
  logo_url: string | null;
  banner_url: string | null;
};

/**
 * Hook untuk update store profile dengan logo/banner upload
 */
export const useUpdateStoreProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      input,
      logoFile,
      bannerFile,
      oldLogoPath,
      oldBannerPath,
    }: {
      input: UpdateStoreProfileInput;
      logoFile?: ImageFileInput;
      bannerFile?: ImageFileInput;
      oldLogoPath?: string | null;
      oldBannerPath?: string | null;
    }) =>
      updateStoreProfile(
        input,
        logoFile,
        bannerFile,
        oldLogoPath,
        oldBannerPath,
      ) as Promise<UpdateStoreProfileResult>,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["store"] });
      addToast({
        title: "Profil toko berhasil diupdate",
        color: "success",
      });
    },
    onError: (error: Error) => {
      addToast({
        title: "Gagal mengupdate profil toko",
        description: error.message,
        color: "danger",
      });
    },
  });
};

/**
 * Hook untuk mendapatkan signed URL untuk store image
 */
export const useGetStoreImageSignedUrl = () => {
  return useMutation({
    mutationFn: async ({ imagePath }: { imagePath: string }) => {
      const supabase = createClient();

      const { data, error } = await supabase.storage
        .from("store-assets")
        .createSignedUrl(imagePath, 3600);

      if (error || !data?.signedUrl) {
        throw new Error("Gagal mengambil URL gambar");
      }

      return data.signedUrl;
    },
  });
};

/**
 * Hook untuk memverifikasi PIN akses toko
 */
export function useVerifyStorePin() {
  return useMutation({
    mutationFn: async ({ storeId, pin }: VerifyPinInput) => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("stores")
        .select("id")
        .eq("id", storeId)
        .eq("access_pin", pin)
        .single();

      if (error || !data) {
        throw new Error("PIN yang Anda masukkan salah");
      }

      return true;
    },
  });
}

/**
 * Hook untuk mengupdate PIN akses toko
 */
export function useUpdateStorePin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ storeId, pin }: UpdatePinInput) => {
      const supabase = createClient();
      const { error } = await supabase
        .from("stores")
        .update({ access_pin: pin })
        .eq("id", storeId);

      if (error) throw new Error(error.message);
      return true;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["store"] });
      addToast({
        title: "PIN sudah diubah",
        color: "success",
      });
    },
    onError: (error: Error) => {
      addToast({
        title: "Gagal mengubah PIN",
        description: error.message,
        color: "danger",
      });
    },
  });
}
