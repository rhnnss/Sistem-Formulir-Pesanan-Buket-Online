import { Metadata } from "next";

import { generateAdminOrdersMetadata } from "@/lib/seo/metadata";
import { getPublicStoreMetadata } from "@/lib/supabase/server";

import DaftarPesananClient from "./DaftarPesananClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ toko: string }>;
}): Promise<Metadata> {
  const { toko } = await params;
  const store = await getPublicStoreMetadata(toko);

  return generateAdminOrdersMetadata(store?.name || "");
}

export default function Page() {
  return <DaftarPesananClient />;
}
