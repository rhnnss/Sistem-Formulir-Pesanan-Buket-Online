"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, useEffect } from "react";
import { useForm } from "react-hook-form";

import { AdminNavbar } from "@/components/admin/admin-navbar";
import { BottomActionButtons } from "@/components/admin/bottom-action-buttons";
import { OrderDetailsSection } from "@/components/admin/buat-form/order-details-section";
import { PriceProfitSection } from "@/components/admin/buat-form/price-profit-section";
import { ReferenceImageSection } from "@/components/admin/buat-form/reference-image-section";
import { StoreCompletenessChecker } from "@/components/admin/buat-form/store-completeness-checker";
import { useCreateOrder } from "@/lib/hooks/use-order";
import { OrderFormData, orderFormSchema } from "@/lib/schemas/order-form";
import { createClient } from "@/lib/supabase/client";
import { formatPhoneForWA } from "@/lib/utils";
import { formatCurrency, parseNumber } from "@/lib/utils/order-form";

export default function BuketOrderFormAdmin() {
  const params = useParams();
  const toko = params.toko as string;
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const supabase = createClient();

  const router = useRouter();
  const [storeId, setStoreId] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  // React Query mutation
  const createOrderMutation = useCreateOrder();
  const isSubmitting = createOrderMutation.isPending;

  const {
    control,
    setValue,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<OrderFormData>({
    resolver: zodResolver(orderFormSchema),
    mode: "onChange",
    defaultValues: {
      referenceImage: "",
      bouquetContent: "",
      specialRequest: "",
      hargaJual: "0",
      keuntungan: "0",
      isSameAsOrderer: true,
      ordererName: "",
      ordererPhone: "",
      recipientName: "",
      recipientPhone: "",
      deliveryDateTime: new Date().toISOString(),
    },
  });

  const hargaJualText = String(watch("hargaJual") ?? "0");
  const keuntunganText = String(watch("keuntungan") ?? "0");
  const shippingCostText = String(watch("shippingCost") ?? "0");
  const referenceImage = watch("referenceImage") ?? "";

  const modal = useMemo(
    () =>
      Math.max(
        parseNumber(hargaJualText) - parseNumber(keuntunganText),
        0,
      ),
    [hargaJualText, keuntunganText],
  );

  const formattedHargaJual = useMemo(
    () => formatCurrency(parseNumber(hargaJualText)),
    [hargaJualText],
  );

  const formattedKeuntungan = useMemo(
    () => formatCurrency(parseNumber(keuntunganText)),
    [keuntunganText],
  );

  const formattedShippingCost = useMemo(
    () => formatCurrency(parseNumber(shippingCostText)),
    [shippingCostText],
  );

  // Fetch store ID
  useEffect(() => {
    const fetchStoreId = async () => {
      const { data, error } = await supabase
        .from("stores")
        .select("id")
        .eq("slug", toko)
        .maybeSingle();

      if (!error && data) {
        setStoreId(data.id);
      }
    };

    fetchStoreId();
  }, [toko, supabase]);

  const onSubmit = async (data: OrderFormData) => {
    if (!storeId) {
      alert("Store ID tidak ditemukan");
      return;
    }

    const sellingPrice = parseNumber(data.hargaJual);
    const profit = parseNumber(data.keuntungan);
    const estimatedCost = sellingPrice - profit;

    createOrderMutation.mutate(
      {
        store_id: storeId,
        bouquet_description: data.bouquetContent ?? null,
        special_request: data.specialRequest || null,
        selling_price: sellingPrice,
        estimated_cost: estimatedCost,
        profit: profit,
        orderer_name: data.ordererName,
        orderer_phone: formatPhoneForWA(data.ordererPhone),
        recipient_name: data.isSameAsOrderer
          ? data.ordererName
          : data.recipientName || null,
        recipient_phone: data.isSameAsOrderer
          ? formatPhoneForWA(data.ordererPhone)
          : data.recipientPhone
            ? formatPhoneForWA(data.recipientPhone)
            : null,
        delivery_address: data.recipientAddress || null,
        event_at: data.deliveryDateTime || null,
        shipping_cost: parseNumber(data.shippingCost || "0"),
        referenceImageFile: uploadedFile,
        compressImage: undefined, // Will use default compression in hook
      },
      {
        onSuccess: (order) => {
          // Generate link using public_token
          const publicLink = `${location.origin}/${toko}/${order.public_token}`;
          const phone = formatPhoneForWA(data.ordererPhone);

          // Redirect to success page
          router.push(
            `/admin/${toko}/buat-form/success?link=${encodeURIComponent(publicLink)}&phone=${phone}`,
          );

          // Reset form
          setUploadedFile(null);
        },
      },
    );
  };

  const onPasteRefImage = (e: React.ClipboardEvent<HTMLDivElement>) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.kind === "file") {
        const file = item.getAsFile();
        if (file) {
          if (!file.type.startsWith("image/")) {
            alert("File harus berupa gambar");
            return;
          }
          if (file.size > 10 * 1024 * 1024) {
            alert("Ukuran file maksimal 10MB");
            return;
          }
          const url = URL.createObjectURL(file);
          setValue("referenceImage", url, { shouldValidate: true });
          setUploadedFile(file);
          break;
        }
      }
    }
  };

  const onDropRefImage = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        alert("File harus berupa gambar");
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        alert("Ukuran file maksimal 10MB");
        return;
      }
      const url = URL.createObjectURL(file);
      setValue("referenceImage", url, { shouldValidate: true });
      setUploadedFile(file);
    }
  };

  const onSelectRefImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        alert("File harus berupa gambar");
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        alert("Ukuran file maksimal 10MB");
        return;
      }
      const url = URL.createObjectURL(file);
      setValue("referenceImage", url, { shouldValidate: true });
      setUploadedFile(file);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <AdminNavbar title="Formulir Pemesanan Buket" />
      <StoreCompletenessChecker toko={toko} />

      <form onSubmit={handleSubmit(onSubmit)} className="flex h-full flex-col">
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-3 pb-28">
          <ReferenceImageSection
            control={control}
            setValue={setValue}
            errors={errors}
            referenceImage={referenceImage}
            fileInputRef={fileInputRef}
            onPasteRefImage={onPasteRefImage}
            onDropRefImage={onDropRefImage}
            onSelectRefImage={onSelectRefImage}
            onRemoveImage={() => {
              setUploadedFile(null);
              setValue("referenceImage", "", { shouldValidate: true });
            }}
          />

          <OrderDetailsSection
            control={control}
            errors={errors}
            setValue={setValue}
          />

          <PriceProfitSection
            control={control}
            errors={errors}
            formattedHargaJual={formattedHargaJual}
            formattedKeuntungan={formattedKeuntungan}
            formattedShippingCost={formattedShippingCost}
            modal={modal}
          />
        </div>

        <BottomActionButtons
          primaryButton={{
            label: isSubmitting ? "Membuat..." : "Buat Formulir",
            type: "submit",
            isDisabled: isSubmitting,
          }}
        />
      </form>
    </div>
  );
}
