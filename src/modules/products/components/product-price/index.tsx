import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import { formatPrice, formatSize } from "@lib/util/money"

export default function ProductPrice({
  product,
  variant,
}: {
  product: HttpTypes.StoreProduct
  variant?: HttpTypes.StoreProductVariant
}) {
  const { cheapestPrice, variantPrice } = getProductPrice({
    product,
    variantId: variant?.id,
  })

  const selectedPrice = variant ? variantPrice : cheapestPrice

  if (!selectedPrice) {
    return (
      <div className="block w-32 h-9 bg-gray-100 animate-pulse rounded-lg" />
    )
  }

  const isSale =
    selectedPrice.price_type === "sale" ||
    selectedPrice.original_price_number > selectedPrice.calculated_price_number

  const savedAmount = Math.max(
    selectedPrice.original_price_number - selectedPrice.calculated_price_number,
    0
  )

  return (
    <div
      className="flex min-w-0 items-center gap-1.5 sm:gap-3"
      data-testid="price-container"
    >
      <div className="flex min-w-0 shrink items-baseline gap-1.5 sm:gap-3">
        <span
          className="shrink-0 text-xl font-black tracking-tight text-amber-600 dark:text-amber-400 sm:text-3xl"
          data-testid="product-price"
          data-value={selectedPrice.calculated_price_number}
        >
          {selectedPrice.calculated_price}
        </span>

        {isSale && (
          <span
            className="shrink-0 text-xs font-medium text-zinc-400 line-through dark:text-zinc-500 sm:text-lg"
            data-testid="original-product-price"
            data-value={selectedPrice.original_price_number}
          >
            {selectedPrice.original_price}
          </span>
        )}
      </div>

      {isSale && (
        <div className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 sm:gap-1.5 sm:px-2.5 sm:text-xs">
          <span>{formatPrice(savedAmount)} সাশ্রয়</span>
          <span>
            ({formatSize(String(selectedPrice.percentage_diff))}% ছাড়)
          </span>
        </div>
      )}
    </div>
  )
}
