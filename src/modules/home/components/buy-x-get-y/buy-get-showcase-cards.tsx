"use client"

import React from "react"
import { Gift, Plus, Truck } from "lucide-react"
import { formatPrice } from "@lib/util/money"
import { toBengaliDigits } from "@lib/util/combo-helpers"
import { FALLBACK_HONEY_IMAGE, optimizeCloudinaryUrl } from "@lib/util/media-helpers"
import { HoneyProductItem } from "@modules/products/components/honey-product-card"

type BuyGetShowcaseCardsProps = {
  fixedBuyList: HoneyProductItem[]
  activeRewardList: HoneyProductItem[]
  safeBuyQty: number
  totalCards: number
  isFreeReward: boolean
  rewardBadgeText: string
  getRewardFinalUnitPrice: (unitPrice: number) => number
  freeShippingProductIds: string[]
  hasGlobalFreeShipping?: boolean
}

export function getGridClassForTotal(totalCards: number): string {
  if (totalCards <= 2) return "grid-cols-1 sm:grid-cols-2 max-w-2xl mx-auto"
  if (totalCards === 3) return "grid-cols-1 sm:grid-cols-3"
  if (totalCards === 4) return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
  if (totalCards === 5) return "grid-cols-1 sm:grid-cols-3 lg:grid-cols-5"
  return "grid-cols-1 sm:grid-cols-3 lg:grid-cols-6"
}

