import { Metadata } from "next";

import { generateAdminMetadata } from "@/lib/seo/metadata";
import { getPublicStoreMetadata } from "@/lib/supabase/server";

import AdminDashboardLayoutClient from "./AdminDashboardLayoutClient";

interface Props {
  children: React.ReactNode;
  params: Promise<{ toko: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { toko } = await params;
  const store = await getPublicStoreMetadata(toko);

  return generateAdminMetadata("", store?.name || "");
}

export default function Layout({ children }: Props) {
  return <AdminDashboardLayoutClient>{children}</AdminDashboardLayoutClient>;
}
