import { Metadata } from "next";

import { generateAdminSettingsMetadata } from "@/lib/seo/metadata"; // Re-using settings metadata or create specific one
import { getPublicStoreMetadata } from "@/lib/supabase/server";

import TemplateClient from "./TemplateClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ toko: string }>;
}): Promise<Metadata> {
  const { toko } = await params;
  const store = await getPublicStoreMetadata(toko);

  // We add a suffix for Template specifically
  const baseMetadata = await generateAdminSettingsMetadata(store?.name || "");
  return {
    ...baseMetadata,
    title: `Template Pesan | ${store?.name || "Admin"} | ${process.env.NEXT_PUBLIC_APP_NAME}`,
  };
}

export default function Page() {
  return <TemplateClient />;
}
