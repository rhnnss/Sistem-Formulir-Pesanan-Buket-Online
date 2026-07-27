import { MetadataRoute } from "next";

import { createClient } from "@/lib/supabase/server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://bouquetsuperapp.com";

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];

  // Dynamic store pages
  try {
    const supabase = await createClient();
    const { data: stores } = await supabase
      .from("stores")
      .select("slug, updated_at")
      .order("created_at", { ascending: true });

    const storePages: MetadataRoute.Sitemap = (stores || []).map((store) => ({
      url: `${baseUrl}/${store.slug}`,
      lastModified: store.updated_at ? new Date(store.updated_at) : new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

    return [...staticPages, ...storePages];
  } catch (error) {
    console.error("Error generating sitemap:", error);
    return staticPages;
  }
}
