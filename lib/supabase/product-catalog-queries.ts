import type {
  ProductCatalog,
  CreateProductCatalogInput,
  UpdateProductCatalogInput,
} from "@/types/product-catalog";

import { createClient } from "./client";

export async function getProductCatalogs(
  storeId: string,
): Promise<ProductCatalog[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("product_catalogs")
    .select("*")
    .eq("store_id", storeId)
    .order("position", { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function getActiveProductCatalogs(
  storeSlug: string,
): Promise<ProductCatalog[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("product_catalogs")
    .select("*")
    .eq("store_slug", storeSlug)
    .eq("is_active", true)
    .order("position", { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function createProductCatalog(
  input: CreateProductCatalogInput,
): Promise<ProductCatalog> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("product_catalogs")
    .insert({
      store_id: input.store_id,
      store_slug: input.store_slug,
      name: input.name,
      drive_url: input.drive_url,
      drive_id: input.drive_id,
      preview_mode: "drive",
      is_active: input.is_active ?? true,
      position: input.position ?? 0,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateProductCatalog(
  id: string,
  updates: UpdateProductCatalogInput,
): Promise<ProductCatalog> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("product_catalogs")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteProductCatalog(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("product_catalogs")
    .delete()
    .eq("id", id);
  if (error) throw error;
}

export async function reorderCatalogs(
  storeId: string,
  catalogIds: string[],
): Promise<void> {
  const supabase = createClient();
  const updates = catalogIds.map((id, index) =>
    supabase.from("product_catalogs").update({ position: index }).eq("id", id),
  );
  await Promise.all(updates);
}
