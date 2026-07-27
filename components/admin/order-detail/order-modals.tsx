"use client";

import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from "@heroui/modal";
import { useMemo } from "react";

import { formatCurrency, parseNumber } from "@/lib/utils/order-form";

interface OrderModalsProps {
  isShippingOpen: boolean;
  isCancelOpen: boolean;
  shippingCostInput: string;
  targetStatus: string;
  isPending: boolean;
  onShippingClose: () => void;
  onCancelClose: () => void;
  onShippingCostChange: (value: string) => void;
  onConfirmShipping: () => void;
  onConfirmCancel: () => void;
}

export function OrderModals({
  isShippingOpen,
  isCancelOpen,
  shippingCostInput,
  targetStatus,
  isPending,
  onShippingClose,
  onCancelClose,
  onShippingCostChange,
  onConfirmShipping,
  onConfirmCancel,
}: OrderModalsProps) {
  const formattedShippingCost = useMemo(
    () => formatCurrency(parseNumber(shippingCostInput)),
    [shippingCostInput],
  );

  return (
    <>
      {/* Shipping Cost Modal */}
      <Modal
        isOpen={isShippingOpen}
        onClose={onShippingClose}
        placement="center"
      >
        <ModalContent>
          <ModalHeader className="flex flex-col gap-1">
            {targetStatus === "completed"
              ? "Selesaikan Pesanan"
              : "Konfirmasi Pengiriman"}
          </ModalHeader>
          <ModalBody>
            <p className="text-default-500 text-sm">
              Tentukan ongkos kirim untuk pesanan ini sebelum memproses ke
              pengiriman.
            </p>
            <Input
              label="Ongkos Kirim"
              placeholder="0"
              variant="bordered"
              value={formattedShippingCost.replace(/Rp\s?/g, "")}
              onValueChange={onShippingCostChange}
              startContent={
                <div className="pointer-events-none flex items-center">
                  <span className="text-default-400 text-small">Rp</span>
                </div>
              }
              type="number"
            />
          </ModalBody>
          <ModalFooter>
            <Button color="danger" variant="light" onPress={onShippingClose}>
              Batal
            </Button>
            <Button
              color="primary"
              onPress={onConfirmShipping}
              isLoading={isPending}
            >
              {targetStatus === "completed"
                ? "Konfirmasi & Selesai"
                : "Konfirmasi & Kirim"}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Cancel Confirmation Modal */}
      <Modal isOpen={isCancelOpen} onClose={onCancelClose} placement="center">
        <ModalContent>
          <ModalHeader className="flex flex-col gap-1">
            Konfirmasi Pembatalan
          </ModalHeader>
          <ModalBody>
            <p className="text-default-500 text-sm">
              Apakah Anda yakin ingin membatalkan pesanan ini? Tindakan ini akan
              mengubah status pesanan menjadi dibatalkan.
            </p>
          </ModalBody>
          <ModalFooter>
            <Button color="default" variant="light" onPress={onCancelClose}>
              Batal
            </Button>
            <Button
              color="danger"
              onPress={onConfirmCancel}
              isLoading={isPending}
            >
              Ya, Batalkan
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
