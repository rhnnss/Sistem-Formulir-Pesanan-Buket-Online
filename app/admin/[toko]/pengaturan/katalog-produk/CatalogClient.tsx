"use client";

import { Button } from "@heroui/button";
import { useParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { FaPlus } from "react-icons/fa6";

import { AdminNavbar } from "@/components/admin/admin-navbar";
import { AdminCatalogForm } from "@/components/catalog/admin-catalog-form";
import { CatalogItemPreview } from "@/components/catalog/catalog-item-preview";
import { CatalogList } from "@/components/catalog/catalog-list";
import type { UiCatalog } from "@/components/catalog/types";
import {
  useGetProductCatalogs,
  useDeleteProductCatalog,
} from "@/lib/hooks/use-product-catalogs";
import { useStoreIdBySlug } from "@/lib/hooks/use-stores";
import { extractDriveId, getDriveEmbedUrl } from "@/lib/utils/drive-url";

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function KatalogProdukPage() {
  const params = useParams();
  const toko = params.toko as string;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const { data: storeId } = useStoreIdBySlug(toko);

  const { data: catalogs = [] } = useGetProductCatalogs(storeId ?? null);

  const deleteCatalog = useDeleteProductCatalog();

  const uiCatalogs: UiCatalog[] = useMemo(() => {
    return catalogs.map((catalog) => ({
      id: catalog.id,
      name: catalog.name,
      fileUrl: getDriveEmbedUrl(catalog.drive_id || ""),
      createdAt: formatDateTime(new Date(catalog.created_at)),
    }));
  }, [catalogs]);

  if (uiCatalogs.length > 0 && !selectedId) {
    setSelectedId(uiCatalogs[0].id);
  }

  const selectedCatalog = useMemo(() => {
    return uiCatalogs.find((c) => c.id === selectedId) ?? null;
  }, [uiCatalogs, selectedId]);

  const handleDeleteSelected = useCallback(() => {
    if (!selectedCatalog) return;

    deleteCatalog.mutate(selectedCatalog.id, {
      onSuccess: () => {
        setSelectedId((prev) => {
          if (prev !== selectedCatalog.id) return prev;
          return (
            uiCatalogs.find((c) => c.id !== selectedCatalog.id)?.id ?? null
          );
        });
      },
    });
  }, [deleteCatalog, selectedCatalog, uiCatalogs]);

  const getDriveIdFromUrl = useCallback((url: string) => {
    return extractDriveId(url);
  }, []);

  return (
    <div className="relative flex flex-col gap-4 px-3">
      <AdminNavbar
        title="Katalog Produk"
        showBackButton
        rightContent={
          <Button
            color="primary"
            variant="light"
            isIconOnly
            size="sm"
            onPress={() => setShowForm(true)}
          >
            <FaPlus className="text-2xl" />
          </Button>
        }
      />

      {/* <Button color="primary" size="lg" onPress={() => setShowForm(true)}>
        Tambah Katalog
      </Button> */}

      {uiCatalogs.length === 0 ? (
        <div className="rounded-3xl bg-white px-3 py-6 text-center text-sm text-gray-600">
          Belum ada katalog. Klik &quot;Tambah Katalog&quot; untuk memulai.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[340px_1fr]">
          <div className="flex flex-col gap-3">
            <p className="text-sm font-semibold text-gray-800">
              Daftar katalog ({uiCatalogs.length})
            </p>
            <div className="max-h-[150px] overflow-y-scroll">
              <CatalogList
                catalogs={uiCatalogs}
                selectedId={selectedId}
                onSelect={setSelectedId}
              />
            </div>

            {selectedCatalog && (
              <Button
                color="danger"
                variant="flat"
                size="lg"
                onPress={handleDeleteSelected}
                isLoading={deleteCatalog.isPending}
                className="rounded-3xl"
              >
                Hapus katalog terpilih
              </Button>
            )}
          </div>

          <div className="relative h-[calc(100vh-240px)] min-h-[480px]">
            {selectedCatalog ? (
              <CatalogItemPreview
                driveId={getDriveIdFromUrl(selectedCatalog.fileUrl) || ""}
                name={selectedCatalog.name}
                className="h-full"
              />
            ) : (
              <div className="flex h-full items-center justify-center rounded-3xl bg-white px-3 py-6 text-sm text-gray-600">
                Pilih katalog untuk preview
              </div>
            )}
          </div>
        </div>
      )}

      <AdminCatalogForm
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        storeId={storeId ?? ""}
        storeSlug={toko}
      />
    </div>
  );
}
