import { Metadata } from "next";

import { generateAuthMetadata } from "@/lib/seo/metadata";
export const metadata: Metadata = generateAuthMetadata(
  "Error Autentikasi",
  "Terjadi kesalahan saat autentikasi",
);
