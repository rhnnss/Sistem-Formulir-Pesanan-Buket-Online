import { z } from "zod";

export const catalogFormSchema = z.object({
  name: z.string().min(1, "Nama katalog wajib diisi"),
  drive_url: z.string().min(1, "Link Google Drive wajib diisi"),
});

export type CatalogFormData = z.infer<typeof catalogFormSchema>;
