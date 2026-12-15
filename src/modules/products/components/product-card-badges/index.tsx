import { toBengaliDigits } from "@lib/util/money"

type ProductCardBadgesProps = {
  badge?: string | null
  discountPercent?: number | string | null
}

/**
 * Shared top-corner badges for product cards with collision-safe mobile layout.
 */
export default function ProductCardBadges({
  badge,
  discountPercent,
}: ProductCardBadgesProps) {
  const numericDiscount =
    discountPercent !== null && discountPercent !== undefined
      ? Math.round(Number(discountPercent))
      : 0
  const showDiscount = Number.isFinite(numericDiscount) && numericDiscount > 0
  const leftLabel = (badge && badge.trim()) || "সেরা বিক্রিত"

  return (
    <div className="pointer-events-none absolute inset-x-2 top-2 z-10 flex items-start justify-between gap-1">
      <span className="min-w-0 truncate px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-white bg-[#ea580c] rounded-[3px] shadow-2xs select-none">
        {leftLabel}
      </span>

      {showDiscount && (
        <span className="shrink-0 whitespace-nowrap px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-white bg-[#00a651] rounded-[3px] shadow-2xs select-none">
          {toBengaliDigits(numericDiscount)}% ছাড়
        </span>
      )}
    </div>
  )
}
