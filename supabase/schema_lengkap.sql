-- ============================================================
-- SKEMA LENGKAP DATABASE - Sistem Formulir Pesanan Buket Online
-- Gabungan seluruh migration, jalankan SEKALI di Supabase SQL Editor
-- Urutan asli file (untuk referensi):
--   20260213015901_remote_schema.sql
--   20260214040000_add_orderer_recipient_fields.sql
--   20260214111237_remote_schema.sql
--   20260228133428_create_order_deliveries_table.sql
-- ============================================================


-- ==================== 20260213015901_remote_schema.sql ====================




SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;


COMMENT ON SCHEMA "public" IS 'standard public schema';



CREATE EXTENSION IF NOT EXISTS "pg_graphql" WITH SCHEMA "graphql";






CREATE EXTENSION IF NOT EXISTS "pg_stat_statements" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "supabase_vault" WITH SCHEMA "vault";






CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA "extensions";






CREATE OR REPLACE FUNCTION "public"."check_store_ownership_for_storage"("folder_name" "text") RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM stores
    WHERE stores.id = (storage.foldername(folder_name))[0]::uuid
    AND stores.owner_id = auth.uid()
  );
END;
$$;


ALTER FUNCTION "public"."check_store_ownership_for_storage"("folder_name" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_marketing_posters_updated_at"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."update_marketing_posters_updated_at"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_order_completeness"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  NEW.completeness_percentage := calculate_order_completeness(NEW);
  NEW.is_complete := NEW.completeness_percentage >= 80;
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."update_order_completeness"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_payment_methods_updated_at"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."update_payment_methods_updated_at"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_updated_at_column"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."update_updated_at_column"() OWNER TO "postgres";

SET default_tablespace = '';

SET default_table_access_method = "heap";


CREATE TABLE IF NOT EXISTS "public"."customers" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "store_id" "uuid" NOT NULL,
    "name" "text" NOT NULL,
    "phone" "text",
    "notes" "text",
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."customers" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."marketing_posters" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "store_id" "uuid" NOT NULL,
    "title" "text",
    "image_url" "text" NOT NULL,
    "redirect_url" "text",
    "position" integer DEFAULT 0 NOT NULL,
    "is_active" boolean DEFAULT true NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."marketing_posters" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."order_media" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "order_id" "uuid" NOT NULL,
    "type" "text",
    "file_path" "text" NOT NULL,
    "source" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "order_media_source_check" CHECK (("source" = ANY (ARRAY['UPLOAD'::"text", 'PASTE'::"text", 'URL'::"text"]))),
    CONSTRAINT "order_media_type_check" CHECK (("type" = ANY (ARRAY['REFERENCE'::"text", 'RESULT'::"text"])))
);


ALTER TABLE "public"."order_media" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."orders" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "store_id" "uuid" NOT NULL,
    "customer_id" "uuid",
    "order_date" timestamp with time zone NOT NULL,
    "status" "text" NOT NULL,
    "selling_price" numeric DEFAULT 0 NOT NULL,
    "estimated_cost" numeric DEFAULT 0 NOT NULL,
    "profit" numeric DEFAULT 0 NOT NULL,
    "special_request" "text",
    "bouquet_description" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "customer_name" "text",
    "customer_phone" "text",
    "delivery_address" "text",
    "delivery_latitude" numeric,
    "delivery_longitude" numeric,
    "greeting_card_enabled" boolean DEFAULT false,
    "greeting_card_message" "text",
    "promo_code" "text",
    "promo_discount" numeric DEFAULT 0,
    "payment_method_id" "uuid",
    "public_token" "text" DEFAULT "encode"("extensions"."gen_random_bytes"(16), 'hex'::"text"),
    "event_at" timestamp with time zone,
    CONSTRAINT "orders_status_check" CHECK (("status" = ANY (ARRAY['pending'::"text", 'confirmed'::"text", 'in_progress'::"text", 'completed'::"text", 'cancelled'::"text"])))
);


