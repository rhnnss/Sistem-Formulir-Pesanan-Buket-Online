import { Metadata } from "next";

import { generateOrderFormMetadata } from "@/lib/seo/metadata";

interface OrderFormLayoutProps {
  children: React.ReactNode;
  params: Promise<{ toko: string; publicToken: string }>;
}

export async function generateMetadata({
  params,
}: OrderFormLayoutProps): Promise<Metadata> {
  const { toko } = await params;

  return generateOrderFormMetadata(toko);
}

export default function OrderFormLayout({ children }: OrderFormLayoutProps) {
  return children;
}
