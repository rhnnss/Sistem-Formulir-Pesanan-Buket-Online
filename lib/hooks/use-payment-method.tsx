import { addToast } from "@heroui/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { compressToWebP } from "@/lib/utils/image-compress";
import { PaymentMethod } from "@/types/payment-method";

import { createClient } from "../supabase/client";

type PaymentMethodInput = {
  store_id: string;
  type: "BANK" | "EWALLET" | "QRIS";
  name: string;
  account_identifier: string;
  account_holder: string;
  instructions?: string | null;
  image_path?: string | null;
  is_active: boolean;
  position?: number;
};

type PaymentMethodUpdateInput = Omit<
  PaymentMethodInput,
  "store_id" | "position"
> & {
  id: string;
};

const fetchPaymentMethods = async (
  storeId: string,
): Promise<PaymentMethod[]> => {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("payment_methods")
    .select("*")
    .eq("store_id", storeId)
    .eq("is_active", true)
    .order("position", { ascending: true })
    .order("created_at", { ascending: false });

  if (error || !data) {
    throw new Error("Gagal mengambil metode pembayaran");
  }

  const methodsWithSignedUrls = await Promise.all(
    data.map(async (method) => {
      if (method.image_path && !method.image_path.startsWith("http")) {
        const { data: signedUrlData } = await supabase.storage
          .from("payment-methods")
          .createSignedUrl(method.image_path, 3600);

        return {
          ...method,
          image_path: signedUrlData?.signedUrl || method.image_path,
          original_image_path: method.image_path,
        };
      }
      return method;
    }),
  );

  return methodsWithSignedUrls;
};

const fetchAllPaymentMethods = async (
  storeId: string,
): Promise<PaymentMethod[]> => {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("payment_methods")
    .select("*")
    .eq("store_id", storeId)
    .order("position", { ascending: true })
    .order("created_at", { ascending: false });

  if (error || !data) {
    throw new Error("Gagal mengambil metode pembayaran");
  }

  const methodsWithSignedUrls = await Promise.all(
    data.map(async (method) => {
      if (method.image_path && !method.image_path.startsWith("http")) {
        const { data: signedUrlData } = await supabase.storage
          .from("payment-methods")
          .createSignedUrl(method.image_path, 3600);

        return {
          ...method,
          image_path: signedUrlData?.signedUrl || method.image_path,
          original_image_path: method.image_path,
        };
      }
      return method;
    }),
  );

  return methodsWithSignedUrls;
};

const uploadPaymentMethodImage = async (
  storeId: string,
  paymentMethodId: string,
  file: File | Blob,
): Promise<string> => {
  const supabase = createClient();

  // Compress to WebP before upload
  const compressed = file instanceof File ? await compressToWebP(file) : file;

  const fileName = `${storeId}/${paymentMethodId}/${crypto.randomUUID()}.webp`;

  const { error } = await supabase.storage
    .from("payment-methods")
    .upload(fileName, compressed, {
      contentType: "image/webp",
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    throw new Error("Gagal mengupload gambar: " + error.message);
  }

  return fileName;
};

const deletePaymentMethodImage = async (imagePath: string): Promise<void> => {
  const supabase = createClient();

  const { error } = await supabase.storage
    .from("payment-methods")
    .remove([imagePath]);

  if (error) {
    throw new Error("Gagal menghapus gambar: " + error.message);
  }
};

const getSignedUrl = async (imagePath: string): Promise<string> => {
  const supabase = createClient();

  const { data, error } = await supabase.storage
    .from("payment-methods")
    .createSignedUrl(imagePath, 3600);

  if (error || !data?.signedUrl) {
    throw new Error("Gagal mengambil URL gambar");
  }

  return data.signedUrl;
};

const createPaymentMethod = async (
  input: PaymentMethodInput,
  imageFile?: File | Blob | null,
): Promise<PaymentMethod> => {
  const supabase = createClient();

  const { data: maxPosData } = await supabase
    .from("payment_methods")
    .select("position")
    .eq("store_id", input.store_id)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextPosition = maxPosData ? maxPosData.position + 1 : 0;

  let imagePath = input.image_path || null;
  if (imageFile) {
    const tempId = crypto.randomUUID();
    imagePath = await uploadPaymentMethodImage(
      input.store_id,
      tempId,
      imageFile,
    );
  }

  const { data, error } = await supabase
    .from("payment_methods")
    .insert({
      store_id: input.store_id,
      type: input.type,
      name: input.name,
      account_identifier: input.account_identifier || "",
      account_holder: input.account_holder || "",
      instructions: input.instructions || null,
      image_path: imagePath,
      is_active: input.is_active,
      position: nextPosition,
    })
    .select()
    .single();

  if (error || !data) {
    throw new Error("Gagal membuat metode pembayaran");
  }

  return data;
};

const updatePaymentMethod = async (
  input: PaymentMethodUpdateInput,
  imageFile?: File | Blob | null,
  oldImagePath?: string | null,
): Promise<PaymentMethod> => {
  const supabase = createClient();

  let imagePath = input.image_path;

  if (imageFile) {
    if (oldImagePath && !oldImagePath.startsWith("http")) {
      try {
        await deletePaymentMethodImage(oldImagePath);
      } catch (error) {
        console.error("Failed to delete old image:", error);
      }
    }

    imagePath = await uploadPaymentMethodImage(input.id, input.id, imageFile);
  }

  const { data, error } = await supabase
    .from("payment_methods")
    .update({
      type: input.type,
      name: input.name,
      account_identifier: input.account_identifier || "",
      account_holder: input.account_holder || "",
      instructions: input.instructions || null,
      image_path: imagePath,
      is_active: input.is_active,
    })
    .eq("id", input.id)
    .select()
    .single();

  if (error || !data) {
    throw new Error("Gagal mengupdate metode pembayaran");
  }

  return data;
};

const deletePaymentMethod = async (id: string): Promise<void> => {
  const supabase = createClient();

  const { data: paymentMethod } = await supabase
    .from("payment_methods")
    .select("image_path")
    .eq("id", id)
    .single();

  const { error } = await supabase
    .from("payment_methods")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error("Gagal menghapus metode pembayaran");
  }

  if (paymentMethod?.image_path) {
    try {
      await deletePaymentMethodImage(paymentMethod.image_path);
    } catch (error) {
      console.error("Failed to delete image:", error);
    }
  }
};

