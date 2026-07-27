import { addToast } from "@heroui/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { createClient } from "@/lib/supabase/client";
import { extractDriveId } from "@/lib/utils/drive-url";

// TYPES

type CreateProductCatalogInput = {
  storeId: string;
  storeSlug: string;
  name: string;
  driveUrl: string;
};

// QUERIES

/**
 * Query hook for getting product catalogs for a store
 */
export const useGetProductCatalogs = (storeId: string | null) => {
  return useQuery({
    queryKey: ["product-catalogs", storeId],
    queryFn: async () => {
      if (!storeId) throw new Error("Store ID is required");

      const supabase = createClient();
      const { data, error } = await supabase
        .from("product_catalogs")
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

/**
 * Query hook for getting active product catalogs (public view)
 */
export const useGetActiveProductCatalogs = (storeSlug: string | null) => {
  return useQuery({
    queryKey: ["active-product-catalogs", storeSlug],
    queryFn: async () => {
      if (!storeSlug) throw new Error("Store slug is required");

      const supabase = createClient();
      const { data, error } = await supabase
        .from("product_catalogs")
        .select("*")
        .eq("store_slug", storeSlug)
        .eq("is_active", true)
        .order("position", { ascending: true });

      if (error) throw new Error(error.message);
      return data || [];
    },
    enabled: !!storeSlug,
    refetchOnWindowFocus: false,
    retry: 1,
  });
};

// MUTATIONS

/**
 * Mutation hook for creating product catalog
 */
export const useCreateProductCatalog = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateProductCatalogInput) => {
      const supabase = createClient();

      const driveId = extractDriveId(input.driveUrl);
      if (!driveId) {
        throw new Error("URL Google Drive tidak valid");
      }

      const { data, error } = await supabase
        .from("product_catalogs")
        .insert({
          store_id: input.storeId,
          store_slug: input.storeSlug,
          name: input.name,
          drive_url: input.driveUrl,
          drive_id: driveId,
          preview_mode: "drive",
          is_active: true,
          position: 0,
        })
        .select()
        .single();

      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["product-catalogs"] });
      addToast({
        title: "Katalog berhasil ditambahkan",
        color: "success",
      });
    },
    onError: (error: Error) => {
      addToast({
        title: "Gagal menambahkan katalog",
        description: error.message,
        color: "danger",
      });
    },
  });
};

/**
 * Mutation hook for deleting product catalog
 */
export const useDeleteProductCatalog = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (catalogId: string) => {
      const supabase = createClient();
      const { error } = await supabase
        .from("product_catalogs")
        .delete()
        .eq("id", catalogId);

      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["product-catalogs"] });
      addToast({
        title: "Katalog sudah dihapus",
        color: "success",
      });
    },
    onError: (error: Error) => {
      addToast({
        title: "Tidak berhasil menghapus katalog",
        description: error.message,
        color: "danger",
      });
    },
  });
};
