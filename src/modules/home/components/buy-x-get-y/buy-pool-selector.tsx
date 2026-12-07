"use client"

import React from "react"
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Plus,
  RotateCcw,
  Truck,
  X,
} from "lucide-react"
import { formatPrice } from "@lib/util/money"
import { toBengaliDigits } from "@lib/util/combo-helpers"
import { FALLBACK_HONEY_IMAGE, optimizeCloudinaryUrl } from "@lib/util/media-helpers"
import { HoneyProductItem } from "@modules/products/components/honey-product-card"
import { getGridClassForTotal } from "./buy-get-showcase-cards"

type BuyPoolSelectorProps = {
  buyItems: HoneyProductItem[]
  selectedBuyItems: HoneyProductItem[]
  activeRewardList: HoneyProductItem[]
  safeBuyQty: number
  totalCards: number
  isReady: boolean
  remaining: number
  isFreeReward: boolean
  rewardBadgeText: string
  getRewardFinalUnitPrice: (unitPrice: number) => number
  freeShippingProductIds: string[]
  hasGlobalFreeShipping?: boolean
  railRef: React.RefObject<HTMLDivElement | null>
  canScrollLeft: boolean
  canScrollRight: boolean
  onResetSelection: () => void
  onRemoveSlot: (slotIdx: number) => void
  onToggleProduct: (prod: HoneyProductItem) => void
  onScrollRail: (dir: "left" | "right") => void
}

