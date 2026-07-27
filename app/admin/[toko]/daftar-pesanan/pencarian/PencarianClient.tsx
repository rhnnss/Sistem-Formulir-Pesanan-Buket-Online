"use client";

import { Input } from "@heroui/input";
import { CircularProgress } from "@heroui/progress";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { IoSearchSharp } from "react-icons/io5";
import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";

import "yet-another-react-lightbox/styles.css";

import { AdminNavbar } from "@/components/admin/admin-navbar";
import { OrderCard } from "@/components/admin/order-card";
import { useOrdersSearch } from "@/lib/hooks/use-dashboard";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { useOrdersLightbox } from "@/lib/hooks/use-orders-lightbox";
import { useStoreIdBySlug } from "@/lib/hooks/use-stores";

const MIN_SEARCH_LENGTH = 3;
const DEBOUNCE_DELAY = 500;

export default function PencarianPesananPage() {
  const params = useParams();
  const toko = params.toko as string;
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryParam = searchParams.get("q") || "";

  const [inputValue, setInputValue] = useState(queryParam);
  const debouncedSearchQuery = useDebounce(inputValue, DEBOUNCE_DELAY);

  const { data: storeId } = useStoreIdBySlug(toko);

  const searchQuery =
    debouncedSearchQuery.length >= MIN_SEARCH_LENGTH
      ? debouncedSearchQuery
      : "";

  const { data: orders, isLoading } = useOrdersSearch(
    storeId ?? undefined,
    searchQuery,
  );

  const { slides, isOpen, index, setIndex, close, handleImageClick } =
    useOrdersLightbox(orders ?? []);

  useEffect(() => {
    setInputValue(queryParam);
  }, [queryParam]);

  useEffect(() => {
    if (debouncedSearchQuery.length >= MIN_SEARCH_LENGTH) {
      const newUrl = `/admin/${toko}/daftar-pesanan/pencarian?q=${encodeURIComponent(debouncedSearchQuery.trim())}`;
      if (
        window.location.search !==
        `?q=${encodeURIComponent(debouncedSearchQuery.trim())}`
      ) {
        router.replace(newUrl);
      }
    } else if (debouncedSearchQuery.length === 0 && queryParam) {
      router.replace(`/admin/${toko}/daftar-pesanan/pencarian`);
    }
  }, [debouncedSearchQuery, toko, router, queryParam]);

  const handleClear = useCallback(() => {
    setInputValue("");
    router.replace(`/admin/${toko}/daftar-pesanan/pencarian`);
  }, [router, toko]);

  const showLoading =
    isLoading && debouncedSearchQuery.length >= MIN_SEARCH_LENGTH;
  const showEmptyInput = debouncedSearchQuery.length === 0;
  const showTooShort =
    debouncedSearchQuery.length > 0 &&
    debouncedSearchQuery.length < MIN_SEARCH_LENGTH;
  const showResults = !showLoading && !showEmptyInput && !showTooShort;
  const hasResults = (orders?.length ?? 0) > 0;

  return (
    <div className="relative flex min-h-screen flex-col gap-4">
      <AdminNavbar title="Cari Pesanan" showBackButton />

      <div className="flex w-full flex-col gap-4 px-3 pb-6">
        {/* Search Input */}
        <div className="flex items-center gap-2">
          <Input
            placeholder="Cari nama, ID pesanan, deskripsi, atau no. HP..."
            value={inputValue}
            onValueChange={setInputValue}
            classNames={{
              input: "text-sm",
              inputWrapper:
                "bg-white border-gray-300 hover:border-gray-400 focus:border-gray-500",
            }}
            isDisabled={showLoading}
            isClearable
            size="lg"
            onClear={handleClear}
            startContent={<IoSearchSharp className="text-gray-400" size={16} />}
          />
        </div>

        {/* Search Info */}
        {showLoading && (
          <div className="text-grey-600 text-sm">
            Mencari &quot;{debouncedSearchQuery}&quot;...
          </div>
        )}

        {showTooShort && (
          <div className="text-grey-500 text-sm">
            Masukkan minimal {MIN_SEARCH_LENGTH} karakter untuk mencari
          </div>
        )}

        {showResults && (
          <div className="text-grey-600 text-sm">
            {hasResults ? (
              <span>
                Hasil pencarian &quot;{debouncedSearchQuery}&quot; (
                {orders?.length ?? 0}
                {orders?.length === 1 ? " hasil" : " hasil"})
              </span>
            ) : (
              <span>
                Tidak ditemukan pesanan dengan kata kunci &quot;
                {debouncedSearchQuery}&quot;
              </span>
            )}
          </div>
        )}

        {/* Orders List */}
        <div className="flex flex-col gap-3">
          {showLoading ? (
            <div className="flex min-h-100 items-center justify-center">
              <CircularProgress size="lg" color="primary" />
            </div>
          ) : hasResults ? (
            orders?.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                href={`/admin/${toko}/daftar-pesanan/${order.id}`}
                onImageClick={handleImageClick(order.id)}
              />
            ))
          ) : debouncedSearchQuery.length >= MIN_SEARCH_LENGTH ? (
            <div className="flex flex-col items-center justify-center py-12">
              <span className="text-grey-500">
                Tidak ditemukan pesanan dengan kata kunci &quot;
                {debouncedSearchQuery}&quot;
              </span>
            </div>
          ) : null}
        </div>
      </div>

      {slides.length > 0 && (
        <Lightbox
          carousel={{ finite: slides.length === 1, preload: 3 }}
          close={close}
          controller={{
            closeOnBackdropClick: true,
            closeOnPullDown: true,
            closeOnPullUp: true,
          }}
          index={index}
          on={{ view: ({ index: i }) => setIndex(i) }}
          open={isOpen}
          plugins={[Zoom]}
          slides={slides}
          zoom={{
            doubleClickMaxStops: 2,
            maxZoomPixelRatio: 3,
            scrollToZoom: true,
            zoomInMultiplier: 2,
          }}
        />
      )}
    </div>
  );
}
