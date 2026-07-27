"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { IoLogoWhatsapp } from "react-icons/io5";
import { RiInstagramLine, RiTiktokFill } from "react-icons/ri";

import { formatPhoneForWA } from "@/lib/utils/format-phone";
import { getStoreAssetUrl } from "@/lib/utils/storage-url";
import type { Store } from "@/types/store";

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

interface Props {
  store: Store;
}

export function StoreProfileSection({ store }: Props) {
  const formatWhatsAppUrl = (phone: string) => {
    const cleanPhone = formatPhoneForWA(phone);
    return `https://wa.me/${cleanPhone}`;
  };

  const logoUrl = getStoreAssetUrl(store?.logo_url);

  return (
    <motion.div
      variants={itemVariants}
      className="flex flex-col items-center gap-4"
    >
      {/* Logo */}
      {logoUrl && (
        <div className="relative h-24 w-24 overflow-hidden rounded-full border-2 border-gray-100 shadow-sm">
          <Image
            src={logoUrl}
            alt={store?.name}
            fill
            className="object-cover"
            priority
            sizes="96px"
          />
        </div>
      )}

      {/* Store Name & Description */}
      <div className="text-center">
        <h1 className="text-xl font-bold text-gray-900">{store?.name}</h1>
        {store?.description && (
          <p className="mt-1 text-sm text-gray-600">{store?.description}</p>
        )}
      </div>

      {/* Social Icons */}
      <div className="flex gap-4">
        {store?.instagram_handle && (
          <a
            href={`https://instagram.com/${store?.instagram_handle}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-grey-600 hover:text-grey-800 transition-colors"
            aria-label="Instagram"
          >
            <RiInstagramLine className="text-2xl" />
          </a>
        )}
        {store?.tiktok_handle && (
          <a
            href={`https://tiktok.com/@${store?.tiktok_handle}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-grey-600 hover:text-grey-800 transition-colors"
            aria-label="TikTok"
          >
            <RiTiktokFill className="text-2xl" />
          </a>
        )}
        {store?.phone && (
          <a
            href={formatWhatsAppUrl(store?.phone)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-grey-600 transition-colors hover:text-green-600"
            aria-label="WhatsApp"
          >
            <IoLogoWhatsapp className="text-2xl" />
          </a>
        )}
      </div>
    </motion.div>
  );
}
