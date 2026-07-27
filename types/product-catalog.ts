/**
 * Product catalog type (public catalog for display)
 */
export interface ProductCatalog {
  id: string;
  store_id: string;
  store_slug: string;
  name: string;
  file_path?: string; // Optional now, for backward compatibility
  drive_url?: string; // Google Drive share URL
  drive_id?: string; // Extracted from URL
  preview_mode?: "drive" | "direct" | "fallback";
  is_active: boolean;
  position: number;
  created_at: string;
}

/**
 * Product catalog creation input
 */
export interface CreateProductCatalogInput {
  store_id: string;
  store_slug: string;
  name: string;
  drive_url: string;
  drive_id: string;
  is_active?: boolean;
  position?: number;
}

/**
 * Product catalog update input
 */
export interface UpdateProductCatalogInput {
  name?: string;
  drive_url?: string;
  drive_id?: string;
  is_active?: boolean;
  position?: number;
}
