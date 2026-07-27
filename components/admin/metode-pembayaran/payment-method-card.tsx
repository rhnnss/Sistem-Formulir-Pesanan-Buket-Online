"use client";

import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@heroui/modal";
import { clsx } from "clsx";
import { useState } from "react";
import { AiFillCreditCard, AiFillDelete } from "react-icons/ai";
import { BiSolidWallet } from "react-icons/bi";
import { MdOutlineQrCodeScanner } from "react-icons/md";

import { Chip } from "@/components/chip";

interface PaymentMethodCardProps {
  id: string;
  name: string;
  type: string;
  accountNumber: string;
  accountName: string;
  isActive: boolean;
  onDelete?: (id: string) => void;
  onEdit?: () => void;
}

export const PaymentMethodCard = ({
  id,
  name,
  type,
  accountNumber,
  accountName,
  isActive,
  onDelete,
  onEdit,
}: PaymentMethodCardProps) => {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteClick = () => {
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      onDelete?.(id);
      setIsDeleteModalOpen(false);
    } catch (error) {
      // Error deleting
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <Card className="rounded-3xl border border-gray-100 px-3 py-4.5">
        <div
          className="flex cursor-pointer flex-col gap-4 shadow-none transition-colors hover:opacity-80"
          onClick={onEdit}
        >
          <CardHeader className="flex justify-between gap-3 p-0!">
            <div
              className={clsx(
                "flex aspect-square items-center justify-center rounded-xl p-2.5",
                type === "QRIS"
                  ? "bg-gray-100 text-gray-700"
                  : type === "E-Wallet"
                    ? "bg-[#FFF6DB] text-[#F2C94C]"
                    : "bg-info-100 text-info-600",
              )}
            >
              {type === "QRIS" ? (
                <MdOutlineQrCodeScanner className="text-2xl" />
              ) : type === "E-Wallet" ? (
                <BiSolidWallet className="text-2xl" />
              ) : (
                <AiFillCreditCard className="text-2xl" />
              )}
            </div>
            <div className="flex w-full flex-col items-start gap-0.5">
              <div className="flex gap-2">
                <h3 className="text-base font-bold">{name}</h3>
                {isActive && (
                  <Chip color={"success"} size="sm">
                    Aktif
                  </Chip>
                )}
              </div>
              <p className="text-sm text-gray-700">{type}</p>
            </div>
            {/* Tombol delete yang besar dan jelas */}
            <button
              className="bg-danger-100 text-danger-600 flex aspect-square items-center justify-center rounded-full p-3 transition-transform active:scale-95"
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteClick();
              }}
              aria-label={`Hapus metode pembayaran ${name}`}
            >
              <AiFillDelete className="text-lg" />
            </button>
          </CardHeader>
          <CardBody className="grid grid-cols-2 gap-4 p-0!">
            {type !== "QRIS" && (
              <>
                <p className="text-sm text-gray-400">Nomor Rekening</p>
                <p className="text-right text-sm font-bold text-gray-700">
                  {accountNumber}
                </p>
              </>
            )}

            <p className="text-sm text-gray-400">Atas Nama</p>
            <p className="text-right text-sm font-bold text-gray-700">
              {accountName}
            </p>
          </CardBody>
        </div>
      </Card>

      {/* Modal konfirmasi dengan teks yang jelas dan mudah dipahami */}
      <Modal
        isOpen={isDeleteModalOpen}
        onOpenChange={setIsDeleteModalOpen}
        size="sm"
        classNames={{
          base: "rounded-3xl",
        }}
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1 text-center">
                <div className="bg-danger-100 text-danger-600 mx-auto mb-2 flex h-16 w-16 items-center justify-center rounded-full">
                  <AiFillDelete className="text-2xl" />
                </div>
                <h2 className="text-xl font-bold">Hapus Metode Pembayaran?</h2>
              </ModalHeader>
              <ModalBody className="pb-2 text-center">
                <p className="text-base text-gray-600">
                  Anda yakin ingin menghapus <strong>{name}</strong>?
                </p>
                <p className="text-sm text-gray-500">
                  Metode pembayaran ini tidak dapat dikembalikan setelah
                  dihapus.
                </p>
              </ModalBody>
              <ModalFooter className="flex flex-col gap-2 pt-2">
                {/* Tombol dengan ukuran besar dan jelas */}
                <Button
                  color="danger"
                  variant="flat"
                  onPress={handleConfirmDelete}
                  isLoading={isDeleting}
                  className="h-12 w-full rounded-full text-base font-semibold"
                >
                  Ya, Hapus
                </Button>
                <Button
                  variant="light"
                  onPress={onClose}
                  className="h-12 w-full rounded-full text-base font-semibold"
                  isDisabled={isDeleting}
                >
                  Batal
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
};
