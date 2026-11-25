export const SITE = {
  name: "What's On Gero",
  defaultTitle: "What's On Gero | Geraldton Events & Local Business Guide",
  defaultDescription:
    "Discover what's on in Geraldton, WA. Find local events, restaurants, attractions, community stories and businesses with What's On Gero.",
  author: "Tones By Jaimi",
  locale: "en_AU",
  ogImage: "/images/og/wo-geo-og-default.png",
  /** Logo for Google (Organization structured data): raster, at least 112×112. */
  logo: "/images/header-logo.png",
  social: {
    facebook: "https://www.facebook.com/whatsongero",
    instagram: "https://instagram.com/whats_on_gero",
  },
  // TODO: point at a real contact/report form once one exists.
  reportListingHref: "#",
  directoryPageSize: 24,
  /** Max listings in the home page "Featured Businesses" carousel. */
  homeFeaturedLimit: 8,
} as const;
