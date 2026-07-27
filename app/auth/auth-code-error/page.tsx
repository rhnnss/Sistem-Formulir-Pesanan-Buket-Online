import { Metadata } from "next";

import { generateAuthMetadata } from "@/lib/seo/metadata";

import AuthErrorClient from "./AuthErrorClient";

export const metadata: Metadata = generateAuthMetadata(
  "Error Autentikasi",
  "Terjadi kesalahan saat proses autentikasi",
);

export default function Page() {
  return <AuthErrorClient />;
}
