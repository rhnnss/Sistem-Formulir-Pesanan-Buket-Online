"use client";

import { Button } from "@heroui/button";
import { Input, Textarea } from "@heroui/input";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@heroui/modal";
import { Switch } from "@heroui/switch";
import { addToast } from "@heroui/toast";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { HiPencil, HiTrash } from "react-icons/hi";

import { AdminNavbar } from "@/components/admin/admin-navbar";
import { ConfirmationModal } from "@/components/common/confirmation-modal";
import { PdfViewer } from "@/components/pdf/pdf-viewer";
import {
  createPaperCatalog,
  deletePaperCatalog,
  getPaperCatalogPdfUrl,
  getPaperCatalogs,
  updatePaperCatalog,
  uploadPaperCatalogPdf,
} from "@/lib/supabase/paper-catalog-queries";
import type { PaperCatalog } from "@/types/paper-catalog";

type PaperCatalogPageProps = {
  toko: string;
  storeId: string;
};

const DEFAULT_PDF_URL = "/images/example-warna-kertas.pdf";

function normalize(s: string) {
  return s.trim().toLowerCase();
}

export function PaperCatalogPage({ toko, storeId }: PaperCatalogPageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string>(DEFAULT_PDF_URL);
  const [papers, setPapers] = useState<PaperCatalog[]>([]);
  const [query, setQuery] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isPdfUploading, setIsPdfUploading] = useState<boolean>(false);

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const [formCode, setFormCode] = useState<string>("");
  const [formName, setFormName] = useState<string>("");
  const [formDescription, setFormDescription] = useState<string>("");
  const [formIsActive, setFormIsActive] = useState<boolean>(true);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [deletingItem, setDeletingItem] = useState<PaperCatalog | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const filteredPapers = useMemo(() => {
    const q = normalize(query);
    if (!q) return papers;

    return papers.filter((p) => {
      const haystack = normalize(`${p.code} ${p.name} ${p.description || ""}`);
      return haystack.includes(q);
    });
  }, [papers, query]);

  const selectedPaper = useMemo(() => {
    if (!editingId) return null;
    return papers.find((p) => p.id === editingId) ?? null;
  }, [editingId, papers]);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setIsLoading(true);

        const [catalogsData, pdfUrlData] = await Promise.all([
          getPaperCatalogs(storeId),
          getPaperCatalogPdfUrl(storeId),
        ]);

        if (!cancelled) {
          setPapers(catalogsData);
          if (pdfUrlData) {
            setPdfUrl(pdfUrlData);
          }
        }
      } catch (error) {
        if (!cancelled) {
          addToast({
            title: "Gagal memuat data",
            description: "Terjadi kesalahan saat memuat data katalog kertas.",
            color: "danger",
          });
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, [storeId]);

  const resetForm = useCallback(() => {
    setFormCode("");
    setFormName("");
    setFormDescription("");
    setFormIsActive(true);
  }, []);

  const generateCode = useCallback(
    (name: string): string => {
      const trimmedName = name.trim();
      if (!trimmedName) return "";

      // Ambil huruf pertama dari nama, uppercase
      const prefix = trimmedName[0].toUpperCase();

      // Cari semua kode dengan prefix yang sama
      const existingCodes = papers
        .filter((p) => p.id !== editingId && p.code.startsWith(`${prefix}-`))
        .map((p) => {
          const match = p.code.match(/^[A-Z]-(\d+)$/);
          return match ? parseInt(match[1], 10) : 0;
        })
        .filter((n) => !isNaN(n));

      // Cari nomor tertinggi + 1
      const maxNumber =
        existingCodes.length > 0 ? Math.max(...existingCodes) : 0;
      const nextNumber = maxNumber + 1;

      // Format: K-001
      return `${prefix}-${String(nextNumber).padStart(3, "0")}`;
    },
    [papers, editingId],
  );

  useEffect(() => {
    // Auto-generate kode ketika nama berubah (hanya untuk create, bukan edit)
    if (!editingId && formName) {
      const newCode = generateCode(formName);
      setFormCode(newCode);
    }
  }, [formName, editingId, generateCode]);

  const openCreate = useCallback(() => {
    setEditingId(null);
    resetForm();
    setIsModalOpen(true);
  }, [resetForm]);

  const openEdit = useCallback(
    (id: string) => {
      const item = papers.find((p) => p.id === id);
      if (!item) return;

      setEditingId(id);
      setFormCode(item.code);
      setFormName(item.name);
      setFormDescription(item.description || "");
      setFormIsActive(item.is_active);
      setIsModalOpen(true);
    },
    [papers],
  );

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  const handleSave = useCallback(async () => {
    const code = formCode.trim();
    const name = formName.trim();
    const description = formDescription.trim();

    if (!code || !name) {
      addToast({
        title: "Validasi gagal",
        description: "Kode dan Nama wajib diisi.",
        color: "danger",
      });
      return;
    }

    const existsAnother = papers.some(
      (p) => p.code.toLowerCase() === code.toLowerCase() && p.id !== editingId,
    );
    if (existsAnother) {
      addToast({
        title: "Kode sudah ada",
        description: "Kode sudah dipakai. Gunakan kode lain.",
        color: "danger",
      });
      return;
    }

    try {
      setIsSaving(true);

      if (editingId) {
        const updated = await updatePaperCatalog(editingId, {
          code,
          name,
          description: description || null,
          is_active: formIsActive,
        });

        setPapers((prev) =>
          prev.map((p) => (p.id === editingId ? updated : p)),
        );

        addToast({
          title: "Kertas sudah diubah",
          description: `"${name}" sudah diperbarui.`,
          color: "success",
        });
      } else {
        const newPaper = await createPaperCatalog({
          store_id: storeId,
          code,
          name,
          description: description || null,
          is_active: formIsActive,
        });

        setPapers((prev) => [newPaper, ...prev]);

        addToast({
          title: "Kertas sudah ditambahkan",
          description: `"${name}" sudah disimpan.`,
          color: "success",
        });
      }

      closeModal();
    } catch (error) {
      addToast({
        title: "Gagal menyimpan",
        description: "Terjadi kesalahan saat menyimpan data.",
        color: "danger",
      });
    } finally {
      setIsSaving(false);
    }
  }, [
    closeModal,
    editingId,
    formCode,
    formDescription,
    formIsActive,
    formName,
    papers,
    storeId,
  ]);

  const openDeleteModal = useCallback(
    (id: string) => {
      const item = papers.find((p) => p.id === id);
      if (!item) return;

      setDeletingItem(item);
      setIsDeleteModalOpen(true);
    },
    [papers],
  );

  const closeDeleteModal = useCallback(() => {
    setIsDeleteModalOpen(false);
    setDeletingItem(null);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!deletingItem) return;

    try {
      setIsDeleting(true);
      await deletePaperCatalog(deletingItem.id);
      setPapers((prev) => prev.filter((p) => p.id !== deletingItem.id));

      addToast({
        title: "Kertas sudah dihapus",
        description: `"${deletingItem.name}" sudah dihapus.`,
        color: "success",
      });

      closeDeleteModal();
    } catch (error) {
      addToast({
        title: "Tidak berhasil menghapus",
        description: "Ada kesalahan saat menghapus. Coba lagi.",
        color: "danger",
      });
    } finally {
      setIsDeleting(false);
    }
  }, [deletingItem, closeDeleteModal]);

  const handleUploadPdf = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileSelected = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (file.type !== "application/pdf") {
        addToast({
          title: "File tidak valid",
          description: "File harus berupa PDF.",
          color: "danger",
        });
        e.target.value = "";
        return;
      }

      try {
        setIsPdfUploading(true);

        const filePath = await uploadPaperCatalogPdf(storeId, file);

        const signedUrl = await getPaperCatalogPdfUrl(storeId);
        if (signedUrl) {
          setPdfUrl(signedUrl);
        }

        addToast({
          title: "Upload berhasil",
          description: "PDF katalog berhasil diunggah.",
          color: "success",
        });

        e.target.value = "";
      } catch (error) {
        addToast({
          title: "Upload gagal",
          description: "Terjadi kesalahan saat mengunggah PDF.",
          color: "danger",
        });
      } finally {
        setIsPdfUploading(false);
      }
    },
    [storeId],
  );

  return (
    <div className="relative flex flex-col gap-4 px-3">
      <AdminNavbar title="Katalog Kertas" showBackButton />

      <div className="rounded-3xl bg-white p-4">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <div className="text-base font-semibold text-gray-900">
              PDF Katalog Warna
            </div>
            <div className="text-xs text-gray-600">
              Dipakai sebagai referensi saat memilih kertas di form order.
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              color="primary"
              variant="solid"
              onPress={handleUploadPdf}
              isLoading={isPdfUploading}
              isDisabled={isPdfUploading}
            >
              {isPdfUploading ? "Uploading..." : "Upload PDF"}
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              onChange={handleFileSelected}
              className="hidden"
            />
          </div>
        </div>

        <div className="relative h-[calc(100vh-360px)] min-h-[420px] overflow-auto rounded-3xl bg-gray-50 p-3">
          {isLoading ? (
            <div className="flex h-full items-center justify-center text-sm text-gray-600">
              Memuat...
            </div>
          ) : (
            <PdfViewer fileUrl={pdfUrl} className="w-full" />
          )}
        </div>

        <div className="mt-2 text-xs text-gray-500">Toko: {toko}</div>
      </div>

      <div className="rounded-3xl bg-white p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <div className="text-base font-semibold text-gray-900">
              Master Data Kertas
            </div>
            <div className="text-xs text-gray-600">
              Kelola daftar kertas (kode & nama) untuk pilihan di order form.
            </div>
          </div>

          <Button color="primary" variant="solid" onPress={openCreate}>
            Tambah
          </Button>
        </div>

        <div className="mb-3">
          <Input
            value={query}
            onValueChange={setQuery}
            placeholder="Cari berdasarkan kode / nama"
            size="sm"
          />
        </div>

        <div className="max-h-[420px] overflow-auto rounded-3xl bg-gray-50 p-2">
          {isLoading ? (
            <div className="rounded-2xl bg-white px-4 py-6 text-center text-sm text-gray-600">
              Memuat data...
            </div>
          ) : filteredPapers.length === 0 ? (
            <div className="rounded-2xl bg-white px-4 py-6 text-center text-sm text-gray-600">
              Tidak ada data.
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {filteredPapers.map((p) => (
                <div
                  key={p.id}
                  className="flex items-start justify-between gap-3 rounded-2xl bg-white p-3"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-gray-900">
                      {p.name}
                    </div>
                    <div className="text-xs text-gray-600">
                      {p.code}
                      {!p.is_active ? " • Nonaktif" : ""}
                    </div>
                    {p.description ? (
                      <div className="mt-1 line-clamp-2 text-xs text-gray-600">
                        {p.description}
                      </div>
                    ) : null}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      size="sm"
                      variant="flat"
                      onPress={() => openEdit(p.id)}
                    >
                      <HiPencil className="text-base" />
                    </Button>
                    <Button
                      size="sm"
                      color="danger"
                      variant="flat"
                      onPress={() => openDeleteModal(p.id)}
                    >
                      <HiTrash className="text-base" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onOpenChange={closeModal} placement="bottom">
        <ModalContent>
          <ModalHeader>
            {selectedPaper ? "Ubah Kertas" : "Tambah Kertas"}
          </ModalHeader>
          <ModalBody>
            <div className="grid gap-3">
              <Input
                label="Nama"
                value={formName}
                onValueChange={setFormName}
                placeholder="Contoh: Kraft Brown"
              />
              <Input
                label="Kode"
                value={formCode}
                onValueChange={setFormCode}
                placeholder="Contoh: K-001"
                isReadOnly={!!editingId}
                isDisabled={!!editingId}
                description={
                  editingId
                    ? "Kode tidak bisa diubah"
                    : "Kode otomatis dibuat dari huruf pertama nama. Bisa diubah manual."
                }
              />
              <Textarea
                label="Deskripsi (opsional)"
                value={formDescription}
                onValueChange={setFormDescription}
                placeholder="Catatan singkat, misal tekstur/finishing"
                minRows={3}
              />
              <div className="flex items-center justify-between rounded-2xl bg-gray-50 px-3 py-2">
                <div>
                  <div className="text-sm font-semibold text-gray-900">
                    Status
                  </div>
                  <div className="text-xs text-gray-600">
                    Nonaktif tidak muncul di pilihan.
                  </div>
                </div>
                <Switch
                  isSelected={formIsActive}
                  onValueChange={setFormIsActive}
                />
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button variant="flat" onPress={closeModal} isDisabled={isSaving}>
              Batal
            </Button>
            <Button
              color="primary"
              variant="solid"
              onPress={handleSave}
              isLoading={isSaving}
              isDisabled={isSaving}
            >
              Simpan
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={closeDeleteModal}
        onConfirm={handleConfirmDelete}
        title="Hapus Kertas"
        description={
          deletingItem
            ? `Apakah Anda yakin ingin menghapus kertas "${deletingItem.name} (${deletingItem.code})"? Tindakan ini tidak dapat dibatalkan.`
            : ""
        }
        confirmText="Hapus"
        cancelText="Batal"
        confirmColor="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}