export default function BuyGetShowcaseCards({
  fixedBuyList,
  activeRewardList,
  safeBuyQty,
  totalCards,
  isFreeReward,
  rewardBadgeText,
  getRewardFinalUnitPrice,
  freeShippingProductIds,
  hasGlobalFreeShipping = false,
}: BuyGetShowcaseCardsProps) {
  const isFreeShipProduct = (id: string) =>
    hasGlobalFreeShipping || freeShippingProductIds.includes(id)

  return (
    <div className={`grid gap-3.5 sm:gap-3 relative ${getGridClassForTotal(totalCards)}`}>
      {fixedBuyList.map((prod, idx) => {
        const showFreeShip = isFreeShipProduct(prod.id)
        return (
          <div
            key={`bxgy-buy-${prod.id}-${idx}`}
            className="relative flex flex-row sm:flex-col items-center sm:items-stretch gap-3 sm:gap-0 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-[#FBFBFA] dark:bg-zinc-800/70 border border-zinc-200/90 dark:border-zinc-700/80 hover:border-amber-400 dark:hover:border-amber-500/60 transition-all"
          >
            {idx > 0 && (
              <>
                <div className="flex sm:hidden absolute -top-3 left-1/2 -translate-x-1/2 z-20 w-5 h-5 rounded-full bg-amber-500 text-white items-center justify-center shadow-xs border border-white dark:border-zinc-900 pointer-events-none">
                  <Plus className="w-3 h-3 stroke-[3]" />
                </div>
                <div className="hidden lg:flex absolute -left-3.5 top-1/2 -translate-y-1/2 z-20 w-5 h-5 rounded-full bg-amber-500 text-white items-center justify-center shadow-xs border border-white dark:border-zinc-900 pointer-events-none">
                  <Plus className="w-3 h-3 stroke-[3]" />
                </div>
              </>
            )}

            <div className="relative w-20 h-20 sm:w-full sm:h-32 shrink-0 rounded-xl bg-white dark:bg-[#f4f4f5] p-1.5 sm:pt-7 sm:pb-2.5 sm:px-3 flex items-center justify-center border border-zinc-100 dark:border-zinc-700/50 sm:mb-2.5 overflow-hidden">
              <span className="hidden sm:inline-flex items-center absolute top-2 left-2 z-10 text-[10px] font-bold text-amber-900 bg-amber-100/95 border border-amber-200/80 dark:text-amber-300 dark:bg-zinc-900/90 dark:border-amber-500/40 px-2 py-0.5 rounded-md shadow-2xs">
                পণ্য #{toBengaliDigits(idx + 1)}
              </span>
              {showFreeShip && (
                <span className="hidden sm:inline-flex items-center gap-0.5 absolute top-2 right-2 z-10 text-[9px] font-bold text-sky-900 bg-sky-100/95 border border-sky-200 px-1.5 py-0.5 rounded-full shadow-2xs">
                  <Truck className="w-2.5 h-2.5" />
                  ফ্রি
                </span>
              )}
              <img
                src={optimizeCloudinaryUrl(prod.thumbnail || FALLBACK_HONEY_IMAGE, 280)}
                alt={prod.title}
                loading="lazy"
                className="w-full h-full object-contain mix-blend-multiply"
              />
            </div>

            <div className="min-w-0 flex-1 flex flex-col justify-center sm:justify-start">
              <div className="flex sm:hidden items-center gap-1.5 mb-1 flex-wrap">
                <span className="inline-flex items-center text-[10px] font-bold text-amber-800 bg-amber-100/90 border border-amber-200/70 dark:text-amber-300 dark:bg-amber-500/15 dark:border-amber-500/30 px-2 py-0.5 rounded-md">
                  পণ্য #{toBengaliDigits(idx + 1)}
                </span>
                {showFreeShip && (
                  <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-sky-800 bg-sky-100/90 border border-sky-200 px-1.5 py-0.5 rounded-full">
                    <Truck className="w-2.5 h-2.5" />
                    ফ্রি ডেলিভারি
                  </span>
                )}
              </div>
              <h4 className="text-[13px] font-extrabold text-zinc-900 dark:text-zinc-100 line-clamp-2 sm:line-clamp-1 leading-snug">
                {prod.title}
              </h4>
              <div className="flex items-center justify-between gap-2 mt-1 sm:mt-auto sm:pt-1.5">
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium whitespace-nowrap">
                  {prod.weight || "১ কেজি"}
                </span>
                <span className="text-[13px] sm:text-sm font-black text-zinc-900 dark:text-zinc-100 whitespace-nowrap">
                  {formatPrice(prod.price)}
                </span>
              </div>
            </div>
          </div>
        )
      })}

      {activeRewardList.map((reward, rIdx) => {
        const origPrice = reward.price || reward.regularPrice || 0
        const discountedPrice = getRewardFinalUnitPrice(origPrice)
        const itemPosition = safeBuyQty + rIdx + 1

        return (
          <div
            key={`bxgy-get-${reward.id}-${rIdx}`}
            className={`relative flex flex-row sm:flex-col items-center sm:items-stretch gap-3 sm:gap-0 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl transition-all shadow-sm ${
              isFreeReward
                ? "bg-gradient-to-b from-emerald-50/90 via-white to-emerald-50/40 dark:from-emerald-950/40 dark:via-zinc-900/95 dark:to-zinc-900 border-2 border-emerald-500 dark:border-emerald-500/90"
                : "bg-gradient-to-b from-amber-50/90 via-white to-amber-50/40 dark:from-amber-950/40 dark:via-zinc-900/95 dark:to-zinc-900 border-2 border-amber-500 dark:border-amber-500/90"
            }`}
          >
            <div
              className={`flex sm:hidden absolute -top-3 left-1/2 -translate-x-1/2 z-20 w-6 h-6 rounded-full text-white items-center justify-center shadow-sm border-2 border-white dark:border-zinc-900 pointer-events-none ${
                isFreeReward ? "bg-emerald-600" : "bg-amber-500"
              }`}
            >
              <Gift className="w-3 h-3" />
            </div>
            <div
              className={`hidden lg:flex absolute -left-3.5 top-1/2 -translate-y-1/2 z-20 w-6 h-6 rounded-full text-white items-center justify-center shadow-sm border-2 border-white dark:border-zinc-900 pointer-events-none ${
                isFreeReward ? "bg-emerald-600" : "bg-amber-500"
              }`}
            >
              <Gift className="w-3 h-3" />
            </div>

            <div className="relative w-20 h-20 sm:w-full sm:h-32 shrink-0 rounded-xl bg-white dark:bg-[#f4f4f5] p-1.5 sm:pt-7 sm:pb-2.5 sm:px-3 flex items-center justify-center border border-emerald-100 dark:border-zinc-700/50 sm:mb-2.5 overflow-hidden">
              <span
                className={`hidden sm:inline-flex items-center absolute top-2 left-2 z-10 text-[10px] font-bold px-2 py-0.5 rounded-md border shadow-2xs ${
                  isFreeReward
                    ? "text-emerald-900 bg-emerald-100/95 border-emerald-200/80 dark:text-emerald-300 dark:bg-zinc-900/90 dark:border-emerald-500/40"
                    : "text-amber-900 bg-amber-100/95 border-amber-200/80 dark:text-amber-300 dark:bg-zinc-900/90 dark:border-amber-500/40"
                }`}
              >
                পণ্য #{toBengaliDigits(itemPosition)}
              </span>
              <span
                className={`hidden sm:inline-flex items-center absolute top-2 right-2 z-10 text-[10px] font-black text-white px-2 py-0.5 rounded-full shadow-2xs ${
                  isFreeReward ? "bg-emerald-600" : "bg-[#D9531E]"
                }`}
              >
                {rewardBadgeText}
              </span>
              <img
                src={optimizeCloudinaryUrl(reward.thumbnail || FALLBACK_HONEY_IMAGE, 280)}
                alt={reward.title}
                loading="lazy"
                className="w-full h-full object-contain mix-blend-multiply"
              />
            </div>

            <div className="min-w-0 flex-1 flex flex-col justify-center sm:justify-start">
              <div className="flex sm:hidden items-center gap-1.5 mb-1 flex-wrap">
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${
                    isFreeReward
                      ? "text-emerald-800 bg-emerald-100/90 border-emerald-200/70 dark:text-emerald-300 dark:bg-emerald-500/15 dark:border-emerald-500/30"
                      : "text-amber-800 bg-amber-100/90 border-amber-200/70 dark:text-amber-300 dark:bg-amber-500/15 dark:border-amber-500/30"
                  }`}
                >
                  পণ্য #{toBengaliDigits(itemPosition)}
                </span>
                <span
                  className={`text-[10px] font-black text-white px-2 py-0.5 rounded-full shadow-2xs ${
                    isFreeReward ? "bg-emerald-600" : "bg-[#D9531E]"
                  }`}
                >
                  {rewardBadgeText}
                </span>
              </div>

              <h4 className="text-[13px] font-extrabold text-zinc-900 dark:text-zinc-100 line-clamp-2 sm:line-clamp-1 leading-snug">
                {reward.title}
              </h4>
              <div className="flex items-center justify-between gap-2 mt-1 sm:mt-auto sm:pt-1.5">
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium whitespace-nowrap">
                  {reward.weight || "১ কেজি"}
                </span>
                <div className="flex items-baseline gap-1.5 flex-wrap justify-end">
                  {isFreeReward ? (
                    <>
                      <span className="text-sm sm:text-base font-black text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                        ফ্রি! (৳০)
                      </span>
                      <span className="text-[11px] text-zinc-400 dark:text-zinc-400 line-through font-semibold whitespace-nowrap">
                        {formatPrice(origPrice)}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-[13px] sm:text-sm font-black text-[#D9531E] dark:text-amber-400 whitespace-nowrap">
                        {formatPrice(discountedPrice)}
                      </span>
                      <span className="text-[11px] text-zinc-400 dark:text-zinc-400 line-through font-semibold whitespace-nowrap">
                        {formatPrice(origPrice)}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
