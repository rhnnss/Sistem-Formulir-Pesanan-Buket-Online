"use client";

import { useParams } from "next/navigation";

import { PengaturanContent } from "@/components/admin/settings/pengaturan-content";

export default function PengaturanPage() {
  const params = useParams();
  const toko = params.toko as string;

  return <PengaturanContent toko={toko} />;
}
