import { Metadata } from "next";

import { generateCreateStoreMetadata } from "@/lib/seo/metadata";

import CreateStoreClient from "./CreateStoreClient";

export const metadata: Metadata = generateCreateStoreMetadata();

export default function Page() {
  return <CreateStoreClient />;
}
