import { Metadata } from "next";

import { generateAdminOrderDetailMetadata } from "@/lib/seo/metadata";
import { getPublicStoreMetadata } from "@/lib/supabase/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string; toko: string }>;
}): Promise<Metadata> {
  const { id, toko } = await params;
  const store = await getPublicStoreMetadata(toko);
  return generateAdminOrderDetailMetadata(id, store?.name || "");
}
