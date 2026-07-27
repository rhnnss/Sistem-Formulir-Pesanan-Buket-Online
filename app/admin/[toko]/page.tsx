import { Metadata } from "next";

import { generateAdminDashboardMetadata } from "@/lib/seo/metadata";
import { getPublicStoreMetadata } from "@/lib/supabase/server";

import AdminDashboardClient from "./AdminDashboardClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ toko: string }>;
}): Promise<Metadata> {
  const { toko } = await params;
  const store = await getPublicStoreMetadata(toko);

  return generateAdminDashboardMetadata(store?.name || "");
}

export default function Page() {
  return <AdminDashboardClient />;
}
