import type { MetadataRoute } from "next";
import { person } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: person.url }, { url: `${person.url}/facts` }];
}
