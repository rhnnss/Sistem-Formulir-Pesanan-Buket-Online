import { z } from "zod";

// Helper: Validate Indonesian phone number format (UI already shows +62 prefix)
function validatePhoneNumber(phone: string): boolean {
  // Accept: 8xxxxxxxxx (9-13 digits starting with 8, without +62 prefix)
  const phoneRegex = /^8[0-9]{8,12}$/;
  return phoneRegex.test(phone.replace(/\s/g, ""));
}

// Schema with database column names for direct mapping
export const customerSchema = z
  .object({
    recipient_name: z
      .string()
      .min(1, "Nama wajib diisi")
      .min(3, "Nama minimal 3 karakter")
      .max(100, "Nama maksimal 100 karakter")
      .refine(
        (val) => /^[a-zA-Z\s\u0600-\u06FF]+$/.test(val),
        "Nama hanya boleh mengandung huruf dan spasi",
      ),
    recipient_phone: z
      .string()
      .min(9, "Nomor WA kurang panjang")
      .max(13, "Nomor WA terlalu panjang")
      .refine(
        validatePhoneNumber,
        "Format nomor WA tidak valid. Gunakan: 8xxxxxxxxx (tanpa +62)",
      ),
    bouquet_description: z
      .string()
      .max(500, "Isi bouquet maksimal 500 karakter")
      .optional()
      .or(z.literal("")),
    special_request: z
      .string()
      .max(500, "Permintaan khusus maksimal 500 karakter")
      .optional()
      .or(z.literal("")),
    event_at: z.string().optional().or(z.literal("")),
    location_url: z.string().optional().or(z.literal("")),
    delivery_address: z
      .string()
      .min(8, "Alamat terlalu pendek")
      .max(500, "Alamat terlalu panjang")
      .refine(
        (val) => val.trim().length >= 8,
        "Alamat harus minimal 8 karakter",
      ),
    greeting_card_enabled: z.string().optional().or(z.literal("")),
    greeting_card_message: z.string().optional().or(z.literal("")),
    payment_method_id: z.string().min(1, "Metode bayar wajib dipilih"),
  })
  .refine(
    (data) => {
      if ((data.greeting_card_enabled ?? "") !== "") {
        return (data.greeting_card_message ?? "").trim().length > 0;
      }
      return true;
    },
    {
      path: ["greeting_card_message"],
      message: "Isi kartu ucapan wajib diisi (minimal 1 karakter)",
    },
  )
  .refine(
    (data) => {
      // Ensure address is substantive (not just spaces or special chars)
      return data.delivery_address.trim().length >= 8;
    },
    {
      path: ["delivery_address"],
      message: "Alamat pengiriman harus substantif (minimal 8 karakter)",
    },
  );

export type CustomerFormData = z.infer<typeof customerSchema>;
