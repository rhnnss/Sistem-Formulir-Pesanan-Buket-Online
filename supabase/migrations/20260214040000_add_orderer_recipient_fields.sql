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