export default function BuyPoolSelector({
  buyItems,
  selectedBuyItems,
  activeRewardList,
  safeBuyQty,
  totalCards,
  isReady,
  remaining,
  isFreeReward,
  rewardBadgeText,
  getRewardFinalUnitPrice,
  freeShippingProductIds,
  hasGlobalFreeShipping = false,
  railRef,
  canScrollLeft,
  canScrollRight,
  onResetSelection,
  onRemoveSlot,
  onToggleProduct,
  onScrollRail,
}: BuyPoolSelectorProps) {
  const isFreeShipProduct = (id: string) =>
    hasGlobalFreeShipping || freeShippingProductIds.includes(id)

  return (
    <div className="space-y-3.5">
      {/* Top Tray: Buy Slots + Reward Card */}
      <div className="rounded-xl sm:rounded-2xl bg-[#FBFBFA] dark:bg-zinc-950/60 border border-emerald-200/70 dark:border-zinc-800 p-2.5 sm:p-3.5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] sm:text-xs font-bold text-zinc-700 dark:text-zinc-300">
            পছন্দের {toBengaliDigits(safeBuyQty)}টি বাছুন: ({toBengaliDigits(selectedBuyItems.length)}/
            {toBengaliDigits(safeBuyQty)})
          </span>
          <div className="flex items-center gap-2.5">
            {isReady ? (
              <span className="text-[11px] sm:text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                অফার আনলক হয়েছে!
              </span>
            ) : (
              <span className="text-[11px] sm:text-xs font-semibold text-amber-600 dark:text-amber-400">
                আরও {toBengaliDigits(remaining)}টি বাছুন
              </span>
            )}
            {selectedBuyItems.length > 0 && (
              <button
                type="button"
                onClick={onResetSelection}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-500 hover:text-red-500 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>রিসেট</span>
              </button>
            )}
          </div>
        </div>

        <div className={`grid gap-2 ${getGridClassForTotal(totalCards)}`}>
          {Array.from({ length: safeBuyQty }).map((_, slotIdx) => {
            const jar = selectedBuyItems[slotIdx]
            return (
              <div
                key={`bxgy-slot-${slotIdx}`}
                className={`relative flex items-center gap-2 p-2 rounded-xl transition-all ${
                  jar
                    ? "bg-white dark:bg-zinc-900 border border-amber-400 dark:border-amber-500/70 shadow-2xs"
                    : "bg-zinc-100/70 dark:bg-zinc-900/40 border border-dashed border-zinc-300 dark:border-zinc-700 text-zinc-400"
                }`}
              >
                {jar ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onRemoveSlot(slotIdx)}
                      aria-label={`Remove ${jar.title}`}
                      className="absolute -top-1.5 -right-1.5 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-xs cursor-pointer z-10"
                    >
                      <X className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                    </button>
                    <div className="w-9 h-9 rounded-md bg-zinc-50 dark:bg-[#f4f4f5] p-0.5 shrink-0 overflow-hidden">
                      <img
                        src={optimizeCloudinaryUrl(jar.thumbnail || FALLBACK_HONEY_IMAGE, 160)}
                        alt={jar.title}
                        className="w-full h-full object-contain mix-blend-multiply"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold text-zinc-900 dark:text-zinc-100 truncate">
                        {jar.title}
                      </p>
                      <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-400">
                        {formatPrice(jar.price)}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="w-full py-1.5 flex items-center justify-center gap-1">
                    <Plus className="w-3 h-3 shrink-0" />
                    <span className="text-[10px] sm:text-xs font-semibold">
                      পণ্য #{toBengaliDigits(slotIdx + 1)}
                    </span>
                  </div>
                )}
              </div>
            )
          })}

          {activeRewardList.map((reward, rIdx) => {
            const origPrice = reward.price || reward.regularPrice || 0
            const discountedPrice = getRewardFinalUnitPrice(origPrice)
            return (
              <div
                key={`bxgy-reward-slot-${reward.id}-${rIdx}`}
                className={`relative flex items-center gap-2 p-2 rounded-xl border-2 ${
                  isFreeReward
                    ? "bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-500"
                    : "bg-amber-50/80 dark:bg-amber-950/30 border-amber-500"
                }`}
              >
                <span
                  className={`absolute -top-2 right-2 px-1.5 py-0.5 rounded-full text-[9px] font-black text-white shadow-2xs ${
                    isFreeReward ? "bg-emerald-600" : "bg-[#D9531E]"
                  }`}
                >
                  {rewardBadgeText}
                </span>
                <div className="w-9 h-9 rounded-md bg-white dark:bg-[#f4f4f5] p-0.5 shrink-0 overflow-hidden">
                  <img
                    src={optimizeCloudinaryUrl(reward.thumbnail || FALLBACK_HONEY_IMAGE, 160)}
                    alt={reward.title}
                    className="w-full h-full object-contain mix-blend-multiply"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold text-zinc-900 dark:text-zinc-100 truncate">
                    {reward.title}
                  </p>
                  <div className="flex items-center gap-1">
                    <span
                      className={`text-[10px] font-black ${
                        isFreeReward
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-[#D9531E] dark:text-amber-400"
                      }`}
                    >
                      {isFreeReward ? "ফ্রি (৳০)" : formatPrice(discountedPrice)}
                    </span>
                    <span className="text-[9px] text-zinc-400 line-through">
                      {formatPrice(origPrice)}
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* 1-Row Horizontal Buy Picker */}
      <div className="relative">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] sm:text-xs font-bold text-zinc-600 dark:text-zinc-400">
            নিচ থেকে {toBengaliDigits(safeBuyQty)}টি মধু বাছাই করুন:
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onScrollRail("left")}
              disabled={!canScrollLeft}
              aria-label="Scroll products left"
              className={`w-7 h-7 rounded-full flex items-center justify-center border transition-all ${
                canScrollLeft
                  ? "bg-emerald-600 hover:bg-emerald-700 border-emerald-600 text-white cursor-pointer"
                  : "bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-400 cursor-not-allowed opacity-60"
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onScrollRail("right")}
              disabled={!canScrollRight}
              aria-label="Scroll products right"
              className={`w-7 h-7 rounded-full flex items-center justify-center border transition-all ${
                canScrollRight
                  ? "bg-emerald-600 hover:bg-emerald-700 border-emerald-600 text-white cursor-pointer"
                  : "bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-400 cursor-not-allowed opacity-60"
              }`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={railRef}
          className="flex flex-nowrap items-stretch gap-2.5 overflow-x-auto scroll-smooth scrollbar-none no-scrollbar pb-1"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            WebkitOverflowScrolling: "touch",
          }}
        >
          {buyItems.map((prod) => {
            const isSelected = selectedBuyItems.some((j) => j.id === prod.id)
            const isLockedOut = !isSelected && isReady
            const showFreeShip = isFreeShipProduct(prod.id)

            return (
              <div
                key={`bxgy-pick-${prod.id}`}
                onClick={() => {
                  if (!isLockedOut) onToggleProduct(prod)
                }}
                className={`group relative w-[124px] sm:w-[140px] shrink-0 rounded-xl p-2 border transition-all flex flex-col ${
                  isSelected
                    ? "bg-emerald-50/70 dark:bg-zinc-800 border-emerald-500 ring-1 ring-emerald-400/50 cursor-pointer"
                    : isLockedOut
                    ? "bg-zinc-50/70 dark:bg-zinc-900/50 border-zinc-200/70 dark:border-zinc-800 opacity-65 cursor-not-allowed"
                    : "bg-[#FBFBFA] dark:bg-zinc-900 border-zinc-200/90 dark:border-zinc-800 hover:border-emerald-400 cursor-pointer"
                }`}
              >
                {showFreeShip && !isSelected && (
                  <span className="absolute top-1.5 left-1.5 z-10 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-sky-100 text-sky-800 border border-sky-200">
                    <Truck className="w-2.5 h-2.5" />
                    ফ্রি
                  </span>
                )}
                {isSelected && (
                  <span className="absolute top-1.5 right-1.5 z-10 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
                <div className="w-full h-[72px] sm:h-[82px] mb-1.5 rounded-lg bg-white dark:bg-[#f4f4f5] p-1.5 flex items-center justify-center border border-zinc-100 dark:border-zinc-700/50 shrink-0 overflow-hidden">
                  <img
                    src={optimizeCloudinaryUrl(prod.thumbnail || FALLBACK_HONEY_IMAGE, 240)}
                    alt={prod.title}
                    loading="lazy"
                    className="w-full h-full object-contain mix-blend-multiply"
                  />
                </div>
                <div className="flex flex-col flex-1">
                  <h4 className="text-[11px] font-bold text-zinc-900 dark:text-zinc-100 line-clamp-1">
                    {prod.title}
                  </h4>
                  <span className="text-[9px] text-zinc-500 truncate mt-0.5">
                    {prod.weight || "১ কেজি"}
                  </span>
                  <span className="text-xs font-black text-emerald-700 dark:text-emerald-400 mt-0.5">
                    {formatPrice(prod.price)}
                  </span>
                  <button
                    type="button"
                    disabled={isLockedOut}
                    onClick={(e) => {
                      e.stopPropagation()
                      if (!isLockedOut) onToggleProduct(prod)
                    }}
                    className="mt-auto pt-1.5 w-full"
                  >
                    <div
                      className={`w-full py-1 px-2 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 transition-colors ${
                        isSelected
                          ? "bg-emerald-600 text-white"
                          : isLockedOut
                          ? "bg-zinc-200 dark:bg-zinc-800 text-zinc-400"
                          : "bg-emerald-600/10 dark:bg-emerald-500/15 group-hover:bg-emerald-600 text-emerald-800 dark:text-emerald-300 group-hover:text-white"
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>নির্বাচিত</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3 h-3" />
                          <span>বাছাই করুন</span>
                        </>
                      )}
                    </div>
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
