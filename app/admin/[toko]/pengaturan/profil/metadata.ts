import { Metadata } from "next";

import { generateAdminProfileMetadata } from "@/lib/seo/metadata";
export const metadata: Metadata = generateAdminProfileMetadata();
