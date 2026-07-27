import { Metadata } from "next";

import { getPublicStoreMetadata } from "@/lib/supabase/server";

import SuccessClient from "./SuccessClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ toko: string }>;
}): Promise<Metadata> {
  const { toko } = await params;
  const store = await getPublicStoreMetadata(toko);

  return {
    title: `Pesanan Berhasil Dibuat | ${store?.name || "Admin"} | ${process.env.NEXT_PUBLIC_APP_NAME}`,
  };
}

export default function Page() {
  return <SuccessClient />;
}
