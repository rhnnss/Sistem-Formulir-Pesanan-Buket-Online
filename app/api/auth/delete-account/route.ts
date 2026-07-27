import { NextRequest, NextResponse } from "next/server";

import { createAdminClient, createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { storeId } = await request.json();

    if (!storeId) {
      return NextResponse.json(
        { error: "Store ID is required" },
        { status: 400 },
      );
    }

    // Verify that the store belongs to the user
    const { data: store, error: storeError } = await supabase
      .from("stores")
      .select("id, owner_id")
      .eq("id", storeId)
      .single();

    if (storeError || !store) {
      return NextResponse.json({ error: "Store not found" }, { status: 404 });
    }

    if (store.owner_id !== user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Delete all related data in order (respecting foreign keys)
    // 1. Delete order media
    const { error: deleteOrderMediaError } = await supabase
      .from("order_media")
      .delete()
      .in(
        "order_id",
        (
          await supabase.from("orders").select("id").eq("store_id", storeId)
        ).data?.map((o) => o.id) || [],
      );

    if (deleteOrderMediaError) {
      console.error("Error deleting order media:", deleteOrderMediaError);
    }

    // 2. Delete order deliveries
    const { error: deleteOrderDeliveriesError } = await supabase
      .from("order_deliveries")
      .delete()
      .in(
        "order_id",
        (
          await supabase.from("orders").select("id").eq("store_id", storeId)
        ).data?.map((o) => o.id) || [],
      );

    if (deleteOrderDeliveriesError) {
      console.error(
        "Error deleting order deliveries:",
        deleteOrderDeliveriesError,
      );
    }

    // 3. Delete orders
    const { error: deleteOrdersError } = await supabase
      .from("orders")
      .delete()
      .eq("store_id", storeId);

    if (deleteOrdersError) {
      console.error("Error deleting orders:", deleteOrdersError);
    }

    // 4. Delete customers
    const { error: deleteCustomersError } = await supabase
      .from("customers")
      .delete()
      .eq("store_id", storeId);

    if (deleteCustomersError) {
      console.error("Error deleting customers:", deleteCustomersError);
    }

    // 5. Delete payment methods
    const { error: deletePaymentMethodsError } = await supabase
      .from("payment_methods")
      .delete()
      .eq("store_id", storeId);

    if (deletePaymentMethodsError) {
      console.error(
        "Error deleting payment methods:",
        deletePaymentMethodsError,
      );
    }

    // 6. Delete product catalogs
    const { error: deleteProductCatalogsError } = await supabase
      .from("product_catalogs")
      .delete()
      .eq("store_id", storeId);

    if (deleteProductCatalogsError) {
      console.error(
        "Error deleting product catalogs:",
        deleteProductCatalogsError,
      );
    }

    // 7. Delete marketing posters
    const { error: deletePostersError } = await supabase
      .from("marketing_posters")
      .delete()
      .eq("store_id", storeId);

    if (deletePostersError) {
      console.error("Error deleting marketing posters:", deletePostersError);
    }

    // 8. Delete store members
    const { error: deleteMembersError } = await supabase
      .from("store_members")
      .delete()
      .eq("store_id", storeId);

    if (deleteMembersError) {
      console.error("Error deleting store members:", deleteMembersError);
    }

    // 9. Delete the store itself
    const { error: deleteStoreError } = await supabase
      .from("stores")
      .delete()
      .eq("id", storeId);

    if (deleteStoreError) {
      return NextResponse.json(
        { error: "Failed to delete store: " + deleteStoreError.message },
        { status: 500 },
      );
    }

    // 10. Delete the user account (requires admin privileges)
    const adminClient = await createAdminClient();
    const { error: deleteUserError } = await adminClient.auth.admin.deleteUser(
      user.id,
    );

    if (deleteUserError) {
      return NextResponse.json(
        { error: "Failed to delete user account: " + deleteUserError.message },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { message: "Account deleted successfully" },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error deleting account:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
