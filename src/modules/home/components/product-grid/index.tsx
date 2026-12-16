import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { ArrowRight } from "lucide-react"
import HoneyProductCard, {
  HoneyProductItem,
} from "@modules/products/components/honey-product-card"

export type ProductGridProps = {
  title?: string
  subtitle?: string
  products: HoneyProductItem[]
  viewAllHref?: string
  maxItems?: number
}

/**
 * Reusable responsive 2/3/5-column product grid matching "সম্পূর্ণ মধুর সমাহার / আপনার জন্য বিশেষ বাছাই".
 */
export default function ProductGrid({
  title = "আপনার জন্য বিশেষ বাছাই",
  subtitle = "সম্পূর্ণ মধুর সমাহার",
  products,
  viewAllHref = "/store",
  maxItems,
}: ProductGridProps) {
  if (!products || products.length === 0) {
    return null
  }

  const visibleProducts =
    maxItems && maxItems > 0 ? products.slice(0, maxItems) : products

  return (
    <section className="py-12 sm:py-16 bg-white dark:bg-zinc-950 transition-colors">
      <div className="content-container">
        <div className="flex items-end justify-between mb-8 pb-3 border-b border-zinc-200 dark:border-zinc-800">
          <div>
            {subtitle && (
              <div className="text-[11px] uppercase tracking-widest text-amber-600 dark:text-amber-400 font-bold mb-1 sm:mb-2.5">
                {subtitle}
              </div>
            )}
            <h2 className="text-xl sm:text-3xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">
              {title}
            </h2>
          </div>

          <LocalizedClientLink
            href={viewAllHref}
            className="inline-flex shrink-0 items-center gap-1.5 text-xs sm:text-sm font-bold text-amber-500 hover:text-amber-600 dark:text-amber-400 dark:hover:text-amber-300 uppercase tracking-wider transition-colors"
          >
            <span>সব দেখুন</span>
            <ArrowRight className="w-4 h-4" />
          </LocalizedClientLink>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-5 gap-3 sm:gap-4">
          {visibleProducts.map((prod) => (
            <HoneyProductCard key={prod.id} product={prod} />
          ))}
        </div>
      </div>
    </section>
  )
}
