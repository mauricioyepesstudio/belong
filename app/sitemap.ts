import type { MetadataRoute } from "next";

// Public pages only, so search engines can find BELONG.
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/pricing", "/register", "/drop"].map((path) => ({ url: `https://www.belongasone.com${path}` }));
}
