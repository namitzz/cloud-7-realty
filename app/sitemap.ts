import { getAllProperties } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import { MetadataRoute } from "next";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const properties = await getAllProperties();
  const paths = [
    "/",
    "/properties/",
    "/areas/",
    "/about/",
    "/contact/",
    ...properties.map((p) => `/properties/${p.slug}/`),
  ];

  return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}
