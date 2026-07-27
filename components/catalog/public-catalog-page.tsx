"use client";

import { useEffect, useMemo, useState } from "react";

import { CatalogList } from "@/components/catalog/catalog-list";
import { createDemoPdfUrl } from "@/components/catalog/demo-pdf";
import { UiCatalog } from "@/components/catalog/types";
import { PdfViewer } from "@/components/pdf/pdf-viewer";

type PublicCatalogPageProps = {
  toko: string;
};

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
  }).format(date);
}

export function PublicCatalogPage({ toko }: PublicCatalogPageProps) {
  const [catalogs, setCatalogs] = useState<UiCatalog[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const demoA = createDemoPdfUrl({
      title: `Katalog ${toko} - A`,
      subtitle: "Preview buyer (demo)",
    });
    const demoB = createDemoPdfUrl({
      title: `Katalog ${toko} - B`,
      subtitle: "Preview buyer (demo)",
    });

    const data: UiCatalog[] = [
      {
        id: crypto.randomUUID(),
        name: "Katalog Utama",
        fileUrl: demoA,
        createdAt: formatDate(new Date()),
      },
      {
        id: crypto.randomUUID(),
        name: "Katalog Paket",
        fileUrl: demoB,
        createdAt: formatDate(new Date()),
      },
    ];

    setCatalogs(data);
    setSelectedId(data[0].id);

    return () => {
      URL.revokeObjectURL(demoA);
      URL.revokeObjectURL(demoB);
    };
  }, [toko]);

  const selectedCatalog = useMemo(() => {
    return catalogs.find((c) => c.id === selectedId) ?? null;
  }, [catalogs, selectedId]);

  return (
    <div className="relative mx-auto flex w-full max-w-5xl flex-col gap-4 px-3">
      <div className="pt-4">
        <div className="text-lg font-bold text-gray-900">Katalog Produk</div>
        <div className="text-sm text-gray-600">{toko}</div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[340px_1fr]">
        <div className="flex flex-col gap-3">
          <div className="text-sm font-semibold text-gray-800">
            Pilih katalog
          </div>
          <div className="max-h-[calc(100vh-280px)] min-h-[320px] overflow-auto">
            <CatalogList
              catalogs={catalogs}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          </div>
        </div>

        <div className="relative h-[calc(100vh-200px)] min-h-[480px] overflow-auto">
          {selectedCatalog ? (
            <PdfViewer fileUrl={selectedCatalog.fileUrl} className="h-full" />
          ) : (
            <div className="rounded-3xl bg-white px-3 py-6 text-sm text-gray-600">
              Tidak ada katalog
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
