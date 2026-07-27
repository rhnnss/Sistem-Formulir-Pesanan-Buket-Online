"use client";

import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { addToast } from "@heroui/toast";
import { useEffect, useState } from "react";
import { RiHistoryLine } from "react-icons/ri";

import { AdminNavbar } from "@/components/admin/admin-navbar";
import { TemplateTextarea } from "@/components/admin/template-textarea";
import { WhatsAppPreview } from "@/components/admin/whatsapp-preview";
import { TemplateSettings, useSettingsStore } from "@/lib/store/settings-store";

const templateFields: {
  key: keyof TemplateSettings;
  label: string;
  description: string;
}[] = [
  {
    key: "invoiceMessage",
    label: "Template Invoice (Tagihan)",
    description:
      "Pesan ini akan digunakan saat mengirim invoice ke customer yang belum bayar.",
  },
  {
    key: "proofMessage",
    label: "Template Bukti Foto (Selesai)",
    description:
      "Pesan ini akan digunakan saat mengirim bukti foto pesanan yang sudah selesai.",
  },
  {
    key: "shippingMessage",
    label: "Template Pengiriman (Otw)",
    description:
      "Pesan ini akan digunakan saat mengupdate status menjadi sedang dikirim.",
  },
  {
    key: "shareLinkMessage",
    label: "Template Share Link",
    description:
      "Pesan ini akan digunakan saat membagikan link pantauan pesanan.",
  },
];

export default function TemplateSettingsPage() {
  const { templates, updateTemplate, resetTemplates, hasHydrated } =
    useSettingsStore();
  const [localTemplates, setLocalTemplates] =
    useState<TemplateSettings>(templates);

  // Sync local state with store when hydrated or store updates
  useEffect(() => {
    if (hasHydrated) {
      setLocalTemplates(templates);
    }
  }, [hasHydrated, templates]);

  const handleChange = (key: keyof TemplateSettings, value: string) => {
    setLocalTemplates((prev) => ({ ...prev, [key]: value }));
    updateTemplate(key, value);
  };

  const handleReset = () => {
    if (confirm("Apakah anda yakin ingin mereset semua template ke default?")) {
      resetTemplates();
      addToast({
        title: "Template berhasil direset",
        color: "success",
      });
    }
  };

  if (!hasHydrated) {
    return null; // Or a loading spinner
  }

  return (
    <div className="relative flex min-h-screen w-full flex-col gap-4 bg-gray-50 pb-20">
      <AdminNavbar title="Template Pesan" showBackButton={true} />

      <main className="flex flex-col gap-4 px-4">
        <div className="flex flex-col gap-6">
          <Card className="border-none shadow-sm">
            <CardBody className="bg-primary/10 p-4">
              <p className="text-primary mb-1 text-sm font-semibold">
                Daftar Variabel:
              </p>
              <ul className="list-inside list-disc space-y-1 text-xs">
                <li>
                  <code className="text-primary font-bold">#customer-name</code>{" "}
                  : Nama Customer
                </li>
                <li>
                  <code className="text-primary font-bold">#order-id</code> : ID
                  Pesanan
                </li>
                <li>
                  <code className="text-primary font-bold">#toko-name</code> :
                  Nama Toko
                </li>
                <li>
                  <code className="text-primary font-bold">#order-link</code> :
                  Link Pesanan Customer
                </li>
              </ul>
            </CardBody>
          </Card>

          {templateFields.map((field) => (
            <div key={field.key} className="flex flex-col gap-2">
              <div className="flex flex-col">
                <h3 className="text-default-900 font-semibold">
                  {field.label}
                </h3>
                <p className="text-default-500 text-xs">{field.description}</p>
              </div>
              <TemplateTextarea
                minRows={3}
                value={localTemplates[field.key]}
                onValueChange={(val) => handleChange(field.key, val)}
                placeholder={`Masukkan template pesan untuk ${field.label}...`}
              />
              <div className="mt-1">
                <p className="text-default-400 mb-1 text-[10px] font-medium tracking-wider uppercase">
                  Pratinjau:
                </p>
                <WhatsAppPreview text={localTemplates[field.key]} />
              </div>
            </div>
          ))}

          <div className="fixed right-0 bottom-0 left-0 z-10 flex justify-center border-t border-gray-100 bg-white p-4">
            <div className="w-full max-w-screen-md">
              <Button
                color="danger"
                variant="flat"
                startContent={<RiHistoryLine />}
                onPress={handleReset}
                fullWidth
              >
                Reset ke Default
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
