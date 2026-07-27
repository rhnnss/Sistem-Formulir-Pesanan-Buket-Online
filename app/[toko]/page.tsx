import { Suspense } from "react";
import { BsThreeDotsVertical } from "react-icons/bs";

import { CatalogSection } from "@/components/landing/catalog-section";
import { LandingPageLoading } from "@/components/landing/landing-page-loading";
import { MarketingPostersSection } from "@/components/landing/marketing-posters-section";
import { OperatingHours } from "@/components/landing/operating-hours";
import { StoreProfileSection } from "@/components/landing/store-profile-section";
import { generateStoreMetadata } from "@/lib/seo/metadata";
import { createClient } from "@/lib/supabase/server";
import { formatPhoneForWA } from "@/lib/utils/format-phone";
import { getStoreDisplayName } from "@/lib/utils/store-display";
import { Store, PublicStoreData } from "@/types/store";

const formatWhatsAppUrl = (phone: string, storeName: string) => {
  const cleanPhone = formatPhoneForWA(phone);
  return `https://wa.me/${cleanPhone}?text=Halo%20${encodeURIComponent(storeName)}`;
};

async function getStoreData(slug: string): Promise<PublicStoreData | null> {
  const supabase = await createClient();

  // Get store
  const { data: store, error: storeError } = await supabase
    .from("stores")
    .select("*")
    .eq("slug", slug)
    .single();

  if (storeError || !store) {
    return null;
  }

  // Get marketing posters (active only, ordered by position)
  const { data: posters } = await supabase
    .from("marketing_posters")
    .select("*")
    .eq("store_id", store.id)
    .eq("is_active", true)
    .order("position", { ascending: true });

  // Get active product catalogs
  const { data: catalogs } = await supabase
    .from("product_catalogs")
    .select("*")
    .eq("store_id", store.id)
    .eq("is_active", true)
    .order("position", { ascending: true });

  return {
    store: store as Store,
    marketingPosters: (posters || []) as PublicStoreData["marketingPosters"],
    catalogs: (catalogs || []) as PublicStoreData["catalogs"],
  };
}

export async function generateMetadata(props: {
  params: Promise<{ toko: string }>;
}) {
  const params = await props.params;
  const slug = params.toko;
  const supabase = await createClient();

  const { data: store } = await supabase
    .from("stores")
    .select("name, description, slug, logo_url")
    .eq("slug", slug)
    .single();

  if (!store) {
    return generateStoreMetadata("Toko Tidak Ditemukan", null, slug);
  }

  return generateStoreMetadata(
    getStoreDisplayName(store.slug, store.name),
    store.description,
    store.slug,
    store.logo_url,
  );
}

export default async function LandingPage(props: {
  params: Promise<{ toko: string }>;
}) {
  const params = await props.params;
  const toko = params.toko;
  const storeData = await getStoreData(toko);

  if (!storeData?.store) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="text-center">
          <p className="text-lg font-bold text-gray-900">
            Toko Tidak Ditemukan
          </p>
          <p className="mt-2 text-sm text-gray-600">
            Periksa kembali URL atau hubungi pemilik toko.
          </p>
        </div>
      </div>
    );
  }

  const { store, marketingPosters, catalogs } = storeData;

  // Apply display name override
  const displayStore = {
    ...store,
    name: getStoreDisplayName(store.slug, store.name),
  };

  return (
    <Suspense fallback={<LandingPageLoading />}>
      <div className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-6">
        <StoreProfileSection store={displayStore} />

        <OperatingHours store={displayStore} />

        <nav aria-label="Toko actions" className="flex flex-col gap-3">
          {store?.phone && (
            <a
              href={formatWhatsAppUrl(store?.phone, displayStore.name)}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-grey-100 shadow-strong flex w-full flex-row items-center justify-between rounded-full p-0 px-3 py-4.5 shadow-none transition-shadow hover:shadow-sm"
            >
              <p className="text-grey-800 flex-1 text-center text-sm font-semibold">
                Custom Order Bouquet 🌷
              </p>
              <BsThreeDotsVertical
                className="text-grey-800 text-lg"
                aria-hidden="true"
              />
            </a>
          )}

          {store?.google_maps_url && (
            <a
              href={store?.google_maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-grey-100 shadow-strong flex w-full flex-row items-center justify-between rounded-full p-0 px-3 py-4.5 shadow-none transition-shadow hover:shadow-sm"
            >
              <p className="text-grey-800 flex-1 text-center text-sm font-semibold">
                Google Maps 📍
              </p>
              <BsThreeDotsVertical
                className="text-grey-800 text-lg"
                aria-hidden="true"
              />
            </a>
          )}
        </nav>

        {marketingPosters.length > 0 && (
          <section aria-labelledby="marketing-posters-heading">
            <span id="marketing-posters-heading" className="sr-only">
              Marketing Posters
            </span>
            <MarketingPostersSection posters={marketingPosters} />
          </section>
        )}

        {catalogs.length > 0 && (
          <section aria-labelledby="catalogs-heading">
            <span id="catalogs-heading" className="sr-only">
              Katalog Produk
            </span>
            <CatalogSection catalogs={catalogs} />
          </section>
        )}

        <footer className="mt-8 pb-4 text-center">
          <p className="text-xs text-gray-400">
            © {new Date().getFullYear()} {displayStore.name} • v1.0.0
          </p>
        </footer>
      </div>
    </Suspense>
  );
}
