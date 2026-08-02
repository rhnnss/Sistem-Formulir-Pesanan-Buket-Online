"use client";

import { Button } from "@heroui/button";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  useDisclosure,
} from "@heroui/modal";
import { Select, SelectItem } from "@heroui/select";
import { addToast } from "@heroui/toast";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  RiDeleteBin2Line,
  RiFileExcel2Fill,
  RiLogoutBoxRLine,
} from "react-icons/ri";

import { AdminNavbar } from "@/components/admin/admin-navbar";
import { DeleteAccountModal } from "@/components/admin/auth/delete-account-modal";
import { LogoutConfirmationModal } from "@/components/admin/auth/logout-confirmation-modal";
import { ActionCard } from "@/components/admin/settings/action-card";
import { MenuGroup } from "@/components/admin/settings/menu-group";
import { StoreInfoCard } from "@/components/admin/settings/store-info-card";
import { useDeleteAccount } from "@/lib/hooks/use-account";
import { useSignedUrl } from "@/lib/hooks/use-storage";
import {
  useGetStoreImageSignedUrl,
  useStoreBySlug,
} from "@/lib/hooks/use-stores";
import { createClient } from "@/lib/supabase/client";

type PengaturanContentProps = {
  toko: string;
};

const settingsMenuItems = [
  {
    label: "Profil Toko",
    path: "/pengaturan/profil-toko",
  },
  {
    label: "Metode Pembayaran",
    path: "/pengaturan/metode-pembayaran",
  },
  {
    label: "Katalog Produk",
    path: "/pengaturan/katalog-produk",
  },
  {
    label: "Template Pesan Instan",
    path: "/pengaturan/template",
  },
];

export function PengaturanContent({ toko }: PengaturanContentProps) {
  const router = useRouter();
  const supabase = createClient();
  const { mutateAsync: getSignedUrl } = useGetStoreImageSignedUrl();
  const { data: store, isLoading: isLoadingStore } = useStoreBySlug(toko);
  const { data: logoUrl, isLoading: isLoadingLogoUrl } = useSignedUrl({
    bucket: "store-assets",
    path: store?.logo_url || "",
  });

  const { isOpen, onOpen, onClose } = useDisclosure();
  const {
    isOpen: isLogoutOpen,
    onOpen: onLogoutOpen,
    onClose: onLogoutClose,
  } = useDisclosure();
  const {
    isOpen: isDeleteOpen,
    onOpen: onDeleteOpen,
    onClose: onDeleteClose,
  } = useDisclosure();

  const [isExporting, setIsExporting] = useState(false);
  const [exportPeriod, setExportPeriod] = useState("12");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const deleteAccountMutation = useDeleteAccount();

  const handleExportSellerGoals = async () => {
    setIsExporting(true);
    try {
      const response = await fetch(
        `/api/export/seller-goals?storeSlug=${toko}&months=${exportPeriod}`,
      );

      if (!response.ok) {
        throw new Error("Failed to export seller goals");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download =
        response.headers
          .get("Content-Disposition")
          ?.split('filename="')[1]
          .replace(/"/g, "") ||
        `Laporan_Performa_Penjualan_${toko}_${Date.now()}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      addToast({
        title: "Laporan siap diunduh",
        color: "success",
      });
      onClose();
    } catch (error) {
      console.error("Error exporting seller goals:", error);
      addToast({
        title: "Gagal mengekspor laporan. Silakan coba lagi.",
        color: "danger",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const menuItems = settingsMenuItems.map((item) => ({
    label: item.label,
    onClick: () => router.push(`/admin/${toko}${item.path}`),
  }));

  const handleEditProfile = () => {
    router.push(`/admin/${toko}/pengaturan/profil`);
  };

  const handleLogoutClick = () => {
    onLogoutOpen();
  };

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      router.push("/admin");
    } catch (error) {
      console.error("Logout error:", error);
      addToast({
        title: "Gagal keluar akun",
        color: "danger",
      });
      setIsLoggingOut(false);
    }
  };

  const handleDeleteAccountClick = () => {
    onDeleteOpen();
  };

  const handleConfirmDeleteAccount = (storeName: string) => {
    if (store?.id) {
      deleteAccountMutation.mutate({ storeId: store.id });
    }
  };

  return (
    <div className="relative flex min-h-screen w-full min-w-screen flex-col gap-4">
      <AdminNavbar title="Pengaturan" showBackButton={true} />

      <div className="flex w-full flex-col gap-4 px-3 pb-6">
        <StoreInfoCard
          storeName={store?.name || toko}
          logoUrl={logoUrl || "/images/img-placeholder.png"}
          onEdit={handleEditProfile}
        />

        <MenuGroup items={menuItems} />

        <ActionCard
          icon={<RiFileExcel2Fill className="text-base" />}
          label="Export Laporan Excel"
          variant="info"
          onClick={onOpen}
        />

        <ActionCard
          icon={<RiLogoutBoxRLine className="text-base" />}
          label="Keluar Akun"
          variant="warning"
          onClick={handleLogoutClick}
        />

        <ActionCard
          icon={<RiDeleteBin2Line className="text-base" />}
          label="Hapus Akun Selamanya"
          variant="danger"
          onClick={handleDeleteAccountClick}
        />
      </div>

      {/* Export Modal */}
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        placement="center"
        isDismissable={false}
      >
        <ModalContent>
          <ModalHeader className="flex flex-col gap-1">
            Export Laporan Penjualan
          </ModalHeader>
          <ModalBody>
            <p className="text-default-500 text-sm">
              Pilih periode laporan yang ingin diunduh:
            </p>
            <Select
              label="Periode"
              selectedKeys={[exportPeriod]}
              onSelectionChange={(keys) => {
                const selected = Array.from(keys)[0];
                if (selected) setExportPeriod(String(selected));
              }}
            >
              <SelectItem key="1">Bulan Ini</SelectItem>
              <SelectItem key="3">3 Bulan Terakhir</SelectItem>
              <SelectItem key="6">6 Bulan Terakhir</SelectItem>
              <SelectItem key="12">12 Bulan Terakhir</SelectItem>
              <SelectItem key="24">2 Tahun Terakhir</SelectItem>
            </Select>
          </ModalBody>
          <ModalFooter>
            <Button color="default" variant="light" onPress={onClose}>
              Batal
            </Button>
            <Button
              color="primary"
              onPress={handleExportSellerGoals}
              isLoading={isExporting}
            >
              Export Excel
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Logout Confirmation Modal */}
      <LogoutConfirmationModal
        isOpen={isLogoutOpen}
        onClose={onLogoutClose}
        onConfirm={handleConfirmLogout}
        isLoading={isLoggingOut}
      />

      {/* Delete Account Modal */}
      <DeleteAccountModal
        isOpen={isDeleteOpen}
        onClose={onDeleteClose}
        onConfirm={handleConfirmDeleteAccount}
        storeName={store?.name || toko}
        isLoading={deleteAccountMutation.isPending}
      />
    </div>
  );
}
