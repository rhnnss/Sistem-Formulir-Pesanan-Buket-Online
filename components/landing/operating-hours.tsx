"use client";

import { useDisclosure } from "@heroui/modal";
import { motion, AnimatePresence } from "framer-motion";
import { FaChevronDown, FaClock } from "react-icons/fa6";

import type { Store } from "@/types/store";

interface OperatingHoursProps {
  store: Store;
}

export function OperatingHours({ store }: OperatingHoursProps) {
  const modalHours = useDisclosure();

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <section aria-labelledby="operating-hours-heading">
      <motion.div variants={itemVariants} className="flex flex-col gap-4">
        <button
          onClick={() => modalHours.onOpenChange()}
          className="bg-grey-100 shadow-strong flex w-full flex-row items-center justify-between rounded-full px-4 py-3 shadow-none transition-shadow hover:shadow-sm"
          aria-expanded={modalHours.isOpen}
          aria-controls="operating-hours-content"
        >
          <div className="flex w-full items-center">
            <div className="bg-grey-500 aspect-square rounded-full p-2">
              <FaClock className="text-xl text-white" />
            </div>
            <div className="flex flex-1 flex-col items-center">
              <p
                id="operating-hours-heading"
                className="text-grey-800 text-sm font-semibold"
              >
                Jam Operasional
              </p>
            </div>
          </div>
          <motion.div
            animate={{ rotate: modalHours.isOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <FaChevronDown className="text-grey-800 text-md" />
          </motion.div>
        </button>

        <AnimatePresence>
          {modalHours.isOpen && (
            <motion.div
              id="operating-hours-content"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              className="overflow-hidden"
              role="region"
              aria-labelledby="operating-hours-heading"
            >
              <div className="bg-grey-200 flex w-full flex-col gap-3 rounded-2xl px-4 py-5">
                {store?.opening_hours_weekday && (
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-grey-800 text-sm">Senin - Jum'at</p>
                    <p className="bg-grey rounded-lg px-4 py-2 text-right text-sm font-bold text-white">
                      {store?.opening_hours_weekday}
                    </p>
                  </div>
                )}

                {store?.opening_hours_weekend && (
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-grey-800 text-sm">Sabtu - Minggu</p>
                    <p className="bg-grey rounded-lg px-4 py-2 text-right text-sm font-bold text-white">
                      {store?.opening_hours_weekend}
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
