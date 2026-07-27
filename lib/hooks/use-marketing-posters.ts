import { addToast } from "@heroui/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { createClient } from "@/lib/supabase/client";
import { compressToWebP } from "@/lib/utils/image-compress";
import type { MarketingPoster } from "@/types/store";

// TYPES

type CreateMarketingPosterInput = {
  store_id: string;
  title?: string;
  redirect_url?: string;
  position?: number;
};

type UpdateMarketingPosterInput = Partial<
  Omit<MarketingPoster, "id" | "created_at" | "updated_at">
>;

// QUERIES

/**
 * Query hook for getting active marketing posters (public view)
 */
export const useMarketingPosters = (storeId: string | null) => {
  return useQuery({
    queryKey: ["marketing-posters", storeId],
    queryFn: async () => {
      if (!storeId) throw new Error("Store ID is required");

      const supabase = createClient();
      const { data, error } = await supabase
        .from("marketing_posters")
        .select("*")
        .eq("store_id", storeId)
        .eq("is_active", true)
        .order("position", { ascending: true });

      if (error) throw new Error(error.message);
      return data || [];
    },
    enabled: !!storeId,
    refetchOnWindowFocus: false,
    retry: 1,
  });
};

/**
 * Query hook for getting all marketing posters including inactive (admin view)
 */
export const useAllMarketingPosters = (storeId: string | null) => {
  return useQuery({
    queryKey: ["all-marketing-posters", storeId],
    queryFn: async () => {
      if (!storeId) throw new Error("Store ID is required");

      const supabase = createClient();
      const { data, error } = await supabase
        .from("marketing_posters")
        .select("*")
        .eq("store_id", storeId)
        .order("position", { ascending: true });

      if (error) throw new Error(error.message);
      return data || [];
    },
    enabled: !!storeId,
    refetchOnWindowFocus: false,
    retry: 1,
  });
};

// MUTATIONS

/**
 * Mutation hook for creating marketing poster with image upload
 */
export const useCreateMarketingPoster = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      storeId: string;
      file: File | Blob;
      title?: string;
      redirectUrl?: string;
    }) => {
      const supabase = createClient();

      // Compress to WebP before upload
      const compressed =
        input.file instanceof File
          ? await compressToWebP(input.file)
          : input.file;

      // Upload image and get storage path
      const fileName = `${input.storeId}/${crypto.randomUUID()}.webp`;

      const { error: uploadError } = await supabase.storage
        .from("marketing-images")
        .upload(fileName, compressed, {
          contentType: "image/webp",
          cacheControl: "3600",
          upsert: true,
        });

      if (uploadError) {
        throw new Error("Gagal mengupload gambar: " + uploadError.message);
      }

      // Create marketing poster record with storage path
      const { data, error } = await supabase
        .from("marketing_posters")
        .insert({
          store_id: input.storeId,
          title: input.title || null,
          image_url: fileName,
          redirect_url: input.redirectUrl || null,
          position: 0,
        })
        .select()
        .single();

      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["marketing-posters"] });
      queryClient.invalidateQueries({ queryKey: ["all-marketing-posters"] });
      addToast({
        title: "Poster berhasil ditambahkan",
        color: "success",
      });
    },
    onError: (error: Error) => {
      addToast({
        title: "Gagal menambahkan poster",
        description: error.message,
        color: "danger",
      });
    },
  });
};

/**
 * Mutation hook for updating marketing poster
 */
export const useUpdateMarketingPoster = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      id: string;
      updates: UpdateMarketingPosterInput;
    }) => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("marketing_posters")
        .update(input.updates)
        .eq("id", input.id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["marketing-posters"] });
      queryClient.invalidateQueries({ queryKey: ["all-marketing-posters"] });
      addToast({
        title: "Poster sudah diubah",
        color: "success",
      });
    },
    onError: (error: Error) => {
      addToast({
        title: "Gagal mengubah poster",
        description: error.message,
        color: "danger",
      });
    },
  });
};

