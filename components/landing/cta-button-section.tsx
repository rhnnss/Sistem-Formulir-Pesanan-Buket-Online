"use client";

import { Button } from "@heroui/button";
import { motion } from "framer-motion";
import { IoLogoWhatsapp } from "react-icons/io5";

import { formatPhoneForWA } from "@/lib/utils/format-phone";
import type { Store } from "@/types/store";

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

interface Props {
  store: Store;
}

export function CtaButtonSection({ store }: Props) {
  const formatWhatsAppUrl = (phone: string) => {
    const cleanPhone = formatPhoneForWA(phone);
    return `https://wa.me/${cleanPhone}?text=Halo%20${encodeURIComponent(store.name)}`;
  };

  return (
    <motion.div variants={itemVariants} className="fixed right-4 bottom-4 z-20">
      <Button
        as="a"
        href={formatWhatsAppUrl(store.phone)}
        target="_blank"
        rel="noopener noreferrer"
        color="success"
        variant="solid"
        size="lg"
        fullWidth
        className="h-12 rounded-2xl font-semibold"
        startContent={<IoLogoWhatsapp className="text-xl text-white" />}
        isIconOnly
      ></Button>
    </motion.div>
  );
}
