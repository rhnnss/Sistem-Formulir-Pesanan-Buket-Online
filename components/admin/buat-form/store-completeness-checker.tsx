"use client";

import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import Link from "next/link";
import {
  RiAlertFill,
  RiArrowRightSLine,
  RiBankCardFill,
  RiStore2Fill,
} from "react-icons/ri";

import { useActivePaymentMethods } from "@/lib/hooks/use-payment-methods";
import { useStoreBySlug } from "@/lib/hooks/use-stores";

interface StoreCompletenessCheckerProps {
  toko: string;
}

export function StoreCompletenessChecker({
  toko,
}: Readonly<StoreCompletenessCheckerProps>) {
  const {
    data: store,
    isLoading: isLoadingStore,
    isFetching: isFetchingStore,
  } = useStoreBySlug(toko);
  const {
    data: paymentMethods,
    isLoading: isLoadingPayments,
    isFetching: isFetchingPayments,
  } = useActivePaymentMethods(store?.id || null);

  if (
    isLoadingStore ||
    isLoadingPayments ||
    isFetchingStore ||
    isFetchingPayments
  ) {
    return null;
  }

  if (!store) {
    return null;
  }

  const isProfileComplete = !!(
    store.name &&
    store.owner_name &&
    store.phone &&
    store.address
  );

  const hasPaymentMethod = (paymentMethods?.length ?? 0) > 0;

  const isComplete = isProfileComplete && hasPaymentMethod;

  if (isComplete) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <Card className="w-full max-w-md border-none shadow-2xl">
        <CardBody className="flex flex-col gap-6 p-6">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="bg-warning-100/50 flex h-16 w-16 items-center justify-center rounded-full">
              <span className="text-warning-500 text-4xl">
                <RiAlertFill />
              </span>
            </div>
            <div className="flex flex-col gap-1 text-center">
              <h3 className="text-xl font-bold text-gray-900">
                Lengkapi Data Toko
              </h3>
              <p className="text-sm text-gray-500">
                Anda harus melengkapi profil toko dan metode pembayaran sebelum
                dapat membuat formulir pesanan.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {!isProfileComplete && (
              <Link href={`/admin/${toko}/pengaturan/profil-toko`}>
                <div className="flex items-center justify-between rounded-2xl border border-gray-100 bg-gray-50 p-4 transition-colors hover:bg-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="bg-primary-100 text-primary flex h-10 w-10 items-center justify-center rounded-xl">
                      <span className="text-xl">
                        <RiStore2Fill />
                      </span>
                    </div>
                    <div className="flex flex-col text-left">
                      <span className="text-sm font-semibold text-gray-900">
                        Lengkapi Profil Toko
                      </span>
                      <span className="text-xs text-gray-500">
                        Nama, No. Telepon, dan Alamat
                      </span>
                    </div>
                  </div>
                  <span className="text-gray-400">
                    <RiArrowRightSLine />
                  </span>
                </div>
              </Link>
            )}

            {!hasPaymentMethod && (
              <Link href={`/admin/${toko}/pengaturan/metode-pembayaran`}>
                <div className="flex items-center justify-between rounded-2xl border border-gray-100 bg-gray-50 p-4 transition-colors hover:bg-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="bg-secondary-100 text-secondary flex h-10 w-10 items-center justify-center rounded-xl">
                      <span className="text-xl">
                        <RiBankCardFill />
                      </span>
                    </div>
                    <div className="flex flex-col text-left">
                      <span className="text-sm font-semibold text-gray-900">
                        Tambah Metode Pembayaran
                      </span>
                      <span className="text-xs text-gray-500">
                        Minimal 1 metode aktif
                      </span>
                    </div>
                  </div>
                  <span className="text-gray-400">
                    <RiArrowRightSLine />
                  </span>
                </div>
              </Link>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Button
              as={Link}
              fullWidth
              variant="flat"
              color="default"
              href={`/admin/${toko}`}
            >
              Kembali ke Dashboard
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
