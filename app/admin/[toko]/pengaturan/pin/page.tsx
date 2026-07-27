import { Metadata } from "next";

import { generateAdminSettingsMetadata } from "@/lib/seo/metadata";
import { getPublicStoreMetadata } from "@/lib/supabase/server";

import PinClient from "./PinClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ toko: string }>;
}): Promise<Metadata> {
  const { toko } = await params;
  const store = await getPublicStoreMetadata(toko);

  // We add a suffix for PIN specifically
  const baseMetadata = await generateAdminSettingsMetadata(store?.name || "");
  return {
    ...baseMetadata,
    title: `Pengaturan PIN | ${store?.name || "Admin"} | ${process.env.NEXT_PUBLIC_APP_NAME}`,
  };
}

export default function Page() {
  return <PinClient />;
}
