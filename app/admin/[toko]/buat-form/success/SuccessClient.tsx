"use client";

import { Button } from "@heroui/button";
import { Link } from "@heroui/link";
import { addToast } from "@heroui/toast";
import { motion } from "framer-motion";
import { useParams, useRouter } from "next/navigation";
import { useQueryState } from "nuqs";
import { Suspense } from "react";
import { FaCheck, FaCopy, FaPlus, FaWhatsapp } from "react-icons/fa";

import { AdminNavbar } from "@/components/admin/admin-navbar";

function OrderSuccessContent() {
  const params = useParams();
  const router = useRouter();
  const toko = params.toko as string;

  const [link] = useQueryState("link");
  const [phone] = useQueryState("phone");

  const getShareText = () => {
    return [
      "Halo Kak 👋",
      "",
      "Ini link Form Pemesanan Buket:",
      link || "",
      "",
      "Silakan isi formnya ya supaya aku bisa lanjut proses 💐",
      "Kalau sudah selesai, kabari aku di chat ini.",
      "",
      "Terima kasih!",
    ].join("\n");
  };

  const handleCopyText = () => {
    if (!link) return;
    navigator.clipboard.writeText(getShareText());
    addToast({
      title: "Teks sudah di tanganmu! ✨",
      description: "Teks berhasil disalin, tinggal kirim ke pelanggan.",
      color: "success",
      variant: "flat",
    });
  };

  const getWhatsAppUrl = () => {
    const encodedText = encodeURIComponent(getShareText());
    if (phone) {
      return `https://wa.me/${phone}?text=${encodedText}`;
    }
    return `https://wa.me/?text=${encodedText}`;
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#FDFCFB]">
      <AdminNavbar title="Pemesanan Berhasil" />

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-4 md:py-8">
        {/* Compact Hero Success Section */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", damping: 15, stiffness: 300 }}
          className="relative mb-4"
        >
          <div className="bg-primary-100 absolute inset-0 animate-ping rounded-full opacity-20" />
          <div className="from-primary-500 to-primary-600 shadow-primary-200 relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br text-white shadow-lg">
            <FaCheck className="text-2xl" />
          </div>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="mb-8 text-center"
        >
          <h1 className="text-xl font-black tracking-tight text-balance text-gray-900 md:text-2xl">
            Order Form Berhasil Dibuat!
          </h1>
          <p className="mx-auto mt-1 max-w-[280px] text-sm text-gray-500">
            Segera bagikan link di bawah ini ke pelanggan Anda.
          </p>
        </motion.div>

        {/* Compact Message Preview */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="w-full max-w-sm space-y-4"
        >
          <div className="group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="absolute top-0 right-0 p-3 opacity-5">
              <FaWhatsapp className="text-4xl text-green-500" />
            </div>

            <p className="mb-2 text-[10px] font-bold tracking-widest text-gray-400 uppercase">
              Pratinjau Pesan
            </p>

            <div className="rounded-xl bg-gray-50 p-3 text-[13px] text-gray-600 italic">
              <p>Halo Kak 👋</p>
              <p className="mt-1">
                Ini link Form Pemesanan:{" "}
                <Link
                  isExternal
                  href={link || "#"}
                  className="text-primary-600 hover:text-primary-700 font-bold break-all underline decoration-dotted underline-offset-4"
                >
                  {link}
                </Link>
              </p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button
                variant="flat"
                size="sm"
                className="h-10 bg-gray-100 font-bold text-gray-700"
                onPress={handleCopyText}
                startContent={<FaCopy size={14} />}
              >
                Salin
              </Button>
              <Button
                as={Link}
                href={getWhatsAppUrl()}
                target="_blank"
                size="sm"
                className="bg-secondary h-10 font-bold text-white shadow-md shadow-green-50"
                startContent={<FaWhatsapp className="text-lg" />}
              >
                Kirim WA
              </Button>
            </div>
          </div>

          {/* Compact Actions */}
          <div className="flex flex-col gap-2 pt-2">
            <Button
              className="bg-primary shadow-primary-50 h-12 rounded-xl text-base font-bold text-white shadow-lg"
              onPress={() => router.push(`/admin/${toko}/buat-form`)}
              startContent={<FaPlus />}
            >
              Buat Form Lainnya
            </Button>

            <Button
              variant="light"
              size="sm"
              color="default"
              className="font-semibold text-gray-400"
              onPress={() => router.push(`/admin/${toko}`)}
            >
              Beranda
            </Button>
          </div>
        </motion.div>
      </main>

      {/* Background Elements */}
      <div className="bg-primary-50/40 fixed -bottom-20 -left-20 -z-10 h-48 w-48 rounded-full blur-3xl" />
      <div className="bg-secondary-50/40 fixed top-40 -right-20 -z-10 h-48 w-48 rounded-full blur-3xl" />
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center">
          <div className="border-primary h-8 w-8 animate-spin rounded-full border-4 border-t-transparent" />
        </div>
      }
    >
      <OrderSuccessContent />
    </Suspense>
  );
}
