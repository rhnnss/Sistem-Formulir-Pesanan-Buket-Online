import { z } from "zod";

function parseNumber(s: string) {
  const digits = s.replace(/[^0-9]/g, "");
  return digits ? parseInt(digits, 10) : 0;
}

export const orderFormSchema = z
  .object({
    referenceImage: z
      .string()
      .url("Link gambar harus berupa URL yang valid")
      .optional()
      .or(z.literal("")),
    bouquetContent: z
      .string()
      .max(500, "Isi bouquet maksimal 500 karakter")
      .optional()
      .or(z.literal("")),
    specialRequest: z
      .string()
      .max(500, "Permintaan khusus maksimal 500 karakter")
      .optional()
      .or(z.literal("")),
    hargaJual: z
      .string()
      .min(1, "Harga jual wajib diisi")
      .refine((v) => parseNumber(v) > 0, {
        message: "Harga jual harus lebih dari Rp 0",
      }),
    keuntungan: z
      .string()
      .min(1, "Keuntungan wajib diisi")
      .refine((v) => parseNumber(v) > 0, {
        message: "Keuntungan harus lebih dari Rp 0",
      }),
    shippingCost: z
      .string()
      .optional()
      .refine((v) => !v || parseNumber(v) >= 0, {
        message: "Biaya ongkir tidak boleh negatif",
      }),
    isSameAsOrderer: z.boolean(),
    ordererName: z
      .string()
      .min(3, "Nama pemesan minimal 3 karakter")
      .max(100, "Nama pemesan maksimal 100 karakter"),
    // .refine(
    //   (val) => /^[a-zA-Z\s\u0600-\u06FF]+$/.test(val),
    //   "Nama hanya boleh mengandung huruf dan spasi",
    // ),
    ordererPhone: z
      .string()
      .min(9, "Nomor WA pemesan kurang panjang")
      .max(13, "Nomor WA pemesan terlalu panjang")
      .refine(
        (val) => /^8[0-9]{8,12}$/.test(val.replace(/\s/g, "")),
        "Format nomor WA tidak valid. Gunakan: 8xxxxxxxxx (tanpa +62)",
      ),
    recipientName: z
      .string()
      .max(100, "Nama penerima maksimal 100 karakter")
      .optional()
      .or(z.literal("")),
    recipientPhone: z
      .string()
      .optional()
      .or(z.literal(""))
      .refine(
        (val) => !val || /^8[0-9]{8,12}$/.test(val.replace(/\s/g, "")),
        "Format nomor WA tidak valid. Gunakan: 8xxxxxxxxx (tanpa +62)",
      ),
    recipientAddress: z
      .string()
      .max(500, "Alamat penerima maksimal 500 karakter")
      .optional()
      .or(z.literal("")),
    deliveryDateTime: z.string().optional().or(z.literal("")),
  })
  .refine(
    (data) => parseNumber(data.keuntungan) <= parseNumber(data.hargaJual),
    {
      path: ["keuntungan"],
      message: "Keuntungan tidak boleh melebihi harga jual",
    },
  );

export type OrderFormData = z.infer<typeof orderFormSchema>;
