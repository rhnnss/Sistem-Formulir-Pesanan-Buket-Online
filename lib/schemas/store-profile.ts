import { z } from "zod";

// Helper: Validate Indonesian phone number format (UI already shows +62 prefix)
function validateStorePhoneNumber(phone: string): boolean {
  // Accept: 8xxxxxxxxx (9-13 digits starting with 8, without +62 prefix)
  const phoneRegex = /^8[0-9]{8,12}$/;
  return phoneRegex.test(phone.replace(/\s/g, ""));
}

export const storeProfileFormSchema = z.object({
  // Basic Info
  name: z.string().min(1, "Nama toko wajib diisi"),
  owner_name: z.string().min(1, "Nama pemilik wajib diisi"),
  phone: z
    .string()
    .min(1, "No. telepon wajib diisi")
    .refine(validateStorePhoneNumber, {
      message: "Format nomor WA tidak valid. Gunakan: 8xxxxxxxxx (tanpa +62)",
    }),
  description: z.string().optional(),
  email: z.string().email("Email tidak valid").optional().or(z.literal("")),
  address: z.string().optional(),
  google_maps_url: z
    .string()
    .url("URL tidak valid")
    .optional()
    .or(z.literal("")),

  // Social Media
  instagram_handle: z.string().optional(),
  tiktok_handle: z.string().optional(),
  website_url: z
    .string()
    .url("Website tidak valid")
    .optional()
    .or(z.literal("")),

  // Opening Hours
  opening_hours_weekday: z.string().optional(),
  opening_hours_weekend: z.string().optional(),

  // Images (file paths)
  logo_url: z.string().optional(),
  banner_url: z.string().optional(),
});

export type StoreProfileFormData = z.infer<typeof storeProfileFormSchema>;
