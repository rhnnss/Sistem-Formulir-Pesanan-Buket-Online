import { Metadata } from "next";

import { generateAuthMetadata } from "@/lib/seo/metadata";
export const metadata: Metadata = generateAuthMetadata(
  "Logout",
  "Halaman logout",
);
