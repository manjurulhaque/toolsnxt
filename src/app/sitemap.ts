import type { MetadataRoute } from "next"
import { LEGAL_LAST_MODIFIED_DATE, SITE_URL } from "@/lib/site"
import { indexableTools } from "@/lib/tools"

export const dynamic = "force-static"
export const revalidate = 86400

const legalLastModified = new Date(LEGAL_LAST_MODIFIED_DATE)

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: legalLastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: legalLastModified,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: legalLastModified,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/disclaimer`,
      lastModified: legalLastModified,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/cookies`,
      lastModified: legalLastModified,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: legalLastModified,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ]

  const toolPages: MetadataRoute.Sitemap = indexableTools.map((tool) => ({
    url: `${SITE_URL}${tool.href}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }))

  return [...staticPages, ...toolPages]
}
