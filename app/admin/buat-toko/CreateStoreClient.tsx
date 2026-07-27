"use client";

import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Input } from "@heroui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { createClient } from "@/lib/supabase/client";
import { normalizePhoneForInput } from "@/lib/utils";

const storeSchema = z.object({
  storeName: z
    .string()
    .min(3, "Nama toko minimal 3 karakter")
    .max(50, "Nama toko maksimal 50 karakter"),
  storeSlug: z
    .string()
    .min(3, "Slug minimal 3 karakter")
    .max(50, "Slug maksimal 50 karakter")
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan dash"),
  ownerName: z.string().min(2, "Nama pemilik minimal 2 karakter"),
  phone: z
    .string()
    .min(9, "Nomor WA kurang panjang")
    .max(13, "Nomor WA terlalu panjang")
    .refine(
      (val) => /^8[0-9]{8,12}$/.test(val.replace(/\s/g, "")),
      "Format nomor WA tidak valid. Gunakan: 8xxxxxxxxx (tanpa +62)",
    ),
});

type StoreFormData = z.infer<typeof storeSchema>;

export default function CreateStorePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [origin, setOrigin] = useState<string | undefined>("");

  useEffect(() => {
    setOrigin(location.origin);
  }, []);

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<StoreFormData>({
    resolver: zodResolver(storeSchema),
    defaultValues: {
      storeName: "",
      storeSlug: "",
      ownerName: "",
      phone: "",
    },
  });

  const handleStoreNameChange = (value: string) => {
    const slug = value
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim();
    setValue("storeSlug", slug);
  };

  const onSubmit = async (data: StoreFormData) => {
    try {
      setIsLoading(true);
      setError(null);

      const supabase = createClient();

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("User not authenticated");
      }

      const { data: existingStore } = await supabase
        .from("stores")
        .select("slug")
        .eq("slug", data.storeSlug)
        .single();

      if (existingStore) {
        throw new Error("URL toko sudah digunakan. Silakan gunakan URL lain.");
      }

      const { data: newStore, error: insertError } = await supabase
        .from("stores")
        .insert({
          owner_id: user.id,
          name: data.storeName,
          slug: data.storeSlug,
          owner_name: data.ownerName,
          phone: data.phone,
        })
        .select()
        .single();

      if (insertError) {
        throw insertError;
      }

      // Create store member entry for the owner
      const { error: memberError } = await supabase
        .from("store_members")
        .insert({
          store_id: newStore.id,
          user_id: user.id,
          role: "owner",
        });

      if (memberError) {
        throw memberError;
      }

      router.push(`/admin/${data.storeSlug}`);
    } catch (err: any) {
      setError(err.message || "Gagal membuat toko");
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-2xl border border-[#F4F4F5] p-4 shadow-none">
        <CardHeader className="flex flex-col gap-2 pt-4 pb-0 text-center">
          <h1 className="text-2xl font-bold">Buat Toko Baru</h1>
          <p className="text-default-500 text-sm">
            Lengkapi informasi toko Anda agar bisa menerima pesanan{" "}
          </p>
        </CardHeader>
        <CardBody className="gap-6">
          <form
            className="flex flex-col gap-4"
            onSubmit={handleSubmit(onSubmit)}
          >
            <Controller
              control={control}
              name="storeName"
              render={({ field }) => (
                <Input
                  {...field}
                  errorMessage={errors.storeName?.message}
                  isInvalid={!!errors.storeName}
                  label="Nama Toko"
                  placeholder="Contoh: Bouquet Cantik"
                  variant="bordered"
                  onChange={(e) => {
                    field.onChange(e);
                    handleStoreNameChange(e.target.value);
                  }}
                />
              )}
            />

            <Controller
              control={control}
              name="storeSlug"
              render={({ field }) => (
                <Input
                  {...field}
                  errorMessage={errors.storeSlug?.message}
                  isInvalid={!!errors.storeSlug}
                  label="Alamat Toko (Link Pesanan)"
                  placeholder="bouquet-cantik"
                  startContent={
                    origin && (
                      <span className="text-default-400 text-small">
                        {origin}/
                      </span>
                    )
                  }
                  variant="bordered"
                  description="Link ini akan dibagikan ke pelanggan untuk melakukan pemesanan"
                />
              )}
            />

            <Controller
              control={control}
              name="ownerName"
              render={({ field }) => (
                <Input
                  {...field}
                  errorMessage={errors.ownerName?.message}
                  isInvalid={!!errors.ownerName}
                  label="Nama Pemilik Toko"
                  placeholder="Contoh: Annisa"
                  variant="bordered"
                />
              )}
            />

            <Controller
              control={control}
              name="phone"
              render={({ field }) => (
                <Input
                  {...field}
                  onChange={(e) => {
                    const normalized = normalizePhoneForInput(e.target.value);
                    field.onChange(normalized);
                  }}
                  errorMessage={errors.phone?.message}
                  isInvalid={!!errors.phone}
                  label="Nomor WhatsApp"
                  placeholder="81234567890"
                  type="tel"
                  variant="bordered"
                  description="Nomor ini digunakan untuk komunikasi dengan pelanggan"
                  startContent={
                    <div className="pointer-events-none flex items-center">
                      <span className="text-default-400 text-small">+62</span>
                    </div>
                  }
                />
              )}
            />

            {error && (
              <div className="bg-danger-50 text-danger rounded-lg p-3 text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <Button
                className="flex-1"
                color="primary"
                isLoading={isLoading}
                type="submit"
              >
                Buat Toko & Lanjutkan
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
