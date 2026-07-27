"use client";

import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Input } from "@heroui/input";
import { useParams } from "next/navigation";
import { useState } from "react";

import { AdminNavbar } from "@/components/admin/admin-navbar";
import {
  useStoreBySlug,
  useUpdateStorePin,
  useVerifyStorePin,
} from "@/lib/hooks/use-stores";

export default function PinSettingsPage() {
  const params = useParams();
  const toko = params.toko as string;
  const { data: store } = useStoreBySlug(toko);
  const { mutate: updatePin, isPending: isUpdating } = useUpdateStorePin();
  const { mutateAsync: verifyPin, isPending: isVerifying } =
    useVerifyStorePin();

  const [oldPin, setOldPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [error, setError] = useState("");

  const handleUpdatePin = async () => {
    setError("");

    // Validation
    if (store?.access_pin && !oldPin) {
      setError("PIN lama wajib diisi");
      return;
    }
    if (newPin.length < 4) {
      setError("PIN minimal 4 digit");
      return;
    }
    if (newPin !== confirmPin) {
      setError("Konfirmasi PIN tidak cocok");
      return;
    }

    if (!store?.id) return;

    try {
      // Step 1: Verify Old PIN if exists
      if (store.access_pin) {
        await verifyPin({ storeId: store.id, pin: oldPin });
      }

      // Step 2: Update to New PIN
      updatePin(
        { storeId: store.id, pin: newPin },
        {
          onSuccess: () => {
            setOldPin("");
            setNewPin("");
            setConfirmPin("");
            setError("");
          },
        },
      );
    } catch (err: any) {
      setError(err.message || "Gagal memverifikasi PIN lama");
    }
  };

  const isSaving = isUpdating || isVerifying;

  return (
    <div className="relative flex min-h-screen w-full flex-col gap-4">
      <AdminNavbar title="Pengaturan PIN" showBackButton={true} />

      <div className="flex w-full flex-col gap-4 px-3 pb-6">
        <Card>
          <CardHeader className="flex flex-col items-start gap-1 text-left">
            <h3 className="text-lg font-bold">Setel PIN Keamanan</h3>
            <p className="text-default-500 text-sm">
              PIN digunakan untuk melindungi data keuntungan dan pengeluaran
              toko Anda.
            </p>
          </CardHeader>
          <CardBody className="flex flex-col gap-4">
            {store?.access_pin && (
              <Input
                label="PIN Lama"
                placeholder="Masukkan PIN lama Anda"
                type="password"
                variant="bordered"
                value={oldPin}
                onChange={(e) => setOldPin(e.target.value)}
                maxLength={6}
                isInvalid={!!error && error.includes("lama")}
              />
            )}
            <Input
              label="PIN Baru"
              placeholder="Masukkan PIN baru"
              type="password"
              variant="bordered"
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
              maxLength={6}
            />
            <Input
              label="Konfirmasi PIN"
              placeholder="Masukkan kembali PIN baru"
              type="password"
              variant="bordered"
              value={confirmPin}
              onChange={(e) => setConfirmPin(e.target.value)}
              maxLength={6}
              errorMessage={error}
              isInvalid={!!error}
            />
            <Button
              color="primary"
              className="mt-2"
              onPress={handleUpdatePin}
              isLoading={isSaving}
              isDisabled={
                (store?.access_pin ? !oldPin : false) || !newPin || !confirmPin
              }
            >
              Simpan PIN
            </Button>
          </CardBody>
        </Card>

        {store?.access_pin && (
          <div className="bg-default-100 rounded-lg p-4">
            <p className="text-default-600 text-sm">
              <strong>Tips:</strong> Gunakan PIN yang mudah Anda ingat tapi
              sulit ditebak orang lain.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
