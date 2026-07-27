/**
 * Customer type from database
 */
export interface Customer {
  id: string;
  store_id: string;
  name: string;
  phone?: string | null;
  notes?: string | null;
  created_at: string;
}

/**
 * Customer creation input
 */
export interface CreateCustomerInput {
  store_id: string;
  name: string;
  phone?: string;
  notes?: string;
}

/**
 * Customer update input
 */
export interface UpdateCustomerInput {
  name?: string;
  phone?: string | null;
  notes?: string | null;
}

/**
 * Customer with orders (for queries that include related orders)
 */
export interface CustomerWithOrders extends Customer {
  orders?: Array<{
    id: string;
    order_date: string;
    status: string;
    selling_price: number;
  }>;
}

/**
 * Order Media type from database
 */
export type OrderMediaType = "REFERENCE" | "RESULT";
export type OrderMediaSource = "UPLOAD" | "PASTE" | "URL";

export interface OrderMedia {
  id: string;
  order_id: string;
  type: OrderMediaType;
  file_path: string;
  source: OrderMediaSource;
  created_at: string;
}

/**
 * Order media creation input
 */
export interface CreateOrderMediaInput {
  order_id: string;
  type: OrderMediaType;
  file_path: string;
  source: OrderMediaSource;
}

/**
 * Order media update input
 */
export interface UpdateOrderMediaInput {
  type?: OrderMediaType;
  file_path?: string;
  source?: OrderMediaSource;
}

/**
 * Order Papers (junction table linking orders to paper catalogs)
 */
export interface OrderPaper {
  id: string;
  order_id: string;
  paper_id: string;
}

/**
 * Order paper creation input
 */
export interface CreateOrderPaperInput {
  order_id: string;
  paper_id: string;
}
