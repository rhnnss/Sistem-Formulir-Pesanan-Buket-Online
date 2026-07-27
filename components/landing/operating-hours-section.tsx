"use client";

import { Card } from "@heroui/card";
import { motion } from "framer-motion";
import { RiTimeLine } from "react-icons/ri";

import type { Store } from "@/types/store";

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

interface Props {
  store: Store;
}

export function OperatingHoursSection({ store }: Props) {
  const hasOperatingHours =
    store.opening_hours_weekday || store.opening_hours_weekend;

  if (!hasOperatingHours) {
    return null;
  }

  return (
    <motion.div variants={itemVariants}>
      <Card className="rounded-3xl border-2 border-gray-100 shadow-none">
        <div className="flex items-center gap-4 px-4 py-4">
          <div className="bg-info-100 text-info rounded-xl p-3">
            <RiTimeLine className="text-2xl" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-gray-900">Jam Operasional</p>
            <div className="mt-1 space-y-1">
              {store.opening_hours_weekday && (
                <p className="text-sm text-gray-600">
                  Senin - Jumat: {store.opening_hours_weekday}
                </p>
              )}
              {store.opening_hours_weekend && (
                <p className="text-sm text-gray-600">
                  Sabtu - Minggu: {store.opening_hours_weekend}
                </p>
              )}
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
