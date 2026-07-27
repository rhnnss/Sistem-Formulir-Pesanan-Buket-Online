import { Metadata } from "next";

import { generateAdminMetadata } from "@/lib/seo/metadata";

type Props = {
  children: React.ReactNode;
};

export const metadata: Metadata = generateAdminMetadata("Admin");

export default function AdminLayout({ children }: Props) {
  return <div className="bg-default-50 min-h-screen">{children}</div>;
}
