/**
 * Payment method type
 */
export interface PaymentMethod {
  id: string;
  store_id: string;
  type: "BANK" | "EWALLET" | "QRIS";
  name: string;
  account_identifier: string;
  account_holder: string;
  instructions?: string | null;
  image_path?: string | null;
  is_active: boolean;
  position: number;
  created_at: string;
}

/**
 * Payment method creation input
 */
export interface CreatePaymentMethodInput {
  store_id: string;
  type: "BANK" | "EWALLET" | "QRIS";
  name: string;
  account_identifier: string;
  account_holder: string;
  instructions?: string;
  image_path?: string;
  is_active?: boolean;
  position?: number;
}

/**
 * Payment method update input
 */
export interface UpdatePaymentMethodInput {
  type?: "BANK" | "EWALLET" | "QRIS";
  name?: string;
  account_identifier?: string;
  account_holder?: string;
  instructions?: string | null;
  image_path?: string | null;
  is_active?: boolean;
  position?: number;
}
