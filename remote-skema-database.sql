-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.customers (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL,
  name text NOT NULL,
  phone text,
  notes text,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT customers_pkey PRIMARY KEY (id),
  CONSTRAINT customers_store_id_fkey FOREIGN KEY (store_id) REFERENCES public.stores(id)
);
CREATE TABLE public.marketing_posters (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL,
  title text,
  image_url text NOT NULL,
  redirect_url text,
  position integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT marketing_posters_pkey PRIMARY KEY (id),
  CONSTRAINT marketing_posters_store_id_fkey FOREIGN KEY (store_id) REFERENCES public.stores(id)
);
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
  CONSTRAINT order_deliveries_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id)
);
CREATE TABLE public.order_media (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL,
  type text CHECK (type = ANY (ARRAY['REFERENCE'::text, 'RESULT'::text])),
  file_path text NOT NULL,
  source text CHECK (source = ANY (ARRAY['UPLOAD'::text, 'PASTE'::text, 'URL'::text])),
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT order_media_pkey PRIMARY KEY (id),
  CONSTRAINT order_media_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id)
);
CREATE TABLE public.orders (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL,
  customer_id uuid,
  order_date timestamp with time zone NOT NULL,
  status text NOT NULL CHECK (status = ANY (ARRAY['pending'::text, 'confirmed'::text, 'in_progress'::text, 'completed'::text, 'cancelled'::text])),
  selling_price numeric NOT NULL DEFAULT 0,
  estimated_cost numeric NOT NULL DEFAULT 0,
  profit numeric NOT NULL DEFAULT 0,
  special_request text,
  bouquet_description text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  greeting_card_enabled boolean DEFAULT false,
  greeting_card_message text,
  promo_code text,
  promo_discount numeric DEFAULT 0,
  payment_method_id uuid,
  public_token text DEFAULT encode(gen_random_bytes(16), 'hex'::text) UNIQUE,
  event_at timestamp with time zone,
  orderer_name text,
  orderer_phone text,
  CONSTRAINT orders_pkey PRIMARY KEY (id),
  CONSTRAINT orders_store_id_fkey1 FOREIGN KEY (store_id) REFERENCES public.stores(id),
  CONSTRAINT orders_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES public.customers(id),
  CONSTRAINT orders_payment_method_id_fkey FOREIGN KEY (payment_method_id) REFERENCES public.payment_methods(id)
);
CREATE TABLE public.payment_methods (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL,
  type text NOT NULL CHECK (type = ANY (ARRAY['BANK'::text, 'EWALLET'::text, 'QRIS'::text])),
  name text NOT NULL,
  account_identifier text NOT NULL,
  account_holder text NOT NULL,
  instructions text,
  image_path text,
  is_active boolean DEFAULT true,
  position integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT payment_methods_pkey PRIMARY KEY (id),
  CONSTRAINT payment_methods_store_id_fkey1 FOREIGN KEY (store_id) REFERENCES public.stores(id)
);
CREATE TABLE public.product_catalogs (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL,
  store_slug text NOT NULL,
  name text NOT NULL,
  file_path text,
  drive_url text,
  drive_id text,
  preview_mode text CHECK (preview_mode = ANY (ARRAY['drive'::text, 'direct'::text, 'fallback'::text])),
  is_active boolean NOT NULL DEFAULT true,
  position integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT product_catalogs_pkey PRIMARY KEY (id),
  CONSTRAINT product_catalogs_store_id_fkey FOREIGN KEY (store_id) REFERENCES public.stores(id)
);
CREATE TABLE public.store_members (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL,
  user_id uuid NOT NULL,
  role text NOT NULL CHECK (role = ANY (ARRAY['owner'::text, 'staff'::text])),
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT store_members_pkey PRIMARY KEY (id),
  CONSTRAINT store_members_store_id_fkey FOREIGN KEY (store_id) REFERENCES public.stores(id),
  CONSTRAINT store_members_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.stores (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  name character varying NOT NULL,
  slug character varying NOT NULL UNIQUE,
  owner_name character varying NOT NULL,
  phone character varying NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  description text,
  email text,
  address text,
  google_maps_url text,
  instagram_handle text,
  tiktok_handle text,
  website_url text,
  opening_hours_weekday text,
  opening_hours_weekend text,
  logo_url text,
  banner_url text,
  access_pin text,
  CONSTRAINT stores_pkey PRIMARY KEY (id),
  CONSTRAINT stores_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES auth.users(id)
);