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
import { useState } from "react";
import { RiDeleteBin2Line } from "react-icons/ri";

interface DeleteAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (storeName: string) => void;
  storeName: string;
  isLoading?: boolean;
}

export function DeleteAccountModal({
  isOpen,
  onClose,
  onConfirm,
  storeName,
  isLoading = false,
}: DeleteAccountModalProps) {
  const [inputValue, setInputValue] = useState("");
  const isConfirmDisabled = inputValue !== storeName || isLoading;

  const handleClose = () => {
    setInputValue("");
    onClose();
  };

  const handleConfirm = () => {
    if (inputValue === storeName) {
      onConfirm(inputValue);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} placement="center">
      <ModalContent>
        <ModalHeader className="flex items-center gap-2">
          <RiDeleteBin2Line className="text-danger text-xl" />
          Hapus Akun Selamanya
        </ModalHeader>
        <ModalBody>
          <div className="flex flex-col gap-3">
            <div className="bg-danger-50 rounded-lg p-3">
              <p className="text-danger text-sm font-semibold">
                ⚠️ Peringatan: Tindakan ini tidak dapat dibatalkan
              </p>
            </div>
            <p className="text-sm text-gray-700">
              Menghapus akun akan menghapus semua data toko, pesanan, pelanggan,
              dan informasi lainnya secara permanen.
            </p>
            <p className="text-sm text-gray-700">
              Untuk melanjutkan, ketik nama toko Anda:
            </p>
            <p className="font-semibold text-gray-900">"{storeName}"</p>
            <Input
              label="Konfirmasi Nama Toko"
              placeholder={`Ketik: ${storeName}`}
              variant="bordered"
              value={inputValue}
              onValueChange={setInputValue}
              isInvalid={inputValue !== "" && inputValue !== storeName}
              errorMessage={
                inputValue !== "" && inputValue !== storeName
                  ? "Nama toko tidak cocok"
                  : ""
              }
              isDisabled={isLoading}
            />
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="light" onPress={handleClose} isDisabled={isLoading}>
            Batal
          </Button>
          <Button
            color="danger"
            onPress={handleConfirm}
            isLoading={isLoading}
            isDisabled={isConfirmDisabled}
          >
            Hapus Akun
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
