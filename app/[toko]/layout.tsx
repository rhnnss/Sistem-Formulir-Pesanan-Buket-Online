import { Metadata } from "next";

import {
  generateStoreMetadata,
  generateStoreStructuredData,
} from "@/lib/seo/metadata";
import { getPublicStoreMetadata } from "@/lib/supabase/server";
import { getStoreDisplayName } from "@/lib/utils/store-display";

interface StoreLayoutProps {
  children: React.ReactNode;
  params: Promise<{ toko: string }>;
}

export async function generateMetadata({
  params,
}: StoreLayoutProps): Promise<Metadata> {
  const { toko } = await params;
  const storeData = await getPublicStoreMetadata(toko);

  if (!storeData) {
    return generateStoreMetadata("Toko", null, toko);
  }

  return generateStoreMetadata(
    getStoreDisplayName(toko, storeData.name || "Toko"),
    storeData.description,
    toko,
    storeData.logo,
  );
}

export default async function Layout({ children, params }: StoreLayoutProps) {
  const { toko } = await params;
  const storeData = await getPublicStoreMetadata(toko);

  const structuredData = storeData
    ? generateStoreStructuredData({
        name: getStoreDisplayName(toko, storeData.name || "Toko"),
        description: storeData.description,
        logo: storeData.logo,
        phone: storeData.phone,
        address: storeData.address,
        googleMapsUrl: storeData.googleMapsUrl,
        slug: toko,
      })
    : null;

  return (
    <>
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      )}
      <div className="bg-default-50 flex min-h-screen flex-col">{children}</div>
    </>
  );
}
