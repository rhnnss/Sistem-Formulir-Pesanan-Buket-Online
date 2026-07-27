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

import { useVerifyStorePin } from "@/lib/hooks/use-stores";
import { useAuthLockStore } from "@/lib/store/auth-lock-store";

interface PinModalProps {
  isOpen: boolean;
  onClose: () => void;
  storeId: string;
}

export function PinModal({ isOpen, onClose, storeId }: PinModalProps) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const { mutate: verifyPin, isPending } = useVerifyStorePin();
  const unlock = useAuthLockStore((state) => state.unlock);

  const handleVerify = () => {
    if (!pin) {
      setError("PIN tidak boleh kosong");
      return;
    }

    verifyPin(
      { storeId, pin },
      {
        onSuccess: () => {
          unlock();
          setPin("");
          setError("");
          onClose();
        },
        onError: (err: any) => {
          setError(err.message || "PIN salah");
          setPin("");
        },
      },
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} placement="center">
      <ModalContent>
        <ModalHeader className="flex flex-col gap-1">
          Masukkan PIN Akses
        </ModalHeader>
        <ModalBody>
          <p className="text-default-500 text-sm">
            Data keuangan bersifat rahasia. Masukkan PIN untuk akses.
          </p>
          <Input
            label="PIN Keamanan"
            placeholder="Masukkan 6 digit PIN"
            type="password"
            variant="bordered"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            errorMessage={error}
            isInvalid={!!error}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleVerify();
            }}
          />
        </ModalBody>
        <ModalFooter>
          <Button variant="light" onPress={onClose}>
            Batal
          </Button>
          <Button color="primary" onPress={handleVerify} isLoading={isPending}>
            Verifikasi
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
