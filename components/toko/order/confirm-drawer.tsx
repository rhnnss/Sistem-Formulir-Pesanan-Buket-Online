import { Button } from "@heroui/button";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerBody,
  DrawerFooter,
} from "@heroui/drawer";
import { Tabs, Tab } from "@heroui/tabs";
import { useParams } from "next/navigation";
import { useState } from "react";
import { FaCheck } from "react-icons/fa6";

interface ConfirmDrawerProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  submittedData: any;
}

export function ConfirmDrawer({
  isOpen,
  onOpenChange,
  submittedData,
}: ConfirmDrawerProps) {
  const params = useParams();
  const toko = params.toko as string;
  const [selectedStatus, setSelectedStatus] = useState<"form" | "paid">("form");

  // Build order detail URL for admin - use orderId from submittedData (real DB ID)
  const buildCustomerMessage = (orderId: string, isPaid: boolean) => {
    const status = isPaid ? "sudah transfer" : "sudah isi form";
    const orderUrl = `${location.origin}/admin/${toko}/daftar-pesanan/${orderId}`;

    return `Halo kak, saya ${status} 🙏

👉 Lihat pesanan: ${orderUrl}

Terima kasih!`;
  };

  return (
    <Drawer
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      placement="bottom"
      hideCloseButton
      title="Lanjutkan via WhatsApp"
    >
      <DrawerContent>
        <DrawerHeader className="flex flex-col items-center gap-3">
          <div className="bg-secondary-50 aspect-square rounded-2xl p-2">
            <FaCheck className="text-secondary-700 text-2xl" />
          </div>
          <div className="flex flex-col items-center gap-1">
            <p className="text-center text-sm font-semibold">
              Lanjutkan via WhatsApp
            </p>
            <p className="text-default-500 text-center text-xs">
              Hubungi penjual untuk konfirmasi pesanan Anda{" "}
            </p>
          </div>
        </DrawerHeader>
        <DrawerBody>
          <div className="flex flex-col gap-4">
            <Tabs
              fullWidth
              size="lg"
              radius="full"
              selectedKey={selectedStatus}
              onSelectionChange={(key) =>
                setSelectedStatus(key as "form" | "paid")
              }
            >
              <Tab key="form" title="Sudah Isi Form" />
              <Tab key="paid" title="Sudah Bayar" />
            </Tabs>
          </div>
        </DrawerBody>
        <DrawerFooter className="flex items-center gap-3">
          <Button variant="bordered" size="lg" fullWidth>
            Buka Chat
          </Button>

          <Button
            color="primary"
            size="lg"
            fullWidth
            onPress={() => {
              if (submittedData) {
                const text = buildCustomerMessage(
                  submittedData.orderId,
                  selectedStatus === "paid",
                );
                navigator.clipboard.writeText(text);
              }
            }}
          >
            Salin Teks
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
