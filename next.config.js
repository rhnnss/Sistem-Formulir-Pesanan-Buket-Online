/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  compress: true,
  reactStrictMode: false,
  output: "standalone",
  httpAgentOptions: {
    keepAlive: true,
  },
  trailingSlash: false,
  // Improve dev server stability
  onDemandEntries: {
    // Keep pages in memory for 60s after navigation
    maxInactiveAge: 60 * 1000,
    // Keep 5 pages in memory
    pagesBufferLength: 5,
  },
  images: {
    remotePatterns: [
      // Supabase Storage — matches any Supabase project (public + signed URLs)
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/**",
      },
      {
        protocol: "https",
        hostname: "nirael.vercel.app",
      },
      // Google Drive (catalog previews)
      {
        protocol: "https",
        hostname: "drive.google.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
    // Serve modern formats (WebP/AVIF) automatically
    formats: ["image/avif", "image/webp"],
    // Cache optimized images for 7 days
    minimumCacheTTL: 60 * 60 * 24 * 7,
  },
  // Faster refresh on file changes
  experimental: {
    // Optimize package imports (reduces build time)
    optimizePackageImports: [
      "@nextui-org/react",
      "lucide-react",
      "framer-motion",
    ],
  },
};

export default nextConfig;
