import type { MetadataRoute } from "next"
import { getBaseURL } from "@lib/util/env"

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getBaseURL().replace(/\/+$/, "")

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/_next/",
          "/bd/cart",
          "/bd/checkout",
          "/bd/account",
          "/bd/order/",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
