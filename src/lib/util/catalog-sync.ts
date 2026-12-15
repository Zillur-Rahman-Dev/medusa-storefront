export type CatalogVariant = {
  id: string
  title: string
  price: number
  originalPrice?: number
  thumbnail?: string | null
  manageInventory: boolean
  inventoryQuantity: number | null
  allowBackorder: boolean
  inStock: boolean
}

export type CatalogProduct = {
  id: string
  title: string
  handle: string
  thumbnail?: string | null
  price?: number
  originalPrice?: number
  weight?: string | null
  categories?: string[]
  variants: CatalogVariant[]
}

export const CATALOG_SYNC_QUERY_KEY = ["search-products"] as const

/**
 * Fetches slim product & variant catalog from `/api/search-products`
 * (cached on Cloudflare / Vercel Edge via `s-maxage=60, stale-while-revalidate=300`).
 */
export async function fetchCatalogProducts(): Promise<CatalogProduct[]> {
  const res = await fetch("/api/search-products", {
    method: "GET",
  })
  if (!res.ok) {
    throw new Error("Failed to fetch catalog")
  }
  const data = await res.json()
  return Array.isArray(data?.products) ? data.products : []
}

export function buildVariantCatalogLookup(products: CatalogProduct[]) {
  const byVariantId = new Map<
    string,
    { product: CatalogProduct; variant: CatalogVariant }
  >()
  const byHandle = new Map<string, CatalogProduct>()

  for (const product of products) {
    if (product.handle) {
      byHandle.set(product.handle, product)
    }
    if (Array.isArray(product.variants)) {
      for (const variant of product.variants) {
        if (variant?.id) {
          byVariantId.set(variant.id, { product, variant })
        }
      }
    }
  }

  return { byVariantId, byHandle }
}
