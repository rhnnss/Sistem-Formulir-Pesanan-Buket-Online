"use client";

import { useDisclosure } from "@heroui/modal";
import { useParams } from "next/navigation";
import { useState, useCallback, useEffect } from "react";

import { AdminNavbar } from "@/components/admin/admin-navbar";
import { BottomActionButtons } from "@/components/admin/bottom-action-buttons";
import ModalFormPayment from "@/components/admin/metode-pembayaran/modal-form-payment";
import { PaymentMethodCard } from "@/components/admin/metode-pembayaran/payment-method-card";
import {
  useGetAllPaymentMethods,
  useDeletePaymentMethod,
} from "@/lib/hooks/use-payment-method";
import { createClient } from "@/lib/supabase/client";
import { PaymentMethod } from "@/types/payment-method";

const PaymentMethodPage = () => {
  const params = useParams();
  const storeSlug = params.toko as string;
  const supabase = createClient();

  const {
    isOpen: isEditModalOpen,
    onOpen: onEditModalOpen,
    onOpenChange: onEditModalOpenChange,
  } = useDisclosure();

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(
    null,
  );
  const [type, setType] = useState<"create" | "update">("create");
  const [storeId, setStoreId] = useState<string | null>(null);

  // React Query hooks
  const { data: paymentMethods = [], isLoading } =
    useGetAllPaymentMethods(storeId);
  const deleteMutation = useDeletePaymentMethod();

  // Fetch store ID
  useEffect(() => {
    const fetchStoreId = async () => {
      const { data, error } = await supabase
        .from("stores")
        .select("id")
        .eq("slug", storeSlug)
        .single();

      if (error) {
        return;
      }

      setStoreId(data.id);
    };

    fetchStoreId();
  }, [storeSlug, supabase]);

  const handleEditModalSuccess = useCallback(() => {
    setSelectedMethod(null);
    onEditModalOpenChange();
  }, [onEditModalOpenChange]);

  const handleDeletePaymentMethod = useCallback(
    (id: string) => {
      if (!storeId) return;

      deleteMutation.mutate(
        { id, storeId },
        {
          onSuccess: () => {
            // Data will be automatically refetched via React Query
          },
        },
      );
    },
    [storeId, deleteMutation],
  );

  const handleEditClick = (method: PaymentMethod) => {
    setSelectedMethod(method);
    setType("update");
    onEditModalOpen();
  };

  return (
    <div className="relative flex flex-col">
      <AdminNavbar title="Metode Pembayaran" />
      <div className="flex flex-col gap-4 p-4 pb-24">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <p className="text-gray-500">Memuat...</p>
          </div>
        ) : paymentMethods.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <p className="text-gray-500">Belum ada metode pembayaran</p>
            <p className="text-sm text-gray-400">
              Tambah metode pembayaran pertama Anda
            </p>
          </div>
        ) : (
          paymentMethods.map((method) => (
            <PaymentMethodCard
              key={method.id}
              id={method.id}
              name={method.name}
              type={
                method.type === "BANK"
                  ? "Bank"
                  : method.type === "EWALLET"
                    ? "E-Wallet"
                    : "QRIS"
              }
              accountNumber={method.account_identifier}
              accountName={method.account_holder}
              isActive={method.is_active}
              onDelete={handleDeletePaymentMethod}
              onEdit={() => handleEditClick(method)}
            />
          ))
        )}
      </div>

      <ModalFormPayment
        isOpen={isEditModalOpen}
        onOpenChange={onEditModalOpenChange}
        onSuccess={handleEditModalSuccess}
        method={selectedMethod}
        mode={type}
        storeId={storeId}
      />

      <BottomActionButtons
        primaryButton={{
          label: "Tambah Metode",
          onClick: () => {
            setSelectedMethod(null);
            setType("create");
            onEditModalOpen();
          },
        }}
      />
    </div>
  );
};

export default PaymentMethodPage;
