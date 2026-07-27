import { Metadata } from "next";

import { generateAdminSettingsMetadata } from "@/lib/seo/metadata";
import { getPublicStoreMetadata } from "@/lib/supabase/server";

import PengaturanClient from "./PengaturanClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ toko: string }>;
}): Promise<Metadata> {
  const { toko } = await params;
  const store = await getPublicStoreMetadata(toko);

  return generateAdminSettingsMetadata(store?.name || "");
}

export default function Page() {
  return <PengaturanClient />;
}
