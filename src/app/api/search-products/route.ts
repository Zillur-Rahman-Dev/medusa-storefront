import { NextResponse } from "next/server"
import { listProducts } from "@lib/data/products"
import { resolveHoneyProductImage } from "@lib/util/media-helpers"
import { CatalogProduct, CatalogVariant } from "@lib/util/catalog-sync"

// Cache on Cloudflare / Vercel Edge for 60s fresh + 5m stale-while-revalidate so Render gets near-zero load
export const revalidate = 60

export async function GET() {
  try {
    const { response } = await listProducts({
      pageParam: 0,
      queryParams: { limit: 100 },
      countryCode: "bd",
    })

    const slimProducts: CatalogProduct[] = response.products.map((p) => {
      let cheapestAmount = 0
      let cheapestOriginal: number | undefined

      const variants: CatalogVariant[] = (p.variants || []).map((v: any) => {
        const calcPrice = v.calculated_price
        const amt =
          typeof calcPrice?.calculated_amount === "number"
            ? calcPrice.calculated_amount
            : 0

        const origAmt =
          typeof calcPrice?.original_amount === "number"
            ? calcPrice.original_amount
            : 0

        const metaRegular = Number(
          v.metadata?.regular_price ||
            v.metadata?.original_price ||
            (p.metadata as Record<string, any>)?.regular_price ||
            (p.metadata as Record<string, any>)?.original_price ||
            0
        )

        const resolvedOriginal =
          origAmt > amt
            ? origAmt
            : metaRegular > amt
            ? metaRegular
            : undefined

        if (amt > 0 && (!cheapestAmount || amt < cheapestAmount)) {
          cheapestAmount = amt
          cheapestOriginal = resolvedOriginal
        }

        const manageInventory = Boolean(v.manage_inventory)
        const allowBackorder = Boolean(v.allow_backorder)
        const inventoryQuantity =
          typeof v.inventory_quantity === "number" ? v.inventory_quantity : null
        const inStock =
          !manageInventory ||
          allowBackorder ||
          (inventoryQuantity !== null && inventoryQuantity > 0)

        const variantThumb = resolveHoneyProductImage({
          thumbnail: v.thumbnail || p.thumbnail,
          images: v.images && v.images.length > 0 ? v.images : p.images,
          metadata: v.metadata || (p.metadata as Record<string, any> | null),
          handle: p.handle,
          title: p.title,
        })

        return {
          id: v.id,
          title: v.title || "",
          price: amt,
          originalPrice: resolvedOriginal,
          thumbnail: variantThumb,
          manageInventory,
          inventoryQuantity,
          allowBackorder,
          inStock,
        }
      })

      const productThumb = resolveHoneyProductImage({
        thumbnail: p.thumbnail,
        images: p.images,
        metadata: p.metadata as Record<string, any> | null,
        handle: p.handle,
        title: p.title,
      })

      return {
        id: p.id,
        title: p.title,
        handle: p.handle,
        thumbnail: productThumb,
        price: cheapestAmount,
        originalPrice: cheapestOriginal,
        weight:
          (p.metadata?.weight as string) ||
          (p.weight ? `${p.weight}g` : null) ||
          p.variants?.[0]?.title,
        categories: p.categories?.map((c) => c.name),
        variants,
      }
    })

    return NextResponse.json(
      { products: slimProducts, updatedAt: Date.now() },
      {
        headers: {
          "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=300",
        },
      }
    )
  } catch (error) {
    console.error("Failed to fetch search products:", error)
    return NextResponse.json(
      { products: [] },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    )
  }
}
