export type SiteConfig = typeof siteConfig;

export const siteConfig = {
  name: "Bouquet Super App",
  description:
    "Platform order buket online dengan form generator untuk seller. Kelola pesanan buket dengan mudah dan efisien.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://bouquetsuperapp.com",
  version: "1.0.0",
  links: {
    support: "mailto:support@bouquetsuperapp.com",
  },
};