ALTER TABLE "public"."orders" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."payment_methods" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "store_id" "uuid" NOT NULL,
    "type" "text" NOT NULL,
    "name" "text" NOT NULL,
    "account_identifier" "text" NOT NULL,
    "account_holder" "text" NOT NULL,
    "instructions" "text",
    "image_path" "text",
    "is_active" boolean DEFAULT true,
    "position" integer DEFAULT 0,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "payment_methods_type_check1" CHECK (("type" = ANY (ARRAY['BANK'::"text", 'EWALLET'::"text", 'QRIS'::"text"])))
);


ALTER TABLE "public"."payment_methods" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."product_catalogs" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "store_id" "uuid" NOT NULL,
    "store_slug" "text" NOT NULL,
    "name" "text" NOT NULL,
    "file_path" "text",
    "drive_url" "text",
    "drive_id" "text",
    "preview_mode" "text",
    "is_active" boolean DEFAULT true NOT NULL,
    "position" integer DEFAULT 0 NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "product_catalogs_preview_mode_check" CHECK (("preview_mode" = ANY (ARRAY['drive'::"text", 'direct'::"text", 'fallback'::"text"])))
);


ALTER TABLE "public"."product_catalogs" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."store_members" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "store_id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "role" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "store_members_role_check" CHECK (("role" = ANY (ARRAY['owner'::"text", 'staff'::"text"])))
);


ALTER TABLE "public"."store_members" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."stores" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "owner_id" "uuid" NOT NULL,
    "name" character varying(255) NOT NULL,
    "slug" character varying(255) NOT NULL,
    "owner_name" character varying(255) NOT NULL,
    "phone" character varying(50) NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "description" "text",
    "email" "text",
    "address" "text",
    "google_maps_url" "text",
    "instagram_handle" "text",
    "tiktok_handle" "text",
    "website_url" "text",
    "opening_hours_weekday" "text",
    "opening_hours_weekend" "text",
    "logo_url" "text",
    "banner_url" "text"
);


ALTER TABLE "public"."stores" OWNER TO "postgres";


COMMENT ON TABLE "public"."stores" IS 'Store profiles with detailed information';



COMMENT ON COLUMN "public"."stores"."description" IS 'Store description for customers';



COMMENT ON COLUMN "public"."stores"."email" IS 'Contact email for the store';



COMMENT ON COLUMN "public"."stores"."address" IS 'Physical address of the store';



COMMENT ON COLUMN "public"."stores"."google_maps_url" IS 'Google Maps embed URL or link';



COMMENT ON COLUMN "public"."stores"."instagram_handle" IS 'Instagram username (with or without @)';



COMMENT ON COLUMN "public"."stores"."tiktok_handle" IS 'TikTok username (with or without @)';



COMMENT ON COLUMN "public"."stores"."website_url" IS 'Website URL for the store';



COMMENT ON COLUMN "public"."stores"."opening_hours_weekday" IS 'Opening hours for Monday-Friday';



COMMENT ON COLUMN "public"."stores"."opening_hours_weekend" IS 'Opening hours for Saturday-Sunday';



COMMENT ON COLUMN "public"."stores"."logo_url" IS 'Path to logo image in storage';



COMMENT ON COLUMN "public"."stores"."banner_url" IS 'Path to banner image in storage';



CREATE OR REPLACE VIEW "public"."user_store_access" AS
 SELECT "store_id",
    "user_id",
    "role"
   FROM "public"."store_members" "sm";


ALTER VIEW "public"."user_store_access" OWNER TO "postgres";


ALTER TABLE ONLY "public"."customers"
    ADD CONSTRAINT "customers_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."marketing_posters"
    ADD CONSTRAINT "marketing_posters_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."order_media"
    ADD CONSTRAINT "order_media_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_pkey1" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_public_token_key" UNIQUE ("public_token");



