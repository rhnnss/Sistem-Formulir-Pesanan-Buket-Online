"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { AdminNavbar } from "@/components/admin/admin-navbar";
import { CatalogList } from "@/components/catalog/catalog-list";
import { createDemoPdfUrl } from "@/components/catalog/demo-pdf";
import { UiCatalog } from "@/components/catalog/types";
import { PdfViewer } from "@/components/pdf/pdf-viewer";

type AdminCatalogPageProps = {
  toko: string;
};

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function fileNameToTitle(fileName: string) {
  return fileName.replace(/\.[^/.]+$/, "").trim() || "Katalog Produk";
}

export function AdminCatalogPage({ toko }: AdminCatalogPageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [catalogs, setCatalogs] = useState<UiCatalog[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const demoUrl = createDemoPdfUrl({
      title: `Katalog ${toko}`,
      subtitle: "Contoh PDF untuk preview",
    });

    const demo: UiCatalog = {
      id: crypto.randomUUID(),
      name: "Contoh Katalog",
      fileUrl: demoUrl,
      createdAt: formatDateTime(new Date()),
    };

    setCatalogs([demo]);
    setSelectedId(demo.id);

    return () => {
      URL.revokeObjectURL(demoUrl);
    };
  }, [toko]);

  const selectedCatalog = useMemo(() => {
    return catalogs.find((c) => c.id === selectedId) ?? null;
  }, [catalogs, selectedId]);

  const handlePickFile = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (file.type !== "application/pdf") {
        e.target.value = "";
        alert("File harus PDF");
        return;
      }

      try {
        const url = URL.createObjectURL(file);
        const catalog: UiCatalog = {
          id: crypto.randomUUID(),
          name: fileNameToTitle(file.name),
          fileUrl: url,
          createdAt: formatDateTime(new Date()),
        };

        setCatalogs((prev) => [catalog, ...prev]);
        setSelectedId(catalog.id);
        e.target.value = "";
      } catch {
        alert("Gagal memproses file PDF");
        e.target.value = "";
      }
    },
    [],
  );

  const handleDeleteSelected = useCallback(() => {
    if (!selectedCatalog) return;

    const shouldDelete = confirm(`Hapus katalog \"${selectedCatalog.name}\"?`);
    if (!shouldDelete) return;

    setCatalogs((prev) => {
      const next = prev.filter((c) => c.id !== selectedCatalog.id);
      return next;
    });

    URL.revokeObjectURL(selectedCatalog.fileUrl);
    setSelectedId((prevSelected) => {
      if (prevSelected !== selectedCatalog.id) return prevSelected;
      const next = catalogs.filter((c) => c.id !== selectedCatalog.id)[0];
      return next?.id ?? null;
    });
  }, [catalogs, selectedCatalog]);

  return (
    <div className="relative flex flex-col gap-4 px-3">
      <AdminNavbar title="Katalog Produk" showBackButton />

      <div className="rounded-3xl bg-white px-3 py-4.5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-sm font-semibold text-gray-800">
              Upload katalog PDF
            </div>
            <div className="text-xs text-gray-500">
              Nama katalog otomatis dari nama file
            </div>
          </div>

          <button
            type="button"
            onClick={handlePickFile}
            className="rounded-2xl bg-gray-900 px-4 py-2 text-sm font-semibold text-white"
          >
            Upload
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[340px_1fr]">
        <div className="flex flex-col gap-3">
          <div className="text-sm font-semibold text-gray-800">
            Daftar katalog
          </div>
          <div className="max-h-[calc(100vh-380px)] min-h-[320px] overflow-auto">
            <CatalogList
              catalogs={catalogs}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          </div>

          {selectedCatalog && (
            <button
              type="button"
              onClick={handleDeleteSelected}
              className="bg-danger-50 text-danger-700 rounded-3xl px-3 py-3 text-left text-sm font-semibold"
            >
              Hapus katalog terpilih
            </button>
          )}
        </div>

        <div className="relative h-[calc(100vh-240px)] min-h-[480px] overflow-auto">
          {selectedCatalog ? (
            <PdfViewer fileUrl={selectedCatalog.fileUrl} className="h-full" />
          ) : (
            <div className="rounded-3xl bg-white px-3 py-6 text-sm text-gray-600">
              Pilih katalog untuk preview
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
