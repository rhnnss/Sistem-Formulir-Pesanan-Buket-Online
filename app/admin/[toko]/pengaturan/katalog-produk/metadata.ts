import { Metadata } from "next";

import { generateAdminCatalogMetadata } from "@/lib/seo/metadata";
export const metadata: Metadata = generateAdminCatalogMetadata();