ALTER TABLE ONLY "public"."payment_methods"
    ADD CONSTRAINT "payment_methods_pkey1" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."product_catalogs"
    ADD CONSTRAINT "product_catalogs_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."store_members"
    ADD CONSTRAINT "store_members_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."store_members"
    ADD CONSTRAINT "store_members_store_id_user_id_key" UNIQUE ("store_id", "user_id");



ALTER TABLE ONLY "public"."stores"
    ADD CONSTRAINT "stores_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."stores"
    ADD CONSTRAINT "stores_slug_key" UNIQUE ("slug");



CREATE INDEX "idx_marketing_posters_position" ON "public"."marketing_posters" USING "btree" ("store_id", "position");



CREATE INDEX "idx_marketing_posters_store_id" ON "public"."marketing_posters" USING "btree" ("store_id");



CREATE INDEX "idx_orders_event_at" ON "public"."orders" USING "btree" ("event_at");



CREATE INDEX "idx_stores_owner_id" ON "public"."stores" USING "btree" ("owner_id");



CREATE INDEX "idx_stores_slug" ON "public"."stores" USING "btree" ("slug");



CREATE INDEX "idx_stores_user_id" ON "public"."stores" USING "btree" ("owner_id");



CREATE INDEX "product_catalogs_drive_id_idx" ON "public"."product_catalogs" USING "btree" ("drive_id");



CREATE INDEX "product_catalogs_store_id_idx" ON "public"."product_catalogs" USING "btree" ("store_id");



CREATE INDEX "product_catalogs_store_slug_idx" ON "public"."product_catalogs" USING "btree" ("store_slug");



CREATE INDEX "product_catalogs_store_slug_position_idx" ON "public"."product_catalogs" USING "btree" ("store_slug", "position");



CREATE OR REPLACE TRIGGER "marketing_posters_updated_at" BEFORE UPDATE ON "public"."marketing_posters" FOR EACH ROW EXECUTE FUNCTION "public"."update_marketing_posters_updated_at"();



CREATE OR REPLACE TRIGGER "update_stores_updated_at" BEFORE UPDATE ON "public"."stores" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



ALTER TABLE ONLY "public"."customers"
    ADD CONSTRAINT "customers_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."marketing_posters"
    ADD CONSTRAINT "marketing_posters_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."order_media"
    ADD CONSTRAINT "order_media_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id");



ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_payment_method_id_fkey" FOREIGN KEY ("payment_method_id") REFERENCES "public"."payment_methods"("id");



ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_store_id_fkey1" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."payment_methods"
    ADD CONSTRAINT "payment_methods_store_id_fkey1" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."product_catalogs"
    ADD CONSTRAINT "product_catalogs_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."store_members"
    ADD CONSTRAINT "store_members_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."store_members"
    ADD CONSTRAINT "store_members_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id");



ALTER TABLE ONLY "public"."stores"
    ADD CONSTRAINT "stores_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



CREATE POLICY "Public can view active marketing posters" ON "public"."marketing_posters" FOR SELECT USING (("is_active" = true));



CREATE POLICY "Store members can delete marketing posters" ON "public"."marketing_posters" FOR DELETE USING (("store_id" IN ( SELECT "store_members"."store_id"
   FROM "public"."store_members"
  WHERE ("store_members"."user_id" = "auth"."uid"()))));



CREATE POLICY "Store members can insert marketing posters" ON "public"."marketing_posters" FOR INSERT WITH CHECK (("store_id" IN ( SELECT "store_members"."store_id"
   FROM "public"."store_members"
  WHERE ("store_members"."user_id" = "auth"."uid"()))));



CREATE POLICY "Store members can update marketing posters" ON "public"."marketing_posters" FOR UPDATE USING (("store_id" IN ( SELECT "store_members"."store_id"
   FROM "public"."store_members"
  WHERE ("store_members"."user_id" = "auth"."uid"()))));



