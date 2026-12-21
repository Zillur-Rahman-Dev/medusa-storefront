import type { MetadataRoute } from "next"
import { getBaseURL } from "@lib/util/env"
import { listProducts } from "@lib/data/products"
import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"

// Refresh sitemap every 1 hour from cached catalog endpoints (minimal backend impact)
export const revalidate = 3600

const RESERVED_HANDLES = new Set([
  "home-settings",
  "home-layout",
  "site-settings",
  "site-config",
])

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getBaseURL().replace(/\/+$/, "")
  const now = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/bd`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/bd/store`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/bd/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/bd/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ]

  const [productsRes, categoriesRes, collectionsRes] =
    await Promise.allSettled([
      listProducts({
        countryCode: "bd",
        queryParams: {
          limit: 100,
          fields: "handle,updated_at",
        },
      }),
      listCategories(),
      listCollections({ limit: "100", fields: "handle,updated_at" }),
    ])

  const dynamicRoutes: MetadataRoute.Sitemap = []

  if (
    productsRes.status === "fulfilled" &&
    productsRes.value?.response?.products
  ) {
    for (const p of productsRes.value.response.products) {
      if (!p.handle) continue
      dynamicRoutes.push({
        url: `${baseUrl}/bd/products/${p.handle}`,
        lastModified: p.updated_at ? new Date(p.updated_at) : now,
        changeFrequency: "weekly",
        priority: 0.85,
      })
    }
  }

  if (categoriesRes.status === "fulfilled" && Array.isArray(categoriesRes.value)) {
    for (const c of categoriesRes.value) {
      if (!c.handle) continue
      dynamicRoutes.push({
        url: `${baseUrl}/bd/categories/${c.handle}`,
        lastModified: c.updated_at ? new Date(c.updated_at) : now,
        changeFrequency: "weekly",
        priority: 0.75,
      })
    }
  }

  if (
    collectionsRes.status === "fulfilled" &&
    Array.isArray(collectionsRes.value?.collections)
  ) {
    for (const col of collectionsRes.value.collections) {
      if (!col.handle || RESERVED_HANDLES.has(col.handle.toLowerCase())) {
        continue
      }
      dynamicRoutes.push({
        url: `${baseUrl}/bd/collections/${col.handle}`,
        lastModified: col.updated_at ? new Date(col.updated_at) : now,
        changeFrequency: "weekly",
        priority: 0.7,
      })
    }
  }

  return [...staticRoutes, ...dynamicRoutes]
}
