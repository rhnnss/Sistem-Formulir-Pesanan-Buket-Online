import { Metadata } from "next";

import { generateAdminCatalogMetadata } from "@/lib/seo/metadata";
import { getPublicStoreMetadata } from "@/lib/supabase/server";

import CatalogClient from "./CatalogClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ toko: string }>;
}): Promise<Metadata> {
  const { toko } = await params;
  const store = await getPublicStoreMetadata(toko);

  return generateAdminCatalogMetadata(store?.name || "");
}

export default function Page() {
  return <CatalogClient />;
}
