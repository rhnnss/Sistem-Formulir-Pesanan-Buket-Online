import { Metadata } from "next";

interface SiteMetadata {
  title: string;
  description: string;
  image?: string;
  url?: string;
  noIndex?: boolean;
}

const defaultSiteConfig = {
  name: "Bouquet Super App",
  description:
    "Platform order buket online dengan form generator untuk seller. Kelola pesanan buket dengan mudah dan efisien.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://bouquetsuperapp.com",
  image: "/og-image.png",
};

export function generateMetadata({
  title,
  description,
  image,
  url,
  noIndex = false,
}: SiteMetadata): Metadata {
  // Use '|' as the preferred modern separator for page titles
  const fullTitle = title
    ? `${title} | ${defaultSiteConfig.name}`
    : defaultSiteConfig.name;

  const imageUrl = image
    ? `${defaultSiteConfig.url}${image}`
    : `${defaultSiteConfig.url}${defaultSiteConfig.image}`;
  const pageUrl = url
    ? `${defaultSiteConfig.url}${url}`
    : defaultSiteConfig.url;

  return {
    title: fullTitle,
    description,
    robots: {
      index: !noIndex,
      follow: !noIndex,
      googleBot: {
        index: !noIndex,
        follow: !noIndex,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: {
      type: "website",
      locale: "id_ID",
      url: pageUrl,
      title: fullTitle,
      description,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: title || defaultSiteConfig.name,
        },
      ],
      siteName: defaultSiteConfig.name,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [imageUrl],
    },
    ...(noIndex && {
      other: {
        "X-Robots-Tag": "noindex, nofollow",
      },
    }),
  };
}

/**
 * Generate metadata for store pages (dynamic)
 */
export function generateStoreMetadata(
  storeName: string,
  storeDescription: string | null,
  storeSlug: string,
  storeLogo?: string | null,
): Metadata {
  const title = storeName || "Toko Buket";
  const description =
    storeDescription || `Lihat katalog dan pesan buket dari ${storeName}`;
  const image = storeLogo || defaultSiteConfig.image;

  return generateMetadata({
    title,
    description,
    image: image.startsWith("http") ? image : image,
    url: `/${storeSlug}`,
  });
}

/**
 * Generate metadata for order form pages (should be noindex)
 */
export function generateOrderFormMetadata(storeName: string = ""): Metadata {
  return generateMetadata({
    title: storeName ? `Form Pesanan | ${storeName}` : "Form Pesanan",
    description: "Isi formulir pemesanan buket Anda",
  });
}

/**
 * Generate metadata for admin pages (should be noindex)
 */
export function generateAdminMetadata(
  pageTitle: string = "",
  storeName: string = "",
): Metadata {
  let title = "Admin Dashboard";

  if (pageTitle && storeName) {
    title = `${pageTitle} | ${storeName} | Admin`;
  } else if (pageTitle) {
    title = `${pageTitle} | Admin`;
  } else if (storeName) {
    title = `${storeName} | Admin`;
  }

  return generateMetadata({
    title,
    description: "Dashboard admin untuk mengelola toko",
  });
}

/**
 * Generate metadata for admin dashboard
 */
export function generateAdminDashboardMetadata(
  storeName: string = "",
): Metadata {
  return generateAdminMetadata("", storeName);
}

/**
 * Generate metadata for admin orders pages
 */
export function generateAdminOrdersMetadata(storeName: string = ""): Metadata {
  return generateAdminMetadata("Daftar Pesanan", storeName);
}

/**
 * Generate metadata for admin order detail page
 */
export function generateAdminOrderDetailMetadata(
  orderId: string = "",
  storeName: string = "",
): Metadata {
  return generateAdminMetadata(
    orderId ? `Pesanan #${orderId}` : "Detail Pesanan",
    storeName,
  );
}

/**
 * Generate metadata for admin settings pages
 */
export function generateAdminSettingsMetadata(
  storeName: string = "",
): Metadata {
  return generateAdminMetadata("Pengaturan", storeName);
}

/**
 * Generate metadata for admin profile settings
 */
export function generateAdminProfileMetadata(storeName: string = ""): Metadata {
  return generateAdminMetadata("Profil", storeName);
}

/**
 * Generate metadata for admin store profile settings
 */
export function generateAdminStoreProfileMetadata(
  storeName: string = "",
): Metadata {
  return generateAdminMetadata("Profil Toko", storeName);
}

/**
 * Generate metadata for admin product catalog
 */
export function generateAdminCatalogMetadata(storeName: string = ""): Metadata {
  return generateAdminMetadata("Katalog Produk", storeName);
}

/**
 * Generate metadata for admin payment methods
 */
export function generateAdminPaymentMethodsMetadata(
  storeName: string = "",
): Metadata {
  return generateAdminMetadata("Metode Pembayaran", storeName);
}

/**
 * Generate metadata for admin create form page
 */
export function generateAdminCreateFormMetadata(
  storeName: string = "",
): Metadata {
  return generateAdminMetadata("Buat Form Pesanan", storeName);
}

/**
 * Generate metadata for admin order list
 */
export function generateAdminOrderListMetadata(
  storeName: string = "",
): Metadata {
  return generateAdminMetadata("Daftar Pesanan", storeName);
}

/**
 * Generate metadata for admin search page
 */
export function generateAdminSearchMetadata(storeName: string = ""): Metadata {
  return generateAdminMetadata("Pencarian Pesanan", storeName);
}

/**
 * Generate metadata for admin invoice page
 */
export function generateAdminInvoiceMetadata(storeName: string = ""): Metadata {
  return generateAdminMetadata("Invoice", storeName);
}

/**
 * Generate metadata for create store page
 */
export function generateCreateStoreMetadata(): Metadata {
  return generateMetadata({
    title: "Buat Toko",
    description: "Buat toko buket baru",
  });
}

/**
 * Generate metadata for auth pages (should be noindex)
 */
export function generateAuthMetadata(
  title: string,
  description?: string,
): Metadata {
  return generateMetadata({
    title,
    description: description || "Halaman autentikasi",
  });
}

/**
 * Generate structured data for Local Business (Store)
 */
export function generateStoreStructuredData({
  name,
  description,
  logo,
  phone,
  address,
  googleMapsUrl,
  slug,
}: {
  name: string;
  description?: string | null;
  logo?: string | null;
  phone?: string | null;
  address?: string | null;
  googleMapsUrl?: string | null;
  slug: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name,
    description: description || `Toko buket ${name}`,
    url: `${defaultSiteConfig.url}/${slug}`,
    telephone: phone,
    address: address
      ? {
          "@type": "PostalAddress",
          streetAddress: address,
        }
      : undefined,
    hasMap: googleMapsUrl,
    image: logo,
  };
}

/**
 * Generate structured data for Web Site
 */
export function generateWebSiteStructuredData() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: defaultSiteConfig.name,
    description: defaultSiteConfig.description,
    url: defaultSiteConfig.url,
    potentialAction: {
      "@type": "SearchAction",
      target: `${defaultSiteConfig.url}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}
