-- =====================================================
-- SEED DATA FOR CUSTOMERS, PAYMENT METHODS & ORDERS
-- =====================================================
-- Store ID: e59e1ad6-5bee-41e5-a08c-57da9f1995d9
-- User ID: 841abdf5-64c1-4913-a135-44a9d670f6a9
-- =====================================================

DO $$
DECLARE
    v_store_id uuid := 'e59e1ad6-5bee-41e5-a08c-57da9f1995d9';
    v_customer_count integer;
    v_payment_count integer;
    v_random_customer_1 uuid;
    v_random_customer_2 uuid;
    v_random_customer_3 uuid;
    v_payment_bank uuid;
    v_payment_ewallet uuid;
    v_payment_qris uuid;
BEGIN
    RAISE NOTICE 'Using Store ID: %', v_store_id;

    -- =====================================================
    -- CREATE CUSTOMERS (if not exists)
    -- =====================================================
    SELECT COUNT(*) INTO v_customer_count FROM "customers" WHERE "store_id" = v_store_id;

    IF v_customer_count = 0 THEN
        RAISE NOTICE 'Creating customers...';

        INSERT INTO "customers" ("store_id", "name", "phone", "notes")
        VALUES
            (v_store_id, 'Sarah Putri', '+628111111111', 'Customer setia, sering pesan untuk ulang tahun'),
            (v_store_id, 'Budi Santoso', '+628222222222', 'Pelanggan corporate, sering pesan untuk event kantor'),
            (v_store_id, 'Dewi Lestari', '+628333333333', 'Suka buket dengan warna pastel'),
            (v_store_id, 'Rina Maharani', '+628444444444', NULL),
            (v_store_id, 'Andi Pratama', '+628555555555', 'Pelanggan baru, first order via website'),
            (v_store_id, 'Maya Sari', '+628666666666', 'Pernah cancel order, reschedule')
        ON CONFLICT DO NOTHING;

        RAISE NOTICE 'Customers created!';
    ELSE
        RAISE NOTICE 'Customers already exist (% found).', v_customer_count;
    END IF;

    -- Get 3 random customers
    SELECT "id" INTO v_random_customer_1 FROM "customers" WHERE "store_id" = v_store_id ORDER BY RANDOM() LIMIT 1;
    SELECT "id" INTO v_random_customer_2 FROM "customers" WHERE "store_id" = v_store_id AND "id" != v_random_customer_1 ORDER BY RANDOM() LIMIT 1;
    SELECT "id" INTO v_random_customer_3 FROM "customers" WHERE "store_id" = v_store_id AND "id" != v_random_customer_1 ORDER BY RANDOM() LIMIT 1;

    RAISE NOTICE 'Using customers: %, %, %', v_random_customer_1, v_random_customer_2, v_random_customer_3;

    -- =====================================================
    -- ENSURE PAYMENT METHODS EXIST (create if not)
    -- =====================================================
    SELECT COUNT(*) INTO v_payment_count FROM "payment_methods" WHERE "store_id" = v_store_id;

    IF v_payment_count = 0 THEN
        RAISE NOTICE 'Creating payment methods...';

        INSERT INTO "payment_methods" ("store_id", "type", "name", "account_identifier", "account_holder", "instructions", "is_active", "position")
        VALUES
            (v_store_id, 'BANK', 'BCA', '1234567890', 'Store Owner', 'Transfer ke BCA. Konfirmasi setelah transfer.', true, 1),
            (v_store_id, 'BANK', 'Mandiri', '0987654321', 'Store Owner', 'Transfer ke Mandiri. Konfirmasi setelah transfer.', true, 2),
            (v_store_id, 'EWALLET', 'GoPay', '081234567890', 'Store Owner', 'Transfer ke GoPay. Konfirmasi setelah transfer.', true, 3),
            (v_store_id, 'QRIS', 'QRIS', 'store-id', 'Store Owner', 'Scan QRIS untuk pembayaran mudah.', true, 4)
        ON CONFLICT DO NOTHING;

        RAISE NOTICE 'Payment methods created!';
    ELSE
        RAISE NOTICE 'Using existing payment methods (% found).', v_payment_count;
    END IF;

    -- Get payment methods by type
    SELECT "id" INTO v_payment_bank FROM "payment_methods" WHERE "store_id" = v_store_id AND "type" = 'BANK' LIMIT 1;
    SELECT "id" INTO v_payment_ewallet FROM "payment_methods" WHERE "store_id" = v_store_id AND "type" = 'EWALLET' LIMIT 1;
    SELECT "id" INTO v_payment_qris FROM "payment_methods" WHERE "store_id" = v_store_id AND "type" = 'QRIS' LIMIT 1;

    RAISE NOTICE 'Payment Methods: BANK=%, EWALLET=%, QRIS=%', v_payment_bank, v_payment_ewallet, v_payment_qris;

    -- =====================================================
    -- INSERT ORDERS WITH VARIOUS CONDITIONS
    -- =====================================================

    -- -----------------------------------------------------
    -- ORDER 1: PENDING - New order, minimal info (no customer_id)
    -- -----------------------------------------------------
    INSERT INTO "orders" (
        "store_id",
        "customer_id",
        "order_date",
        "status",
        "selling_price",
        "estimated_cost",
        "profit",
        "customer_name",
        "customer_phone",
        "bouquet_description",
        "special_request"
    ) VALUES (
        v_store_id,
        NULL,
        NOW() - INTERVAL '2 hours',
        'pending',
        350000,
        200000,
        150000,
        'Siti Aminah',
        '+628777777777',
        'Buket bunga mawar merah ukuran medium',
        'Harap dikirim hari ini jika possible'
    );

    -- -----------------------------------------------------
    -- ORDER 2: PENDING - With customer, event date
    -- -----------------------------------------------------
    INSERT INTO "orders" (
        "store_id",
        "customer_id",
        "order_date",
        "status",
        "selling_price",
        "estimated_cost",
        "profit",
        "event_at",
        "customer_name",
        "customer_phone",
        "delivery_address",
        "delivery_latitude",
        "delivery_longitude",
        "bouquet_description",
        "special_request",
        "payment_method_id",
        "promo_code",
        "promo_discount"
    ) VALUES (
        v_store_id,
        v_random_customer_1,
        NOW() - INTERVAL '5 hours',
        'pending',
        750000,
        450000,
        300000,
        NOW() + INTERVAL '3 days',
        'Sarah Putri',
        '+628111111111',
        'Jl. Melati No. 45, Jakarta Selatan',
        -6.2088,
        106.8456,
        'Buket bunga matahari besar dengan baby breath',
        'Mohon tuliskan kartu ucapan: Happy Birthday Mom!',
        COALESCE(v_payment_qris, '00000000-0000-0000-0000-000000000000'::uuid),
        'BUNGA10',
        75000
    );

    -- -----------------------------------------------------
    -- ORDER 3: CONFIRMED - Full details with greeting card
    -- -----------------------------------------------------
    INSERT INTO "orders" (
        "store_id",
        "customer_id",
        "order_date",
        "status",
        "selling_price",
        "estimated_cost",
        "profit",
        "event_at",
        "customer_name",
        "customer_phone",
        "delivery_address",
        "delivery_latitude",
        "delivery_longitude",
        "bouquet_description",
        "special_request",
        "greeting_card_enabled",
        "greeting_card_message",
        "payment_method_id"
    ) VALUES (
        v_store_id,
        v_random_customer_2,
        NOW() - INTERVAL '1 day',
        'confirmed',
        1500000,
        900000,
        600000,
        NOW() + INTERVAL '1 day',
        'Budi Santoso',
        '+628222222222',
        'Grand Indonesia Mall, Lt. 3, Jakarta Pusat',
        -6.1950,
        106.8200,
        'Graduation bouquet - Mix flowers with sunflowers, roses, and lisianthus. Premium wrapping.',
        'Corporate order untuk employee graduation. Harap rapi dan premium.',
        true,
        'Selamat graduated! Semoga sukses selalu!',
        COALESCE(v_payment_bank, '00000000-0000-0000-0000-000000000000'::uuid)
    );

    -- -----------------------------------------------------
    -- ORDER 4: IN PROGRESS - With special request
    -- -----------------------------------------------------
    INSERT INTO "orders" (
        "store_id",
        "customer_id",
        "order_date",
        "status",
        "selling_price",
        "estimated_cost",
        "profit",
        "event_at",
        "customer_name",
        "customer_phone",
        "delivery_address",
        "bouquet_description",
        "special_request",
        "payment_method_id"
    ) VALUES (
        v_store_id,
        v_random_customer_3,
        NOW() - INTERVAL '3 hours',
        'in_progress',
        550000,
        300000,
        250000,
        NOW() + INTERVAL '5 hours',
        'Dewi Lestari',
        '+628333333333',
        'Kantor PT Maju Jaya, Gedung A, Lantai 5',
        'Buket bunga tulip pink dan putih, aesthetic style',
        'Warna pastel please, wrapping warna dusty pink',
        COALESCE(v_payment_ewallet, '00000000-0000-0000-0000-000000000000'::uuid)
    );

    -- -----------------------------------------------------
    -- ORDER 5: IN PROGRESS - Another active order
    -- -----------------------------------------------------
    INSERT INTO "orders" (
        "store_id",
        "customer_id",
        "order_date",
        "status",
        "selling_price",
        "estimated_cost",
        "profit",
        "customer_name",
        "customer_phone",
        "bouquet_description",
        "special_request"
    ) VALUES (
        v_store_id,
        v_random_customer_1,
        NOW() - INTERVAL '6 hours',
        'in_progress',
        425000,
        250000,
        175000,
        'Rina Maharani',
        '+628444444444',
        'Get well soon bouquet - Bright sunflowers dengan daisy',
        'Please wrap with cheerful colors'
    );

    -- -----------------------------------------------------
    -- ORDER 6: COMPLETED - Wedding order with promo
    -- -----------------------------------------------------
    INSERT INTO "orders" (
        "store_id",
        "customer_id",
        "order_date",
        "status",
        "selling_price",
        "estimated_cost",
        "profit",
        "event_at",
        "customer_name",
        "customer_phone",
        "delivery_address",
        "delivery_latitude",
        "delivery_longitude",
        "bouquet_description",
        "special_request",
        "greeting_card_enabled",
        "greeting_card_message",
        "payment_method_id",
        "promo_code",
        "promo_discount"
    ) VALUES (
        v_store_id,
        v_random_customer_2,
        NOW() - INTERVAL '5 days',
        'completed',
        3500000,
        2100000,
        1400000,
        NOW() - INTERVAL '2 days',
        'Rina Maharani',
        '+628444444444',
        'Hotel Mulia Senayan, Ballroom A, Jakarta',
        -6.2250,
        106.7970,
        'Wedding bouquet package: 5 hand bouquets bridesmaid, 1 premium bride bouquet, 10 boutonnieres',
        'Wedding delivery. Mohon datang 1 jam sebelum acara.',
        true,
        'Congratulations on your wedding!',
        COALESCE(v_payment_bank, '00000000-0000-0000-0000-000000000000'::uuid),
        'WEDDING15',
        525000
    );

    -- -----------------------------------------------------
    -- ORDER 7: COMPLETED - Simple completed order
    -- -----------------------------------------------------
    INSERT INTO "orders" (
        "store_id",
        "customer_id",
        "order_date",
        "status",
        "selling_price",
        "estimated_cost",
        "profit",
        "customer_name",
        "customer_phone",
        "bouquet_description",
        "payment_method_id"
    ) VALUES (
        v_store_id,
        v_random_customer_3,
        NOW() - INTERVAL '10 days',
        'completed',
        275000,
        150000,
        125000,
        'Andi Pratama',
        '+628555555555',
        'Buket bunga mawar merah simple ukuran small',
        COALESCE(v_payment_qris, '00000000-0000-0000-0000-000000000000'::uuid)
    );

    -- -----------------------------------------------------
    -- ORDER 8: COMPLETED - Anniversary with greeting card
    -- -----------------------------------------------------
    INSERT INTO "orders" (
        "store_id",
        "customer_id",
        "order_date",
        "status",
        "selling_price",
        "estimated_cost",
        "profit",
        "event_at",
        "customer_name",
        "customer_phone",
        "delivery_address",
        "delivery_latitude",
        "delivery_longitude",
        "bouquet_description",
        "special_request",
        "greeting_card_enabled",
        "greeting_card_message",
        "payment_method_id"
    ) VALUES (
        v_store_id,
        v_random_customer_1,
        NOW() - INTERVAL '7 days',
        'completed',
        850000,
        500000,
        350000,
        NOW() - INTERVAL '5 days',
        'Sarah Putri',
        '+628111111111',
        'Restoran Garuda, Jl. Sudirman No. 78, Jakarta',
        -6.2010,
        106.8220,
        'Anniversary bouquet - Red roses dengan chocolate dan bear',
        'Surprise delivery untuk anniversary. Tolong sebelum jam 7 malam.',
        true,
        'Happy Anniversary my love!',
        COALESCE(v_payment_bank, '00000000-0000-0000-0000-000000000000'::uuid)
    );

    -- -----------------------------------------------------
    -- ORDER 9: CANCELLED - Cancelled by customer
    -- -----------------------------------------------------
    INSERT INTO "orders" (
        "store_id",
        "customer_id",
        "order_date",
        "status",
        "selling_price",
        "estimated_cost",
        "profit",
        "event_at",
        "customer_name",
        "customer_phone",
        "bouquet_description",
        "special_request"
    ) VALUES (
        v_store_id,
        v_random_customer_2,
        NOW() - INTERVAL '3 days',
        'cancelled',
        450000,
        250000,
        200000,
        NOW() + INTERVAL '2 days',
        'Maya Sari',
        '+628666666666',
        'Buket bunga lily putih dengan hydrangea',
        'Mohon maaf, pesanan dibatalkan karena ada perubahan rencana'
    );

    -- -----------------------------------------------------
    -- ORDER 10: PENDING - Large corporate order
    -- -----------------------------------------------------
    INSERT INTO "orders" (
        "store_id",
        "customer_id",
        "order_date",
        "status",
        "selling_price",
        "estimated_cost",
        "profit",
        "event_at",
        "customer_name",
        "customer_phone",
        "delivery_address",
        "bouquet_description",
        "special_request",
        "payment_method_id"
    ) VALUES (
        v_store_id,
        v_random_customer_3,
        NOW() - INTERVAL '30 minutes',
        'pending',
        5000000,
        3000000,
        2000000,
        NOW() + INTERVAL '7 days',
        'Budi Santoso',
        '+628222222222',
        'Kantor Bank Central Asia, Tbk - Menara BCA, Jakarta',
        'Corporate: 20 buket table flowers meeting room, 5 buket VIP executive',
        'Invoice payment via transfer. Delivery tanggal 20 Februari 2026.',
        COALESCE(v_payment_bank, '00000000-0000-0000-0000-000000000000'::uuid)
    );

    -- -----------------------------------------------------
    -- ORDER 11: PENDING - Valentine order (no customer_id)
    -- -----------------------------------------------------
    INSERT INTO "orders" (
        "store_id",
        "customer_id",
        "order_date",
        "status",
        "selling_price",
        "estimated_cost",
        "profit",
        "event_at",
        "customer_name",
        "customer_phone",
        "bouquet_description",
        "special_request",
        "greeting_card_enabled",
        "greeting_card_message"
    ) VALUES (
        v_store_id,
        NULL,
        NOW() - INTERVAL '1 hour',
        'pending',
        1200000,
        700000,
        500000,
        '2026-02-14 10:00:00+00',
        'Dimas Anggara',
        '+628999999999',
        'Valentine special: 99 red roses heart-shaped dengan lights',
        'Valentine delivery. This is a surprise, please call recipient first.',
        true,
        'Will you be my Valentine? ❤️'
    );

    -- -----------------------------------------------------
    -- ORDER 12: COMPLETED - Prom order
    -- -----------------------------------------------------
    INSERT INTO "orders" (
        "store_id",
        "customer_id",
        "order_date",
        "status",
        "selling_price",
        "estimated_cost",
        "profit",
        "event_at",
        "customer_name",
        "customer_phone",
        "delivery_address",
        "bouquet_description",
        "special_request",
        "payment_method_id"
    ) VALUES (
        v_store_id,
        v_random_customer_1,
        NOW() - INTERVAL '15 days',
        'completed',
        950000,
        550000,
        400000,
        NOW() - INTERVAL '12 days',
        'Andi Pratama',
        '+628555555555',
        'Hotel Raffles Jakarta, Ballroom',
        'Prom night: 3 wrist corsages, 3 boutonnieres, rose petals decoration',
        'High school prom. Pastel pink theme.',
        COALESCE(v_payment_qris, '00000000-0000-0000-0000-000000000000'::uuid)
    );

    RAISE NOTICE '===================================================';
    RAISE NOTICE 'Seed data inserted successfully!';
    RAISE NOTICE '===================================================';
    RAISE NOTICE 'SUMMARY:';
    RAISE NOTICE '  - Customers: 6';
    RAISE NOTICE '  - Payment Methods: 4 (BCA, Mandiri, GoPay, QRIS)';
    RAISE NOTICE '  - Orders: 12';
    RAISE NOTICE '    * PENDING: 4';
    RAISE NOTICE '    * CONFIRMED: 1';
    RAISE NOTICE '    * IN PROGRESS: 2';
    RAISE NOTICE '    * COMPLETED: 4';
    RAISE NOTICE '    * CANCELLED: 1';
    RAISE NOTICE '===================================================';

END $$;

-- =====================================================
-- HELPER QUERY: Verify orders
-- =====================================================
-- SELECT status, COUNT(*) as count, SUM(selling_price) as total_revenue
-- FROM orders
-- WHERE store_id = 'e59e1ad6-5bee-41e5-a08c-57da9f1995d9'
-- GROUP BY status
-- ORDER BY status;

-- =====================================================
-- HELPER QUERY: Get order details
-- =====================================================
-- SELECT id, status, customer_name, selling_price, event_at
-- FROM orders
-- WHERE store_id = 'e59e1ad6-5bee-41e5-a08c-57da9f1995d9'
-- ORDER BY created_at DESC;
