/**
 * Product catalog type (imported for PublicStoreData)
 */
import type { ProductCatalog } from "./product-catalog";

/**
 * Store type from database
 */
export interface Store {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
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
  created_at: string;
  updated_at: string;
  access_pin?: string | null;
}

/**
 * Store creation input
 */
export interface CreateStoreInput {
  owner_id: string; // FK to auth.users
  name: string;
  slug: string;
  owner_name: string;
  phone: string;
}

/**
 * Store update input
 */
export interface UpdateStoreInput {
  name?: string;
  owner_name?: string;
  phone?: string;
}

/**
 * Store with member info
 */
export interface StoreWithMembers extends Store {
  members?: StoreMember[];
}

/**
 * Store member type
 */
export interface StoreMember {
  id: string;
  store_id: string;
  user_id: string;
  role: "owner" | "staff";
  created_at: string;
}

/**
 * Marketing poster type for store landing pages
 */
export interface MarketingPoster {
  id: string;
  store_id: string;
  title?: string | null;
  image_url: string;
  redirect_url?: string | null;
  position: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Marketing poster creation input
 */
export interface CreateMarketingPosterInput {
  store_id: string;
  title?: string;
  image_url: string;
  redirect_url?: string;
  position?: number;
}

/**
 * Marketing poster update input
 */
export interface UpdateMarketingPosterInput {
  title?: string;
  image_url?: string;
  redirect_url?: string;
  position?: number;
  is_active?: boolean;
}

/**
 * Public store data for landing page
 */
export interface PublicStoreData {
  store: Store;
  marketingPosters: MarketingPoster[];
  catalogs: ProductCatalog[];
}
