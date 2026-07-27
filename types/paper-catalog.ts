/**
 * Paper catalog type
 */
export interface PaperCatalog {
  id: string;
  store_id: string;
  code: string;
  name: string;
  description?: string | null;
  is_active: boolean;
  created_at: string;
}

/**
 * Paper catalog creation input
 */
export interface CreatePaperCatalogInput {
  store_id: string;
  code: string;
  name: string;
  description?: string;
  is_active?: boolean;
}

/**
 * Paper catalog update input
 */
export interface UpdatePaperCatalogInput {
  code?: string;
  name?: string;
  description?: string | null;
  is_active?: boolean;
}

/**
 * Legacy types (kept for compatibility)
 */
export type PaperCatalogInsert = Omit<PaperCatalog, "id" | "created_at">;
export type PaperCatalogUpdate = Partial<
  Omit<PaperCatalog, "id" | "store_id" | "created_at">
>;
