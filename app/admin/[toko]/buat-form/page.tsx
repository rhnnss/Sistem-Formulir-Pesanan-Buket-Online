import { Metadata } from "next";

import { getPublicStoreMetadata } from "@/lib/supabase/server";

import CreateOrderClient from "./CreateOrderClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ toko: string }>;
}): Promise<Metadata> {
  const { toko } = await params;
  const store = await getPublicStoreMetadata(toko);

  return {
    title: `Buat Pesanan Baru | ${store?.name || "Admin"} | ${process.env.NEXT_PUBLIC_APP_NAME}`,
  };
}

export default function Page() {
  return <CreateOrderClient />;
}
