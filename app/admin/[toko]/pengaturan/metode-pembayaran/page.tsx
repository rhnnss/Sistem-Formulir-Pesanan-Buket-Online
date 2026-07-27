import { Metadata } from "next";

import { generateAdminPaymentMethodsMetadata } from "@/lib/seo/metadata";
import { getPublicStoreMetadata } from "@/lib/supabase/server";

import PaymentMethodClient from "./PaymentMethodClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ toko: string }>;
}): Promise<Metadata> {
  const { toko } = await params;
  const store = await getPublicStoreMetadata(toko);

  return generateAdminPaymentMethodsMetadata(store?.name || "");
}

export default function Page() {
  return <PaymentMethodClient />;
}
