-- Contoh memisahkan detail pengiriman dari tabel orders
CREATE TABLE public.order_deliveries (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL UNIQUE,
  recipient_name text,
  recipient_phone text,
  delivery_address text,
  delivery_latitude numeric,
  delivery_longitude numeric,
  shipping_cost numeric DEFAULT 0,
  CONSTRAINT order_deliveries_pkey PRIMARY KEY (id),
  CONSTRAINT order_deliveries_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE
);

-- Memindahkan ribuan data pengiriman lama ke tabel baru
INSERT INTO public.order_deliveries (
  order_id, recipient_name, recipient_phone, delivery_address, 
  delivery_latitude, delivery_longitude, shipping_cost
)
SELECT 
  id, recipient_name, recipient_phone, delivery_address, 
  delivery_latitude, delivery_longitude, shipping_cost
FROM public.orders
WHERE delivery_address IS NOT NULL 
   OR recipient_name IS NOT NULL 
   OR recipient_phone IS NOT NULL
   OR delivery_latitude IS NOT NULL
   OR delivery_longitude IS NOT NULL
   OR shipping_cost > 0;

-- Optional: Drop the old columns from the orders table
ALTER TABLE public.orders 
  DROP COLUMN IF EXISTS recipient_name,
  DROP COLUMN IF EXISTS recipient_phone,
  DROP COLUMN IF EXISTS delivery_address,
  DROP COLUMN IF EXISTS delivery_latitude,
  DROP COLUMN IF EXISTS delivery_longitude,
  DROP COLUMN IF EXISTS shipping_cost;