export const useGetPaymentMethods = (storeId: string | null) => {
  return useQuery({
    queryKey: ["payment-methods", "store", storeId || ""],
    queryFn: () => fetchPaymentMethods(storeId!),
    enabled: !!storeId,
    refetchOnWindowFocus: false,
    retry: 1,
  });
};

export const useGetAllPaymentMethods = (storeId: string | null) => {
  return useQuery({
    queryKey: ["payment-methods", "store", storeId || "", "all"],
    queryFn: () => fetchAllPaymentMethods(storeId!),
    enabled: !!storeId,
    refetchOnWindowFocus: false,
    retry: 1,
  });
};

export const useCreatePaymentMethod = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      input,
      imageFile,
    }: {
      input: PaymentMethodInput;
      imageFile?: File | Blob | null;
    }) => createPaymentMethod(input, imageFile),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["payment-methods", "store", variables.input.store_id],
      });
      addToast({
        title: "Metode pembayaran berhasil ditambahkan",
        color: "success",
      });
    },
    onError: (error: Error) => {
      addToast({
        title: "Gagal menambah metode pembayaran",
        description: error.message,
        color: "danger",
      });
    },
  });
};

export const useUpdatePaymentMethod = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      input,
      imageFile,
      oldImagePath,
    }: {
      input: PaymentMethodUpdateInput;
      imageFile?: File | Blob | null;
      oldImagePath?: string | null;
    }) => updatePaymentMethod(input, imageFile, oldImagePath),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["payment-methods"] });

      addToast({
        title: "Metode pembayaran berhasil diupdate",
        color: "success",
      });
    },
    onError: (error: Error) => {
      addToast({
        title: "Gagal mengupdate metode pembayaran",
        description: error.message,
        color: "danger",
      });
    },
  });
};

export const useDeletePaymentMethod = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, storeId }: { id: string; storeId: string }) =>
      deletePaymentMethod(id),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["payment-methods", "store", variables.storeId],
      });
      addToast({
        title: "Metode pembayaran berhasil dihapus",
        color: "success",
      });
    },
    onError: (error: Error) => {
      addToast({
        title: "Gagal menghapus metode pembayaran",
        description: error.message,
        color: "danger",
      });
    },
  });
};

export const useDeletePaymentMethodImage = () => {
  return useMutation({
    mutationFn: ({ imagePath }: { imagePath: string }) =>
      deletePaymentMethodImage(imagePath),
    onError: (error: Error) => {
      addToast({
        title: "Gagal menghapus gambar",
        description: error.message,
        color: "danger",
      });
    },
  });
};

export const useGetPaymentMethodSignedUrl = () => {
  return useMutation({
    mutationFn: ({ imagePath }: { imagePath: string }) =>
      getSignedUrl(imagePath),
  });
};
