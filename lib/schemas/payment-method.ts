import { z } from "zod";

export const paymentMethodFormSchema = z
  .object({
    name: z
      .string()
      .min(1, "Nama wajib diisi")
      .min(3, "Nama minimal 3 karakter")
      .max(100, "Nama maksimal 100 karakter")
      .regex(
        /^[a-zA-Z0-9\s\-_.]+$/,
        "Nama hanya boleh mengandung huruf, angka, spasi, tanda hubung, underscore, dan titik",
      )
      .transform((val) => val.trim()),
    type: z.enum(["BANK", "EWALLET", "QRIS"]),
    account_identifier: z
      .string()
      .max(50, "Identifikasi akun maksimal 50 karakter")
      .optional()
      .transform((val) => val?.trim() || ""),
    account_holder: z
      .string()
      .max(100, "Nama pemegang akun maksimal 100 karakter")
      .optional()
      .transform((val) => val?.trim() || ""),
    instructions: z
      .string()
      .max(500, "Instruksi maksimal 500 karakter")
      .optional()
      .transform((val) => val?.trim()),
    image_path: z.string().optional(),
    is_active: z.boolean().default(true),
  })
  .refine(
    (data) => {
      // Untuk BANK dan EWALLET, account_identifier wajib
      if (data.type === "BANK" || data.type === "EWALLET") {
        return data.account_identifier && data.account_identifier.length >= 3;
      }
      return true;
    },
    {
      message: "Identifikasi akun wajib diisi (minimal 3 karakter)",
      path: ["account_identifier"],
    },
  )
  .refine(
    (data) => {
      // Untuk BANK dan EWALLET, account_holder wajib
      if (data.type === "BANK" || data.type === "EWALLET") {
        return data.account_holder && data.account_holder.length >= 3;
      }
      return true;
    },
    {
      message: "Nama pemegang akun wajib diisi (minimal 3 karakter)",
      path: ["account_holder"],
    },
  )
  .refine(
    (data) => {
      // Untuk QRIS, image_path wajib
      if (data.type === "QRIS") {
        return data.image_path && data.image_path.length > 0;
      }
      return true;
    },
    {
      message: "Gambar QRIS wajib diupload",
      path: ["image_path"],
    },
  );

export type PaymentMethodFormData = z.infer<typeof paymentMethodFormSchema>;
