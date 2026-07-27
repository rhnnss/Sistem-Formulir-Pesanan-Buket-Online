import { NextRequest, NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/server";

/**
 * GET /api/media?path=<file_path>&bucket=<bucket>
 *
 * Proxy gambar dari Supabase Storage dengan URL yang stabil.
 *
 * Kenapa perlu proxy?
 * - Signed URL dari Supabase expire setiap 1 jam dan URL-nya berubah
 * - URL yang berubah tidak bisa di-cache oleh browser atau CDN
 * - Proxy URL ini stabil → browser cache 1 jam, CDN/Next.js cache 7 hari
 * - Next.js Image Optimization juga bisa cache dan serve WebP/AVIF
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const filePath = searchParams.get("path");
  const bucket = searchParams.get("bucket") ?? "order-media";

  if (!filePath) {
    return new NextResponse("Missing path", { status: 400 });
  }

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return new NextResponse("Server misconfiguration: missing service key", {
      status: 500,
    });
  }

  try {
    // Admin client agar bisa akses private bucket tanpa signed URL
    const supabase = await createAdminClient();

    const { data, error } = await supabase.storage
      .from(bucket)
      .download(filePath);

    if (error || !data) {
      return new NextResponse("Not found", { status: 404 });
    }

    const arrayBuffer = await data.arrayBuffer();
    const contentType = data.type || "image/webp";

    return new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        // Browser cache 1 jam, CDN/proxy cache 7 hari
        // stale-while-revalidate: serve cache dulu, refresh di background
        "Cache-Control":
          "public, max-age=3600, s-maxage=604800, stale-while-revalidate=86400",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return new NextResponse(`Internal Server Error: ${message}`, {
      status: 500,
    });
  }
}
