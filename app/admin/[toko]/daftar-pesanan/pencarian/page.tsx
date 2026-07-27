import { Metadata } from "next";

import { generateAdminSearchMetadata } from "@/lib/seo/metadata";
import { getPublicStoreMetadata } from "@/lib/supabase/server";

import PencarianClient from "./PencarianClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ toko: string }>;
}): Promise<Metadata> {
  const { toko } = await params;
  const store = await getPublicStoreMetadata(toko);

  return generateAdminSearchMetadata(store?.name || "");
}

export default function Page() {
  return <PencarianClient />;
}
