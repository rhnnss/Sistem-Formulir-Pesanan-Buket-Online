import { Metadata } from "next";

import { generateAdminProfileMetadata } from "@/lib/seo/metadata";
import { getPublicStoreMetadata } from "@/lib/supabase/server";

import ProfileClient from "./ProfileClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ toko: string }>;
}): Promise<Metadata> {
  const { toko } = await params;
  const store = await getPublicStoreMetadata(toko);

  return generateAdminProfileMetadata(store?.name || "");
}

export default function Page() {
  return <ProfileClient />;
}
