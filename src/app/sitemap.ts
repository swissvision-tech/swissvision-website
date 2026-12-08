import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

// The clinician page is deliberately absent.
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/book", "/privacy"].map((p) => ({ url: `${site.url}${p}` }));
}
