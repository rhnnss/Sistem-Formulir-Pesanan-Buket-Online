import { Metadata } from "next";

import { generateAuthMetadata } from "@/lib/seo/metadata";

import LogoutClient from "./LogoutClient";

export const metadata: Metadata = generateAuthMetadata(
  "Logout",
  "Proses keluar dari akun",
);

export default function Page() {
  return <LogoutClient />;
}
