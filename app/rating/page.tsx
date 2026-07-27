import { Metadata } from "next";
import { Suspense } from "react";

import RatingClient from "@/components/rating/RatingClient";

export const metadata: Metadata = {
  title: "Berikan Rating",
  description: "Berikan rating untuk pesanan buket Anda",
  robots: {
    index: false,
    follow: false,
  },
};

interface RatingPageProps {
  searchParams: Promise<{
    orderId?: string;
    customerName?: string;
    customerPhone?: string;
    storeName?: string;
  }>;
}

export default async function RatingPage({ searchParams }: RatingPageProps) {
  const params = await searchParams;

  const orderId = params.orderId || "unknown";
  const customerName = params.customerName || "Pelanggan";
  const customerPhone = params.customerPhone || "";
  const storeName = params.storeName || "Toko Buket";

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          Loading...
        </div>
      }
    >
      <RatingClient
        orderId={orderId}
        customerName={customerName}
        customerPhone={customerPhone}
        storeName={storeName}
      />
    </Suspense>
  );
}
