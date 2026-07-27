/**
 * Order Status Values
 */
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled";

/**
 * Order Delivery type
 */
export interface OrderDelivery {
  id: string;
  order_id: string;
  recipient_name?: string | null;
  recipient_phone?: string | null;
  delivery_address?: string | null;
  delivery_latitude?: number | null;
  delivery_longitude?: number | null;
  shipping_cost?: number;
  location_url?: string | null;
}

/**
 * Main Order type from database
 */
export interface Order {
  id: string;
  store_id: string;
  customer_id?: string | null;
  order_date: string;
  status: OrderStatus;
  selling_price: number;
  estimated_cost: number;
  profit: number;
  special_request?: string | null;
  bouquet_description: string;
  created_at: string;
  updated_at: string;
  orderer_name?: string | null;
  orderer_phone?: string | null;
  event_at?: string | null;
  greeting_card_enabled: boolean;
  greeting_card_message?: string | null;
  promo_code?: string | null;
  promo_discount: number;
  payment_method_id?: string | null;
  public_token: string;
}

/**
 * Order creation input (admin side)
 */
export interface CreateOrderInput {
  store_id: string;
  customer_id?: string | null;
  order_date: string;
  status: OrderStatus;
  selling_price: number;
  estimated_cost: number;
  profit: number;
  special_request?: string | null;
  bouquet_description?: string | null;
  greeting_card_enabled?: boolean;
  orderer_name?: string | null;
  orderer_phone?: string | null;
}

/**
 * Order update input (customer filling form via public token)
 */
export interface UpdateOrderInput {
  order_id: string;
  store_id: string;
  recipient_name?: string | null;
  recipient_phone?: string | null;
  event_at?: string | null;
  delivery_address?: string | null;
  delivery_latitude?: number | null;
  delivery_longitude?: number | null;
  greeting_card_enabled?: boolean;
  greeting_card_message?: string | null;
  promo_code?: string | null;
  promo_discount?: number;
  payment_method_id?: string | null;
  selling_price?: number;
  profit?: number;
  special_request?: string | null;
  bouquet_description?: string | null;
}

/**
 * Order with relations (for queries that include related data)
 */
export interface OrderWithRelations extends Order {
  customer?: {
    id: string;
    name: string;
    phone?: string | null;
    notes?: string | null;
  } | null;
  store?: {
    id: string;
    name: string;
    slug: string;
    google_maps_url?: string | null;
  } | null;
  order_deliveries?: OrderDelivery | null;
  payment_method?: {
    id: string;
    type: string;
    name: string;
    account_identifier: string | null;
    account_holder: string | null;
    icon: string | null;
  } | null;
  order_media?: Array<{
    id: string;
    type: "REFERENCE" | "RESULT";
    file_path: string;
    signed_url?: string | null;
    source?: "UPLOAD" | "PASTE" | "URL" | null;
    created_at: string;
  }>;
}