/**
 * Mutation hook for updating marketing poster with new image
 */
export const useUpdateMarketingPosterWithImage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      id: string;
      storeId: string;
      file: File | Blob;
      oldImagePath?: string;
      title?: string;
      redirectUrl?: string;
    }) => {
      const supabase = createClient();

      // Compress to WebP before upload
      const compressed =
        input.file instanceof File
          ? await compressToWebP(input.file)
          : input.file;

      // Upload new image and get storage path
      const fileName = `${input.storeId}/${crypto.randomUUID()}.webp`;

      const { error: uploadError } = await supabase.storage
        .from("marketing-images")
        .upload(fileName, compressed, {
          contentType: "image/webp",
          cacheControl: "3600",
          upsert: true,
        });

      if (uploadError) {
        throw new Error("Gagal mengupload gambar: " + uploadError.message);
      }

      // Delete old image if provided
      if (input.oldImagePath) {
        await supabase.storage
          .from("marketing-images")
          .remove([input.oldImagePath]);
      }

      // Update marketing poster record with storage path
      const { data, error } = await supabase
        .from("marketing_posters")
        .update({
          title: input.title,
          image_url: fileName,
          redirect_url: input.redirectUrl,
        })
        .eq("id", input.id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["marketing-posters"] });
      queryClient.invalidateQueries({ queryKey: ["all-marketing-posters"] });
      addToast({
        title: "Poster sudah diubah",
        color: "success",
      });
    },
    onError: (error: Error) => {
      addToast({
        title: "Gagal mengubah poster",
        description: error.message,
        color: "danger",
      });
    },
  });
};

/**
 * Mutation hook for soft deleting marketing poster
 */
export const useDeleteMarketingPoster = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: { id: string; imagePath?: string }) => {
      const supabase = createClient();

      // Delete image from storage if provided
      if (input.imagePath) {
        await supabase.storage
          .from("marketing-images")
          .remove([input.imagePath]);
      }

      // Soft delete poster
      const { data, error } = await supabase
        .from("marketing_posters")
        .update({ is_active: false })
        .eq("id", input.id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["marketing-posters"] });
      queryClient.invalidateQueries({ queryKey: ["all-marketing-posters"] });
      addToast({
        title: "Poster sudah dihapus",
        color: "success",
      });
    },
    onError: (error: Error) => {
      addToast({
        title: "Gagal menghapus poster",
        description: error.message,
        color: "danger",
      });
    },
  });
};

/**
 * Mutation hook for permanently deleting marketing poster
 */
export const usePermanentlyDeleteMarketingPoster = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: { id: string; imagePath?: string }) => {
      const supabase = createClient();

      // Delete image from storage if provided
      if (input.imagePath) {
        await supabase.storage
          .from("marketing-images")
          .remove([input.imagePath]);
      }

      // Permanently delete poster
      const { data, error } = await supabase
        .from("marketing_posters")
        .delete()
        .eq("id", input.id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["marketing-posters"] });
      queryClient.invalidateQueries({ queryKey: ["all-marketing-posters"] });
      addToast({
        title: "Poster sudah dihapus permanen",
        color: "success",
      });
    },
    onError: (error: Error) => {
      addToast({
        title: "Gagal menghapus poster",
        description: error.message,
        color: "danger",
      });
    },
  });
};

/**
 * Mutation hook for reordering marketing posters
 */
export const useReorderMarketingPosters = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: { storeId: string; posterIds: string[] }) => {
      const supabase = createClient();
      const updates = input.posterIds.map((id, index) =>
        supabase
          .from("marketing_posters")
          .update({ position: index })
          .eq("id", id),
      );
      await Promise.all(updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["marketing-posters"] });
      queryClient.invalidateQueries({ queryKey: ["all-marketing-posters"] });
    },
    onError: (error: Error) => {
      addToast({
        title: "Gagal mengubah urutan poster",
        description: error.message,
        color: "danger",
      });
    },
  });
};