CREATE POLICY "Store members can view marketing posters" ON "public"."marketing_posters" FOR SELECT USING (("store_id" IN ( SELECT "store_members"."store_id"
   FROM "public"."store_members"
  WHERE ("store_members"."user_id" = "auth"."uid"()))));



CREATE POLICY "access customers by store membership" ON "public"."customers" USING (("store_id" IN ( SELECT "user_store_access"."store_id"
   FROM "public"."user_store_access"
  WHERE ("user_store_access"."user_id" = "auth"."uid"()))));



CREATE POLICY "access order media by order" ON "public"."order_media" USING ((EXISTS ( SELECT 1
   FROM ("public"."orders" "o"
     JOIN "public"."user_store_access" "usa" ON (("usa"."store_id" = "o"."store_id")))
  WHERE (("o"."id" = "order_media"."order_id") AND ("usa"."user_id" = "auth"."uid"())))));



CREATE POLICY "access orders by store membership" ON "public"."orders" USING (("store_id" IN ( SELECT "user_store_access"."store_id"
   FROM "public"."user_store_access"
  WHERE ("user_store_access"."user_id" = "auth"."uid"()))));



CREATE POLICY "access payment methods by store" ON "public"."payment_methods" USING (("store_id" IN ( SELECT "user_store_access"."store_id"
   FROM "public"."user_store_access"
  WHERE ("user_store_access"."user_id" = "auth"."uid"()))));



CREATE POLICY "delete order media by store owner" ON "public"."order_media" FOR DELETE USING (("order_id" IN ( SELECT "o"."id"
   FROM ("public"."orders" "o"
     JOIN "public"."stores" "s" ON (("s"."id" = "o"."store_id")))
  WHERE ("s"."owner_id" = "auth"."uid"()))));



CREATE POLICY "insert order media by store owner" ON "public"."order_media" FOR INSERT WITH CHECK (("order_id" IN ( SELECT "o"."id"
   FROM ("public"."orders" "o"
     JOIN "public"."stores" "s" ON (("s"."id" = "o"."store_id")))
  WHERE ("s"."owner_id" = "auth"."uid"()))));



CREATE POLICY "insert store" ON "public"."stores" FOR INSERT WITH CHECK (("owner_id" = "auth"."uid"()));



CREATE POLICY "insert store member" ON "public"."store_members" FOR INSERT WITH CHECK (("store_id" IN ( SELECT "stores"."id"
   FROM "public"."stores"
  WHERE ("stores"."owner_id" = "auth"."uid"()))));



ALTER TABLE "public"."marketing_posters" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."product_catalogs" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "public access order by token" ON "public"."orders" FOR SELECT USING (("public_token" IS NOT NULL));



CREATE POLICY "public read active product catalogs" ON "public"."product_catalogs" FOR SELECT USING (("is_active" = true));



CREATE POLICY "select order media by store owner" ON "public"."order_media" FOR SELECT USING (("order_id" IN ( SELECT "o"."id"
   FROM ("public"."orders" "o"
     JOIN "public"."stores" "s" ON (("s"."id" = "o"."store_id")))
  WHERE ("s"."owner_id" = "auth"."uid"()))));



CREATE POLICY "select own store" ON "public"."stores" FOR SELECT USING (("owner_id" = "auth"."uid"()));



CREATE POLICY "select store members" ON "public"."store_members" FOR SELECT USING ((("user_id" = "auth"."uid"()) OR ("store_id" IN ( SELECT "stores"."id"
   FROM "public"."stores"
  WHERE ("stores"."owner_id" = "auth"."uid"())))));



CREATE POLICY "store member manage product catalogs" ON "public"."product_catalogs" USING (("store_id" IN ( SELECT "sm"."store_id"
   FROM "public"."store_members" "sm"
  WHERE ("sm"."user_id" = "auth"."uid"())))) WITH CHECK (("store_id" IN ( SELECT "sm"."store_id"
   FROM "public"."store_members" "sm"
  WHERE ("sm"."user_id" = "auth"."uid"()))));



