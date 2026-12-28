import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default (): MetadataRoute.Sitemap => [{ url: SITE }, { url: `${SITE}/credits` }];
