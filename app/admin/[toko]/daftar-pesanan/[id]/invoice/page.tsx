import { Metadata } from "next";

import { getPublicStoreMetadata } from "@/lib/supabase/server";

import InvoiceClient from "./InvoiceClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ toko: string; id: string }>;
}): Promise<Metadata> {
  const { toko, id } = await params;
  const store = await getPublicStoreMetadata(toko);

  return {
    title: `Invoice #${id} | ${store?.name || "Admin"} | ${process.env.NEXT_PUBLIC_APP_NAME}`,
    robots: { index: false, follow: false }, // Security: no index for invoices
  };
}

export default function Page() {
  return <InvoiceClient />;
}
