import { Metadata } from "next";

import { generateAuthMetadata } from "@/lib/seo/metadata";

import AdminLoginClient from "./AdminLoginClient";

export const metadata: Metadata = generateAuthMetadata(
  "Admin Portal",
  "Pintu masuk untuk seller mengelola toko buket",
);

export default function Page() {
  return <AdminLoginClient />;
}
