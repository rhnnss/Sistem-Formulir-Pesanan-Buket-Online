"use client";

import { motion } from "framer-motion";
import Image from "next/image";

import { getPublicUrlFromPath } from "@/lib/utils/storage-url";
import type { MarketingPoster } from "@/types/store";

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

interface Props {
  posters: MarketingPoster[];
}

export function MarketingPostersSection({ posters }: Props) {
  if (posters.length === 0) {
    return null;
  }

  return (
    <motion.div variants={itemVariants} className="flex flex-col gap-3">
      {posters.map((poster, index) => {
        const imageUrl = getPublicUrlFromPath(
          "marketing-images",
          poster.image_url,
        );

        if (!imageUrl) return null;

        return (
          <motion.a
            key={poster.id}
            href={poster.redirect_url || undefined}
            target={poster.redirect_url ? "_blank" : undefined}
            rel={poster.redirect_url ? "noopener noreferrer" : undefined}
            className="relative aspect-[16/9] w-full overflow-hidden rounded-3xl border-2 border-gray-100 shadow-sm transition-shadow hover:shadow-md"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Image
              src={imageUrl}
              alt={poster.title || "Marketing Poster"}
              fill
              className="object-cover"
              // Poster pertama langsung terlihat → prioritaskan
              priority={index === 0}
              // Max width container adalah max-w-md (448px), full width di bawahnya
              sizes="(max-width: 448px) 100vw, 448px"
            />
            {poster.title && (
              <div className="absolute right-0 bottom-0 left-0 bg-gradient-to-t from-black/60 to-transparent px-4 py-2">
                <p className="text-sm font-semibold text-white">
                  {poster.title}
                </p>
              </div>
            )}
          </motion.a>
        );
      })}
    </motion.div>
  );
}
