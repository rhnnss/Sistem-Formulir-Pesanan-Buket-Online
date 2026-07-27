"use client";

import { Button } from "@heroui/button";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from "@heroui/modal";
import { RiLogoutBoxRLine } from "react-icons/ri";

interface LogoutConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
}

export function LogoutConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
}: LogoutConfirmationModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} placement="center">
      <ModalContent>
        <ModalHeader className="flex items-center gap-2">
          <RiLogoutBoxRLine className="text-warning text-xl" />
          Keluar Akun
        </ModalHeader>
        <ModalBody>
          <p className="text-sm text-gray-700">
            Apakah Anda yakin ingin keluar dari akun ini? Anda akan diarahkan ke
            halaman login.
          </p>
        </ModalBody>
        <ModalFooter>
          <Button variant="light" onPress={onClose} isDisabled={isLoading}>
            Batal
          </Button>
          <Button
            color="warning"
            onPress={onConfirm}
            isLoading={isLoading}
            isDisabled={isLoading}
          >
            Ya, Keluar
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
