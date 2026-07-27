import { Metadata } from "next";

import { getPublicStoreMetadata } from "@/lib/supabase/server";

import EditOrderClient from "./EditOrderClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ toko: string; id: string }>;
}): Promise<Metadata> {
  const { toko, id } = await params;
  const store = await getPublicStoreMetadata(toko);

  return {
    title: `Edit Pesanan #${id} | ${store?.name || "Admin"} | ${process.env.NEXT_PUBLIC_APP_NAME}`,
  };
}

export default function Page() {
  return <EditOrderClient />;
}
