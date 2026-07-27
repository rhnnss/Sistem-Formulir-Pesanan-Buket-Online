"use client";

import { Button } from "@heroui/button";
import { CircularProgress } from "@heroui/progress";
import { addToast } from "@heroui/toast";
import { toPng } from "html-to-image";
import jsPDF from "jspdf";
import Image from "next/image";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { useRef, useState, useEffect } from "react";

import { AdminNavbar } from "@/components/admin/admin-navbar";
import { useOrderDetail } from "@/lib/hooks/use-dashboard";
import { useGetAllPaymentMethods } from "@/lib/hooks/use-payment-method";
import { useSignedUrl } from "@/lib/hooks/use-storage";
import { useSettingsStore } from "@/lib/store/settings-store";
import {
  createWhatsAppUrl,
  ensureValidEncoding,
  formatDate,
  formatPhoneForWA,
} from "@/lib/utils";
import { formatNumber } from "@/lib/utils/format-number";

export default function InvoicePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const toko = params.toko as string;
  const id = params.id as string;
  const invoiceRef = useRef<HTMLDivElement>(null);
  const [hasDownloaded, setHasDownloaded] = useState(false);

  const { data: order, isLoading: isLoadingOrder } = useOrderDetail(id);

  const {
    data: store_logo_url,
    isLoading: isLoadingStoreLogo,
    error: errorStoreLogo,
  } = useSignedUrl({
    bucket: "store-assets",
    path: order?.store?.logo_url,
  });

  const { data: paymentMethods = [], isLoading } = useGetAllPaymentMethods(
    order?.store?.id,
  );

  const { templates } = useSettingsStore();

  const downloadType = searchParams.get("download");
  const copyMode = searchParams.get("copy") === "true";
  const customerName = searchParams.get("customerName") || "";
  const customerPhone = searchParams.get("customerPhone") || "";

  const [manualBlob, setManualBlob] = useState<Blob | null>(null);

  const handleAfterCopy = () => {
    addToast({
      title: "Invoice berhasil di-copy ke clipboard!",
      color: "success",
    });

    // After user clicks OK, redirect to WhatsApp (more reliable than window.open)
    if (customerPhone) {
      const template =
        order?.status === "completed"
          ? templates.proofMessage
          : templates.invoiceMessage;

      const waMessage = template
        .replace(
          /#customer-name/g,
          ensureValidEncoding(decodeURIComponent(customerName)),
        )
        .replace(/#order-id/g, ensureValidEncoding(order?.id || ""))
        .replace(/#toko-name/g, ensureValidEncoding(order?.store?.name || ""))
        .replace(
          /#order-link/g,
          `${location.origin}/${toko}/${order?.public_token}`,
        );

      const waUrl = createWhatsAppUrl(
        formatPhoneForWA(customerPhone),
        waMessage,
      );
      // Use window.location instead of window.open to avoid popup blocker
      window.location.href = waUrl;
    }
  };

  useEffect(() => {
    if ((!downloadType && !copyMode) || hasDownloaded || manualBlob) return;

    const autoProcess = async () => {
      await new Promise((resolve) => setTimeout(resolve, 500)); // Wait for render

      if (invoiceRef.current === null) return;

      try {
        const dataUrl = await toPng(invoiceRef.current, {
          quality: 0.95,
          backgroundColor: "#ffffff",
          pixelRatio: 2,
        });

        if (copyMode) {
          // Copy to clipboard mode
          const response = await fetch(dataUrl);
          const blob = await response.blob();

          try {
            await navigator.clipboard.write([
              new ClipboardItem({
                [blob.type]: blob,
              }),
            ]);
            handleAfterCopy();
          } catch (clipboardErr) {
            setManualBlob(blob);
          }
        } else if (downloadType === "pdf") {
          const pdf = new jsPDF({
            orientation: "portrait",
            unit: "px",
            format: [480, 700],
          });
          const imgProps = pdf.getImageProperties(dataUrl);
          const pdfWidth = pdf.internal.pageSize.getWidth();
          const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

          pdf.addImage(dataUrl, "PNG", 0, 0, pdfWidth, pdfHeight);
          pdf.save(`Invoice-${order?.id}.pdf`);
          setHasDownloaded(true);
        } else if (downloadType === "image") {
          const link = document.createElement("a");
          link.download = `Invoice-${order?.id}.png`;
          link.href = dataUrl;
          link.click();
          setHasDownloaded(true);
        }
      } catch (err) {
        addToast({
          title: "Gagal memproses invoice",
          color: "danger",
          description: `Silakan coba lagi. ${JSON.stringify(err)}`,
        });
      }
    };

    if (order?.id && !isLoadingOrder && !isLoadingStoreLogo) autoProcess();
  }, [
    downloadType,
    copyMode,
    hasDownloaded,
    order?.id,
    isLoadingOrder,
    isLoadingStoreLogo,
    manualBlob,
  ]);

  if (isLoadingOrder || isLoadingStoreLogo) {
    return (
      <div className="flex min-h-screen min-w-screen flex-col items-center justify-center">
        <CircularProgress label="Sedang memproses invoice..." />
      </div>
    );
  }

  if (manualBlob) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center gap-6 bg-white p-6 text-center">
        <div className="max-w-xs space-y-4">
          <h1 className="text-2xl font-bold">Salin Invoice</h1>
          <p className="text-default-500">
            Browser Anda memblokir penyalinan otomatis. Silakan klik tombol di
            bawah untuk melanjutnya.
          </p>
          <Button
            color="primary"
            size="lg"
            fullWidth
            onPress={async () => {
              try {
                await navigator.clipboard.write([
                  new ClipboardItem({ [manualBlob.type]: manualBlob }),
                ]);
                handleAfterCopy();
              } catch (e) {
                // Final fallback if even manual fails
                const link = document.createElement("a");
                link.download = `Invoice-${order?.id}.png`;
                link.href = URL.createObjectURL(manualBlob);
                link.click();
                alert(
                  "⚠️ Masih gagal menyalin. File telah di-download.\nSilakan kirim manual ke WhatsApp.",
                );
              }
            }}
          >
            Salin & Lanjut ke WA
          </Button>
          <Button
            variant="bordered"
            size="lg"
            fullWidth
            onPress={() => {
              router.push(`/admin/${toko}/daftar-pesanan/${id}`);
            }}
          >
            Kembali
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen min-w-screen flex-col items-center justify-center">
      <AdminNavbar title="Invoice" showBackButton />
      <div className="bg-default-100 flex min-h-screen items-center justify-center p-4">
        <div
          ref={invoiceRef}
          className="w-full bg-white text-[6px] text-wrap shadow-2xl md:w-120"
        >
          <div className="text-default-900 bg-white px-4 py-3 font-sans">
            <div className="grid grid-cols-2">
              <div className="flex w-full items-center gap-1">
                {store_logo_url && (
                  <div className="relative h-7.5 w-7.5 flex-1/2">
                    <Image
                      src={store_logo_url || ""}
                      alt={order?.store?.name || ""}
                      fill
                      className="object-contain"
                    />
                  </div>
                )}
                <div className="flex flex-col">
                  <h1 className="text-grey-800 text-[8px] font-semibold">
                    {order?.store?.name}{" "}
                    <span className="text-grey-500 text-[6px]">
                      {order?.store?.phone}
                    </span>
                  </h1>
                  <p className="text-grey-500 text-wrap">
                    {order?.store?.address}
                  </p>
                </div>
              </div>

              {/* <div className="flex flex-col items-end">
              <h1 className="text-grey-800 text-[8px] font-semibold">
                INVOICE
              </h1>
              <p className="text-primary">{order?.id}</p>
            </div> */}
            </div>

            <div className="relative grid grid-cols-2">
              <div></div>
              <div className="flex flex-col gap-1">
                <h1 className="text-grey-800 font-semibold">UNTUK</h1>

                <div className="relative grid grid-cols-[max-content_max-content_1fr] gap-1">
                  <p className="text-grey-500 w-16.5">Pembeli</p>
                  <p className="text-grey-500">:</p>
                  <p className="text-grey-800 font-semibold">
                    {order?.orderer_name}{" "}
                    <span className="font-normal">
                      ({order?.orderer_phone})
                    </span>
                  </p>
                </div>
                <div className="relative grid grid-cols-[max-content_max-content_1fr] gap-1">
                  <p className="text-grey-500 w-16.5">Penerima</p>
                  <p className="text-grey-500">:</p>
                  <p className="text-grey-800 font-semibold">
                    {order?.order_deliveries?.recipient_name}{" "}
                    <span className="font-normal">
                      ({order?.order_deliveries?.recipient_phone})
                    </span>
                  </p>
                </div>
                <div className="relative grid grid-cols-[max-content_max-content_1fr] gap-1">
                  <p className="text-grey-500 w-16.5">Tanggal Pembelian</p>
                  <p className="text-grey-500">:</p>
                  <p className="text-grey-800 font-semibold">
                    {formatDate(order?.created_at)}
                  </p>
                </div>
                <div className="relative grid grid-cols-[max-content_max-content_1fr] gap-1">
                  <p className="text-grey-500 w-16.5">Alamat Pengiriman</p>
                  <p className="text-grey-500">:</p>
                  <p className="text-grey-800 w-full wrap-break-word">
                    {order?.order_deliveries?.delivery_address}
                  </p>
                </div>
              </div>
            </div>

            <table className="mt-4 w-full border-collapse text-[5px]">
              <thead>
                <tr className="border-grey-200 border-y">
                  <th className="py-2 text-left font-semibold">INFO PRODUK</th>
                  <th className="w-9 py-2 text-center font-semibold">JUMLAH</th>
                  <th className="w-20.25 py-2 text-right font-semibold">
                    HARGA SATUAN
                  </th>
                  <th className="w-20.25 py-2 text-right font-semibold">
                    TOTAL HARGA
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-grey-100 border-b">
                  <td className="py-2">
                    <p className="text-grey-800 font-bold uppercase">
                      BUKET CUSTOM
                    </p>
                    <p className="text-grey-500 leading-tight">
                      {order?.bouquet_description}
                    </p>
                    {order?.special_request && (
                      <p className="text-grey-500 mt-0.5 italic">
                        Note: {order?.special_request}
                      </p>
                    )}
                  </td>
                  <td className="py-2 text-center align-top">1</td>
                  <td className="py-2 text-right align-top">
                    {formatNumber(order?.selling_price)}
                  </td>
                  <td className="py-2 text-right align-top">
                    {formatNumber(order?.selling_price)}
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="mt-3 flex flex-col items-end gap-1">
              <div className="grid w-50 grid-cols-2 gap-1">
                <p className="text-grey-800 font-bold uppercase">
                  SUBTOTAL HARGA BARANG
                </p>
                <p className="text-grey-800 text-end font-semibold">
                  {formatNumber(order?.selling_price)}
                </p>
              </div>
              <div className="grid w-50 grid-cols-2 gap-1">
                <p className="text-grey-500 uppercase">TOTAL ONGKOS KIRIM</p>
                <p className="text-grey-800 text-end">
                  {formatNumber(order?.order_deliveries?.shipping_cost || 0)}
                </p>
              </div>
              {order?.order_deliveries?.shipping_cost === 0 ||
              order?.order_deliveries?.shipping_cost === null ? (
                <div className="mt-1 rounded border border-amber-200 bg-amber-50 p-1.5 text-[5px]">
                  <p className="font-semibold text-amber-700">
                    ⚠️ Belum termasuk ongkos kirim
                  </p>
                </div>
              ) : null}
              <div className="border-grey-100 grid w-50 grid-cols-2 gap-1 border-y border-dashed py-1 pt-1">
                <p className="text-grey-800 font-bold uppercase">
                  TOTAL BELANJA
                </p>
                <p className="text-grey-800 text-end text-[7px] font-bold">
                  {formatNumber(
                    order?.selling_price +
                      (order?.order_deliveries?.shipping_cost || 0),
                  )}
                </p>
              </div>
            </div>

            <div className="border-grey-100 mt-2 grid grid-cols-2 gap-2 border-t py-1">
              <p className="text-grey-500">
                Invoice ini sah dan diproses oleh komputer Silahkan hubungi
                <span className="text-primary font-semibold">
                  {" "}
                  {process.env.NEXT_PUBLIC_APP_NAME} Care
                </span>{" "}
                apabila kamu membutuhan bantuan
              </p>

              {order?.status === "pending" ||
              order?.status === "in_progress" ? (
                <div className="flex flex-col gap-1">
                  <p className="text-grey-500">Metode Pembayaran</p>
                  <p className="text-grey-800 divide-grey-100 flex flex-col gap-1 divide-y divide-dashed font-bold">
                    {paymentMethods?.map((pm, idx) => (
                      <div className="flex flex-col gap-0.5 py-1" key={idx}>
                        <p className="text-grey-500 font-semibold">{pm.name}</p>
                        <p className="text-primary text-xs font-bold">
                          {pm.account_identifier}
                        </p>
                        <p className="text-grey-500 font-normal">
                          a.n {pm.account_holder}
                        </p>
                      </div>
                    ))}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-1">
                  <p className="text-grey-500">Metode Pembayaran</p>
                  <p className="text-grey-800 font-bold uppercase">
                    {order?.payment_method?.name || "-"}
                  </p>
                </div>
              )}
            </div>

            {/* <div className="mb-8 flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 text-primary flex h-12 w-12 items-center justify-center rounded-xl">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
                  <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                  <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
                  <path d="M2 7h20" />
                  <path d="M22 7v3a2 2 0 0 1-2 2v0a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12v0a2 2 0 0 1-2-2V7" />
                </svg>
              </div>
              <div>
                <div className="flex items-center gap-1">
                  <h1 className="text-lg font-bold capitalize">
                    {toko.replace(/-/g, " ")}
                  </h1>
                  <div className="text-primary">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      stroke="none"
                    >
                      <path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.78 4.78 4 4 0 0 1-6.74 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" />
                      <path
                        d="m9 12 2 2 4-4"
                        stroke="white"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </div>
                <p className="text-default-500 text-sm">+62 812-3456-7890</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-default-400 text-sm font-medium">
                #{order?.id}
              </p>
              <p className="text-default-400 text-xs">{order?.date}</p>
            </div>
          </div> */}

            {/* {order?.status === "pending" ? (
            <div className="space-y-6">
              <div>
                <p className="text-default-500 mb-1 text-sm">Bill to:</p>
                <h2 className="text-default-900 text-xl font-bold">
                  {order?.customer.name}
                </h2>
              </div>

              <div className="flex items-center justify-between">
                <h1 className="text-default-900 text-5xl font-bold tracking-tight">
                  Rp {Math.floor(order?.payment.total / 1000)}
                  .000
                </h1>

                <div className="border-warning-400 text-warning-500 -rotate-12 transform rounded border-4 px-3 py-1 text-xs font-black tracking-widest uppercase opacity-80">
                  UNPAID
                </div>
              </div>

              <div className="mt-8 space-y-3">
                <p className="text-default-500 text-sm">Please transfer to:</p>

                <div className="space-y-2">
                  {order?.payment.methods.map((method, index) => (
                    <div
                      key={index}
                      className="bg-default-50 border-default-200 rounded-lg border p-3"
                    >
                      <p className="text-default-700 mb-1 text-xs font-bold">
                        {method.type}
                      </p>
                      <p className="text-default-900 font-mono text-lg font-bold tracking-wider">
                        {method.account}
                      </p>
                      <p className="text-default-600 mt-0.5 text-xs">
                        a/n {method.name}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="border-default-200 border-t border-dashed pt-4">
                  <p className="text-default-500 mb-1 text-xs font-semibold">
                    Notes:
                  </p>
                  <p className="text-default-600 text-xs leading-relaxed italic">
                    {order?.product.request}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="relative space-y-6">
              <div>
                <p className="text-default-600 mb-2 text-sm">Invoice amount:</p>

                <div className="border-default-200 w-full overflow-hidden rounded-lg border text-sm">
                  <div className="bg-default-700 flex px-4 py-2 text-xs font-semibold tracking-wide text-white uppercase">
                    <div className="flex-1">Product Name</div>
                    <div className="w-16 text-center">Qty</div>
                    <div className="w-32 text-right">Total Price</div>
                  </div>

                  <div className="divide-default-100 divide-y">
                    <div className="flex items-start bg-white px-4 py-3">
                      <div className="flex-1 pr-2">
                        <p className="text-default-900 font-medium">
                          Buket Custom
                        </p>
                        <p className="text-default-500 mt-0.5 text-xs leading-relaxed">
                          {order?.product.items.join(", ")}
                        </p>
                      </div>
                      <div className="text-default-600 w-16 flex-shrink-0 text-center">
                        1
                      </div>
                      <div className="w-32 flex-shrink-0 text-right font-medium">
                        Rp {order?.payment.subtotal.toLocaleString("id-ID")}
                      </div>
                    </div>

                    <div className="flex bg-white px-4 py-3">
                      <div className="text-default-600 flex-1">
                        Shipping Fee
                      </div>
                      <div className="text-default-600 w-16 text-center">-</div>
                      <div className="w-32 text-right font-medium">
                        Rp {order?.payment.shipping.toLocaleString("id-ID")}
                      </div>
                    </div>

                    <div className="flex items-center bg-yellow-400 px-4 py-3 font-bold text-black">
                      <div className="flex-1 pr-4 text-right">Total Amount</div>
                      <div className="w-32 text-right text-lg">
                        Rp {order?.payment.total.toLocaleString("id-ID")}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pointer-events-none absolute top-32 right-4 z-10 opacity-20">
                <div className="border-success-600 text-success-700 -rotate-12 transform rounded-xl border-8 px-6 py-3 text-5xl font-black tracking-widest uppercase">
                  PAID
                </div>
              </div>

              <div className="text-default-500 mt-8 text-xs">
                <p className="mb-1 font-semibold">Notes:</p>
                <p className="leading-relaxed">{order?.product.request}</p>
              </div>
            </div>
          )} */}

            {/* <div className="border-default-200 mt-12 space-y-4 border-t border-dashed pt-6 text-center">
            <p className="text-default-600 text-sm italic">
              {order?.status === "pending"
                ? "Please complete payment to process your order?."
                : "Thank you for your trust in shopping with us."}
            </p>
            <p className="text-default-300 flex items-center justify-center gap-1 text-xs">
              Invoice generated by{" "}
              <span className="text-primary font-bold">BouquetApp</span>
            </p>
          </div> */}
          </div>
        </div>
      </div>
    </div>
  );
}
