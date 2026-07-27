"use client";

import { Button } from "@heroui/button";
import { Modal, ModalBody, ModalContent, ModalHeader } from "@heroui/modal";
import { AnimatePresence, motion } from "framer-motion";
import { RxCross2 } from "react-icons/rx";

import { CatalogItemPreview } from "@/components/catalog/catalog-item-preview";
import { extractDriveId, getDriveEmbedUrl } from "@/lib/utils/drive-url";
import type { ProductCatalog } from "@/types/product-catalog";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  catalogs: ProductCatalog[];
  selectedCatalogId: string | null;
}

export function CatalogModal({
  isOpen,
  onClose,
  catalogs,
  selectedCatalogId,
}: Props) {
  const selectedCatalog = catalogs.find((c) => c.id === selectedCatalogId);

  if (!selectedCatalog) {
    return null;
  }

  const driveUrl = getDriveEmbedUrl(selectedCatalog.drive_id || "");
  const driveId = extractDriveId(driveUrl);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      backdrop="blur"
      classNames={{
        base: "max-h-[90vh]",
        wrapper: "z-50",
      }}
      hideCloseButton
    >
      <ModalContent className="flex flex-col">
        <ModalHeader className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
          <p className="text-lg font-bold">{selectedCatalog.name}</p>
          <Button isIconOnly size="sm" variant="light" onPress={onClose}>
            <RxCross2 className="text-2xl" />
          </Button>
        </ModalHeader>
        <ModalBody className="flex-1 overflow-hidden p-4">
          <AnimatePresence mode="wait">
            {driveId && (
              <motion.div
                key={selectedCatalog.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="relative h-[60vh] lg:h-auto"
              >
                <CatalogItemPreview
                  driveId={driveId}
                  name={selectedCatalog.name}
                  className="h-full"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
