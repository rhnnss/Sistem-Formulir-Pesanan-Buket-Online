import { Metadata } from "next";

import { generateMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = generateMetadata({
  title: "Solusi Manajemen Pesanan Buket Online",
  description:
    "Platform order buket online dengan form generator khusus seller. Kelola pesanan, katalog produk, dan metode pembayaran dengan mudah dan efisien.",
  url: "/",
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