CREATE POLICY "update order media by store owner" ON "public"."order_media" FOR UPDATE USING (("order_id" IN ( SELECT "o"."id"
   FROM ("public"."orders" "o"
     JOIN "public"."stores" "s" ON (("s"."id" = "o"."store_id")))
  WHERE ("s"."owner_id" = "auth"."uid"()))));



CREATE POLICY "update own store" ON "public"."stores" FOR UPDATE USING (("owner_id" = "auth"."uid"()));





ALTER PUBLICATION "supabase_realtime" OWNER TO "postgres";


ALTER PUBLICATION "supabase_realtime" ADD TABLE ONLY "public"."stores";



GRANT USAGE ON SCHEMA "public" TO "postgres";
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";
GRANT USAGE ON SCHEMA "public" TO "service_role";

























































































































































GRANT ALL ON FUNCTION "public"."check_store_ownership_for_storage"("folder_name" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."check_store_ownership_for_storage"("folder_name" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."check_store_ownership_for_storage"("folder_name" "text") TO "service_role";



GRANT ALL ON FUNCTION "public"."update_marketing_posters_updated_at"() TO "anon";
GRANT ALL ON FUNCTION "public"."update_marketing_posters_updated_at"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_marketing_posters_updated_at"() TO "service_role";



GRANT ALL ON FUNCTION "public"."update_order_completeness"() TO "anon";
GRANT ALL ON FUNCTION "public"."update_order_completeness"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_order_completeness"() TO "service_role";



GRANT ALL ON FUNCTION "public"."update_payment_methods_updated_at"() TO "anon";
GRANT ALL ON FUNCTION "public"."update_payment_methods_updated_at"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_payment_methods_updated_at"() TO "service_role";



GRANT ALL ON FUNCTION "public"."update_updated_at_column"() TO "anon";
GRANT ALL ON FUNCTION "public"."update_updated_at_column"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_updated_at_column"() TO "service_role";


















GRANT ALL ON TABLE "public"."customers" TO "anon";
GRANT ALL ON TABLE "public"."customers" TO "authenticated";
GRANT ALL ON TABLE "public"."customers" TO "service_role";



GRANT ALL ON TABLE "public"."marketing_posters" TO "anon";
GRANT ALL ON TABLE "public"."marketing_posters" TO "authenticated";
GRANT ALL ON TABLE "public"."marketing_posters" TO "service_role";



GRANT ALL ON TABLE "public"."order_media" TO "anon";
GRANT ALL ON TABLE "public"."order_media" TO "authenticated";
GRANT ALL ON TABLE "public"."order_media" TO "service_role";



GRANT ALL ON TABLE "public"."orders" TO "anon";
GRANT ALL ON TABLE "public"."orders" TO "authenticated";
GRANT ALL ON TABLE "public"."orders" TO "service_role";



GRANT ALL ON TABLE "public"."payment_methods" TO "anon";
GRANT ALL ON TABLE "public"."payment_methods" TO "authenticated";
GRANT ALL ON TABLE "public"."payment_methods" TO "service_role";



GRANT ALL ON TABLE "public"."product_catalogs" TO "anon";
GRANT ALL ON TABLE "public"."product_catalogs" TO "authenticated";
GRANT ALL ON TABLE "public"."product_catalogs" TO "service_role";



GRANT ALL ON TABLE "public"."store_members" TO "anon";
GRANT ALL ON TABLE "public"."store_members" TO "authenticated";
GRANT ALL ON TABLE "public"."store_members" TO "service_role";



GRANT ALL ON TABLE "public"."stores" TO "anon";
GRANT ALL ON TABLE "public"."stores" TO "authenticated";
GRANT ALL ON TABLE "public"."stores" TO "service_role";



GRANT ALL ON TABLE "public"."user_store_access" TO "anon";
GRANT ALL ON TABLE "public"."user_store_access" TO "authenticated";
GRANT ALL ON TABLE "public"."user_store_access" TO "service_role";









ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "service_role";































drop extension if exists "pg_net";


  create policy "ALL 1mkucbz_0"
  on "storage"."objects"
  as permissive
  for select
  to public
using ((bucket_id = 'store-assets'::text));



  create policy "ALL 1mkucbz_1"
  on "storage"."objects"
  as permissive
  for insert
  to public
with check ((bucket_id = 'store-assets'::text));



  create policy "ALL 1mkucbz_2"
  on "storage"."objects"
  as permissive
  for update
  to public
using ((bucket_id = 'store-assets'::text));



  create policy "ALL 1mkucbz_3"
  on "storage"."objects"
  as permissive
  for delete
  to public
using ((bucket_id = 'store-assets'::text));



  create policy "Allow authenticated users to delete payment method images"
  on "storage"."objects"
  as permissive
  for delete
  to public
using (((bucket_id = 'payment-methods'::text) AND (auth.uid() IS NOT NULL) AND (split_part(name, '/'::text, 1) IN ( SELECT (user_store_access.store_id)::text AS store_id
   FROM public.user_store_access
  WHERE (user_store_access.user_id = auth.uid())))));



  create policy "Allow authenticated users to update payment method images"
  on "storage"."objects"
  as permissive
  for update
  to public
using (((bucket_id = 'payment-methods'::text) AND (auth.uid() IS NOT NULL) AND (split_part(name, '/'::text, 1) IN ( SELECT (user_store_access.store_id)::text AS store_id
   FROM public.user_store_access
  WHERE (user_store_access.user_id = auth.uid())))));



  create policy "Allow authenticated users to upload payment method images"
  on "storage"."objects"
  as permissive
  for insert
  to public
with check (((bucket_id = 'payment-methods'::text) AND (auth.uid() IS NOT NULL) AND (split_part(name, '/'::text, 1) IN ( SELECT (user_store_access.store_id)::text AS store_id
   FROM public.user_store_access
  WHERE (user_store_access.user_id = auth.uid())))));



  create policy "Allow public to view payment method images"
  on "storage"."objects"
  as permissive
  for select
  to public
using ((bucket_id = 'payment-methods'::text));



  create policy "Public Access for Payment Method Images"
  on "storage"."objects"
  as permissive
  for select
  to public
using ((bucket_id = 'payment-methods'::text));



  create policy "Store members can delete paper catalog PDFs"
  on "storage"."objects"
  as permissive
  for delete
  to authenticated
using (((bucket_id = 'paper-catalogs'::text) AND ((storage.foldername(name))[1] IN ( SELECT (s.id)::text AS id
   FROM (public.stores s
     JOIN public.store_members sm ON ((sm.store_id = s.id)))
  WHERE (sm.user_id = auth.uid())))));



  create policy "Store members can upload paper catalog PDFs"
  on "storage"."objects"
  as permissive
  for insert
  to authenticated
with check (((bucket_id = 'paper-catalogs'::text) AND ((storage.foldername(name))[1] IN ( SELECT (s.id)::text AS id
   FROM (public.stores s
     JOIN public.store_members sm ON ((sm.store_id = s.id)))
  WHERE (sm.user_id = auth.uid())))));



  create policy "Store members can view paper catalog PDFs"
  on "storage"."objects"
  as permissive
  for select
  to authenticated
using (((bucket_id = 'paper-catalogs'::text) AND ((storage.foldername(name))[1] IN ( SELECT (s.id)::text AS id
   FROM (public.stores s
     JOIN public.store_members sm ON ((sm.store_id = s.id)))
  WHERE (sm.user_id = auth.uid())))));



  create policy "Store owners can delete payment method images"
  on "storage"."objects"
  as permissive
  for delete
  to public
using (((bucket_id = 'payment-methods'::text) AND (auth.role() = 'authenticated'::text) AND ((storage.foldername(name))[1] IN ( SELECT stores.slug
   FROM public.stores
  WHERE (stores.owner_id = auth.uid())))));



  create policy "Store owners can update payment method images"
  on "storage"."objects"
  as permissive
  for update
  to public
using (((bucket_id = 'payment-methods'::text) AND (auth.role() = 'authenticated'::text) AND ((storage.foldername(name))[1] IN ( SELECT stores.slug
   FROM public.stores
  WHERE (stores.owner_id = auth.uid())))));



  create policy "Store owners can upload payment method images"
  on "storage"."objects"
  as permissive
  for insert
  to public
with check (((bucket_id = 'payment-methods'::text) AND (auth.role() = 'authenticated'::text) AND ((storage.foldername(name))[1] IN ( SELECT stores.slug
   FROM public.stores
  WHERE (stores.owner_id = auth.uid())))));



  create policy "allow reads from order-media"
  on "storage"."objects"
  as permissive
  for select
  to public
using ((bucket_id = 'order-media'::text));



  create policy "allow uploads to order-media"
  on "storage"."objects"
  as permissive
  for insert
  to public
with check ((bucket_id = 'order-media'::text));



  create policy "public read product catalog files"
  on "storage"."objects"
  as permissive
  for select
  to public
using ((bucket_id = 'product-catalogs'::text));



  create policy "store member manage product catalog files"
  on "storage"."objects"
  as permissive
  for all
  to public
using (((bucket_id = 'product-catalogs'::text) AND (split_part(name, '/'::text, 1) IN ( SELECT (sm.store_id)::text AS store_id
   FROM public.store_members sm
  WHERE (sm.user_id = auth.uid())))))
with check (((bucket_id = 'product-catalogs'::text) AND (split_part(name, '/'::text, 1) IN ( SELECT (sm.store_id)::text AS store_id
   FROM public.store_members sm
  WHERE (sm.user_id = auth.uid())))));




-- ==================== 20260214040000_add_orderer_recipient_fields.sql ====================

-- Migration: Add orderer and recipient field separation
-- Date: 2026-02-14
-- Description:
--   1. Rename customer_name -> recipient_name (person receiving the bouquet)
--   2. Rename customer_phone -> recipient_phone (phone for delivery coordination)
--   3. Add orderer_name (person placing the order)
--   4. Add orderer_phone (phone number of person placing the order)

-- ===========================================
-- STEP 1: Rename existing columns for clarity
-- ===========================================

ALTER TABLE "public"."orders"
RENAME COLUMN "customer_name" TO "recipient_name";

ALTER TABLE "public"."orders"
RENAME COLUMN "customer_phone" TO "recipient_phone";

-- ===========================================
-- STEP 2: Add new columns for orderer data
-- ===========================================

ALTER TABLE "public"."orders"
ADD COLUMN "orderer_name" TEXT,
ADD COLUMN "orderer_phone" TEXT;

-- ===========================================
-- STEP 3: Add comments for documentation
-- ===========================================

COMMENT ON COLUMN "public"."orders"."recipient_name" IS 'Nama penerima bouquet (diisi oleh customer via form public token)';
COMMENT ON COLUMN "public"."orders"."recipient_phone" IS 'Nomor WhatsApp penerima untuk koordinasi pengiriman (diisi oleh customer via form public token)';
COMMENT ON COLUMN "public"."orders"."orderer_name" IS 'Nama pemesan (diisi oleh seller saat membuat order)';
COMMENT ON COLUMN "public"."orders"."orderer_phone" IS 'Nomor telepon pemesan untuk komunikasi dengan seller (diisi oleh seller saat membuat order)';

-- ==================== 20260214111237_remote_schema.sql ====================

alter table "public"."orders" add column "shipping_cost" numeric default 0;



-- ==================== 20260228133428_create_order_deliveries_table.sql ====================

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
