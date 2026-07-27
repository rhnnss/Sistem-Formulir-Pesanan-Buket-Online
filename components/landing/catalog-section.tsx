"use client";

import { useDisclosure } from "@heroui/modal";
import { motion } from "framer-motion";
import { useState } from "react";
import { BsThreeDotsVertical } from "react-icons/bs";

import type { ProductCatalog } from "@/types/product-catalog";

import { CatalogModal } from "./catalog-modal";

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

interface Props {
  catalogs: ProductCatalog[];
}

export function CatalogSection({ catalogs }: Props) {
  const modal = useDisclosure();
  const [selectedCatalogId, setSelectedCatalogId] = useState<string | null>(
    null,
  );

  if (catalogs.length === 0) {
    return null;
  }

  const handleCatalogClick = (catalogId: string) => {
    setSelectedCatalogId(catalogId);
    modal.onOpen();
  };

  return (
    <>
      <div className="flex flex-col gap-4">
        {catalogs?.map((catalog, index) => (
          <motion.div
            key={catalog.id}
            variants={itemVariants}
            style={{ transitionDelay: `${index * 0.05}s` }}
            onClick={() => handleCatalogClick(catalog.id)}
            className="bg-grey-100 shadow-strong flex w-full flex-row items-center justify-between rounded-full p-0 px-3 py-4.5 shadow-none transition-shadow hover:shadow-sm"
          >
            <p className="text-grey-800 flex-1 text-center text-sm font-semibold">
              {catalog.name}
            </p>
            <BsThreeDotsVertical className="text-grey-800 text-lg" />
          </motion.div>
        ))}
      </div>

      <CatalogModal
        isOpen={modal.isOpen}
        onClose={modal.onClose}
        catalogs={catalogs}
        selectedCatalogId={selectedCatalogId}
      />
    </>
  );
}
