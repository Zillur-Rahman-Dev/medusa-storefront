"use client"

import React, { useState, useRef, useEffect } from "react"
import {
  Gift,
  CheckCircle2,
  ShoppingCart,
  Loader2,
  Plus,
  Check,
  X,
  Sparkles,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { formatPrice } from "@lib/util/money"
import { addComboItemsToCart } from "@lib/util/add-combo-to-cart"
import { toBengaliDigits } from "@lib/util/combo-helpers"
import { HoneyProductItem } from "@modules/products/components/honey-product-card"

export type BuyXGetYProps = {
  buyItems?: HoneyProductItem[]
  rewardItems?: HoneyProductItem[]
  buyQuantity?: number
  getQuantity?: number
  discountType?: "percentage" | "fixed"
  discountValue?: number
  title?: string
  subtitle?: string
  discountBadge?: string
  freeGiftNote?: string
  promoCode?: string
  isAutomatic?: boolean
}

const FALLBACK_IMAGE =
  "https://res.cloudinary.com/dqseoiw8p/image/upload/v1795881532/873ab9f0-00b1-4ed3-ae37-38574e22f6fc_imgi_25_3e07f559-54e0-48fc-853c-c0cb6a5a87f1.webp.webp"

function padToCount(pool: HoneyProductItem[], targetCount: number): HoneyProductItem[] {
  if (!pool || pool.length === 0) return []
  const result: HoneyProductItem[] = []
  for (let i = 0; i < targetCount; i++) {
    result.push(pool[i % pool.length])
  }
  return result
}

function getGridClassForTotal(totalCards: number): string {
  if (totalCards <= 2) return "grid-cols-1 sm:grid-cols-2 max-w-2xl mx-auto"
  if (totalCards === 3) return "grid-cols-1 sm:grid-cols-3"
  if (totalCards === 4) return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
  if (totalCards === 5) return "grid-cols-1 sm:grid-cols-3 lg:grid-cols-5"
  return "grid-cols-1 sm:grid-cols-3 lg:grid-cols-6"
}

export default function BuyXGetY({
  buyItems = [],
  rewardItems = [],
  buyQuantity = 2,
  getQuantity = 1,
  discountType = "percentage",
  discountValue = 100,
  title,
  subtitle,
  discountBadge,
  freeGiftNote,
  promoCode,
  isAutomatic = true,
}: BuyXGetYProps) {
  const safeBuyQty = Math.max(1, buyQuantity)
  const safeGetQty = Math.max(1, getQuantity)

  // Flexible selection mode triggers automatically when backend gives more Buy choices than buyQuantity
  const isSelectablePool = buyItems.length > safeBuyQty

  const [selectedBuyItems, setSelectedBuyItems] = useState<HoneyProductItem[]>([])
  const [isAdding, setIsAdding] = useState(false)
  const [isAdded, setIsAdded] = useState(false)

  const railRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const checkScroll = () => {
    const el = railRef.current
    if (!el) return
    setCanScrollLeft(el.scrollLeft > 8)
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8)
  }

  useEffect(() => {
    checkScroll()
    const el = railRef.current
    if (!el) return
    el.addEventListener("scroll", checkScroll, { passive: true })
    window.addEventListener("resize", checkScroll)
    return () => {
      el.removeEventListener("scroll", checkScroll)
      window.removeEventListener("resize", checkScroll)
    }
  }, [buyItems.length])

  if (!buyItems || buyItems.length === 0 || !rewardItems || rewardItems.length === 0) {
    return null
  }

  const isFreeReward = discountType === "percentage" && discountValue >= 100

  const rewardBadgeText = isFreeReward
    ? "সম্পূর্ণ ফ্রি!"
    : discountType === "percentage"
    ? `${toBengaliDigits(discountValue)}% ছাড়!`
    : `৳${toBengaliDigits(discountValue)} ছাড়!`

  const resolvedHeaderBadge =
    discountBadge && discountBadge.trim().length > 0
      ? discountBadge.trim()
      : isFreeReward
      ? `🎁 ${toBengaliDigits(safeBuyQty)}টি কিনলে ${toBengaliDigits(safeGetQty)}টি ফ্রি!`
      : discountType === "percentage"
      ? `🎁 ${toBengaliDigits(safeBuyQty)}টি কিনলে পরবর্তী পণ্যে ${toBengaliDigits(discountValue)}% ছাড়`
      : `🎁 ${toBengaliDigits(safeBuyQty)}টি কিনলে পরবর্তী পণ্যে ৳${toBengaliDigits(discountValue)} ছাড়`

  const resolvedTitle =
    title && title.trim().length > 0
      ? title.trim()
      : isFreeReward
      ? `${toBengaliDigits(safeBuyQty)}টি মধু কিনুন, ${toBengaliDigits(safeGetQty)}টি মধু ফ্রি পান!`
      : `${toBengaliDigits(safeBuyQty)}টি মধু কিনুন, বিশেষ ছাড়ে নিন আরও ${toBengaliDigits(safeGetQty)}টি!`

  const rewardNthLabel = toBengaliDigits(safeBuyQty + 1)
  const resolvedSubtitle =
    subtitle && subtitle.trim().length > 0
      ? subtitle.trim()
      : isFreeReward
      ? `${toBengaliDigits(safeBuyQty)}টি নির্ধারিত মধু একসাথে অর্ডার করলেই ${rewardNthLabel} নং মধুটি সম্পূর্ণ ফ্রি`
      : discountType === "percentage"
      ? `${toBengaliDigits(safeBuyQty)}টি মধু একসাথে নিলেই ${rewardNthLabel} নং পণ্যে পাচ্ছেন ${toBengaliDigits(discountValue)}% স্পেশাল ছাড়`
      : `${toBengaliDigits(safeBuyQty)}টি মধু একসাথে নিলেই ${rewardNthLabel} নং পণ্যে পাচ্ছেন ৳${toBengaliDigits(discountValue)} ছাড়`

  const fixedBuyList = !isSelectablePool ? padToCount(buyItems, safeBuyQty) : []
  const activeBuyList = isSelectablePool ? selectedBuyItems : fixedBuyList
  const activeRewardList = padToCount(rewardItems, safeGetQty)

  const isReady = activeBuyList.length === safeBuyQty
  const remaining = Math.max(0, safeBuyQty - activeBuyList.length)

  const getRewardFinalUnitPrice = (unitPrice: number) => {
    if (isFreeReward) return 0
    if (discountType === "percentage") {
      return Math.max(0, Math.round(unitPrice * (1 - discountValue / 100)))
    }
    return Math.max(0, unitPrice - discountValue)
  }

  // Price calculations
  const buySubtotal = activeBuyList.reduce(
    (sum, it) => sum + (it.price || it.regularPrice || 0),
    0
  )
  const rewardOriginalTotal = activeRewardList.reduce(
    (sum, it) => sum + (it.price || it.regularPrice || 0),
    0
  )
  const rewardDiscountedTotal = activeRewardList.reduce(
    (sum, it) => sum + getRewardFinalUnitPrice(it.price || it.regularPrice || 0),
    0
  )
  const totalSavings = isReady
    ? Math.max(0, rewardOriginalTotal - rewardDiscountedTotal)
    : 0
  const originalBundlePrice = buySubtotal + rewardOriginalTotal
  const finalBundlePrice = isReady
    ? buySubtotal + rewardDiscountedTotal
    : buySubtotal

  const handleToggleBuyProduct = (product: HoneyProductItem) => {
    if (!isSelectablePool) return
    const alreadySelected = selectedBuyItems.some((item) => item.id === product.id)
    if (alreadySelected) {
      setSelectedBuyItems((prev) => prev.filter((item) => item.id !== product.id))
      return
    }
    if (selectedBuyItems.length >= safeBuyQty) return
    setSelectedBuyItems((prev) => [...prev, product])
  }

  const handleRemoveBuySlot = (slotIdx: number) => {
    setSelectedBuyItems((prev) => prev.filter((_, idx) => idx !== slotIdx))
  }

  const handleScrollRail = (dir: "left" | "right") => {
    const el = railRef.current
    if (!el) return
    el.scrollBy({ left: dir === "left" ? -280 : 280, behavior: "smooth" })
  }

  const handleAddBundleToCart = async () => {
    if (!isReady || isAdding) return
    try {
      setIsAdding(true)

      await addComboItemsToCart({
        items: [...activeBuyList, ...activeRewardList],
        promoCode,
        isAutomatic,
      })

      setIsAdded(true)
      setTimeout(() => {
        setIsAdded(false)
        if (isSelectablePool) setSelectedBuyItems([])
      }, 2600)
    } catch (err) {
      console.error("Buy X Get Y add error:", err)
    } finally {
      setIsAdding(false)
    }
  }

  const totalCards = safeBuyQty + safeGetQty

  return (
    <section className="w-full py-5 sm:py-7 bg-gradient-to-b from-emerald-50/40 via-[#FCFBF8] to-white dark:from-zinc-950 dark:via-zinc-900/80 dark:to-zinc-950 border-b border-emerald-200/50 dark:border-zinc-800 transition-colors">
      <div className="content-container">
        <div className="max-w-5xl mx-auto rounded-2xl sm:rounded-3xl bg-white dark:bg-zinc-900 border border-emerald-200/80 dark:border-zinc-800 p-4 sm:p-6 shadow-lg shadow-emerald-500/5 dark:shadow-black/30">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-4 border-b border-emerald-100/80 dark:border-zinc-800/80">
            <div className="space-y-1">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black text-white shadow-xs ${
                  isFreeReward ? "bg-[#0D7A53]" : "bg-amber-600"
                }`}
              >
                <Gift className="w-3 h-3 shrink-0" />
                <span>{resolvedHeaderBadge}</span>
              </span>

              <h2 className="text-base sm:text-xl md:text-2xl font-black text-zinc-900 dark:text-white tracking-tight pt-0.5">
                {resolvedTitle}
              </h2>
              <p className="text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                {resolvedSubtitle}
              </p>
            </div>

            {freeGiftNote && freeGiftNote.trim().length > 0 && (
              <span className="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 dark:bg-zinc-800 text-emerald-900 dark:text-emerald-300 border border-emerald-200/70 dark:border-zinc-700 text-[11px] font-bold shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{freeGiftNote}</span>
              </span>
            )}
          </div>

          {/* MODE A: Fixed All-Selected Showcase (1,2 -> 3rd | 1,2,3 -> 4th | 1,2,3,4 -> 5th) */}
          {!isSelectablePool && (
            <div className={`grid gap-3.5 sm:gap-3 relative ${getGridClassForTotal(totalCards)}`}>
              {/* Paid Buy Cards */}
              {fixedBuyList.map((prod, idx) => (
                <div
                  key={`bxgy-buy-${prod.id}-${idx}`}
                  className="relative flex flex-row sm:flex-col items-center sm:items-stretch gap-3 sm:gap-0 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-[#FBFBFA] dark:bg-zinc-800/70 border border-zinc-200/90 dark:border-zinc-700/80 hover:border-amber-400 dark:hover:border-amber-500/60 transition-all"
                >
                  {idx > 0 && (
                    <>
                      {/* Mobile Connector between Horizontal Rows */}
                      <div className="flex sm:hidden absolute -top-3 left-1/2 -translate-x-1/2 z-20 w-5 h-5 rounded-full bg-amber-500 text-white items-center justify-center shadow-xs border border-white dark:border-zinc-900 pointer-events-none">
                        <Plus className="w-3 h-3 stroke-[3]" />
                      </div>
                      {/* Desktop Connector between Columns */}
                      <div className="hidden lg:flex absolute -left-3.5 top-1/2 -translate-y-1/2 z-20 w-5 h-5 rounded-full bg-amber-500 text-white items-center justify-center shadow-xs border border-white dark:border-zinc-900 pointer-events-none">
                        <Plus className="w-3 h-3 stroke-[3]" />
                      </div>
                    </>
                  )}

                  {/* Image Container (starts right under card top padding on tablet/desktop) */}
                  <div className="relative w-20 h-20 sm:w-full sm:h-32 shrink-0 rounded-xl bg-white dark:bg-[#f4f4f5] p-1.5 sm:pt-7 sm:pb-2.5 sm:px-3 flex items-center justify-center border border-zinc-100 dark:border-zinc-700/50 sm:mb-2.5 overflow-hidden">
                    <span className="hidden sm:inline-flex items-center absolute top-2 left-2 z-10 text-[10px] font-bold text-amber-900 bg-amber-100/95 border border-amber-200/80 dark:text-amber-300 dark:bg-zinc-900/90 dark:border-amber-500/40 px-2 py-0.5 rounded-md shadow-2xs">
                      পণ্য #{toBengaliDigits(idx + 1)}
                    </span>
                    <img
                      src={prod.thumbnail || FALLBACK_IMAGE}
                      alt={prod.title}
                      loading="lazy"
                      className="w-full h-full object-contain mix-blend-multiply"
                    />
                  </div>

                  {/* Product Details (middle column on mobile, stacked below image on desktop) */}
                  <div className="min-w-0 flex-1 flex flex-col justify-center sm:justify-start">
                    <span className="sm:hidden self-start inline-flex items-center text-[10px] font-bold text-amber-800 bg-amber-100/90 border border-amber-200/70 dark:text-amber-300 dark:bg-amber-500/15 dark:border-amber-500/30 px-2 py-0.5 rounded-md mb-1">
                      পণ্য #{toBengaliDigits(idx + 1)}
                    </span>
                    <h4 className="text-[13px] font-extrabold text-zinc-900 dark:text-zinc-100 line-clamp-2 sm:line-clamp-1 leading-snug">
                      {prod.title}
                    </h4>
                    <span className="sm:hidden text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {prod.weight || "১ কেজি"}
                    </span>
                  </div>

                  {/* Price (right-aligned on mobile, single row with weight on desktop) */}
                  <div className="shrink-0 text-right sm:text-left sm:mt-auto sm:pt-1.5 pl-1 sm:pl-0 sm:flex sm:items-center sm:justify-between sm:gap-2">
                    <span className="text-[13px] sm:text-sm font-black text-zinc-900 dark:text-zinc-100 whitespace-nowrap">
                      {formatPrice(prod.price)}
                    </span>
                    <span className="hidden sm:inline text-[11px] text-zinc-500 dark:text-zinc-400 font-medium whitespace-nowrap">
                      {prod.weight || "১ কেজি"}
                    </span>
                  </div>
                </div>
              ))}

              {/* Reward / Free / Discounted Get Cards */}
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
                    {/* Gift Connector on Mobile */}
                    <div
                      className={`flex sm:hidden absolute -top-3 left-1/2 -translate-x-1/2 z-20 w-6 h-6 rounded-full text-white items-center justify-center shadow-sm border-2 border-white dark:border-zinc-900 pointer-events-none ${
                        isFreeReward ? "bg-emerald-600" : "bg-amber-500"
                      }`}
                    >
                      <Gift className="w-3 h-3" />
                    </div>
                    {/* Gift Connector on Desktop */}
                    <div
                      className={`hidden lg:flex absolute -left-3.5 top-1/2 -translate-y-1/2 z-20 w-6 h-6 rounded-full text-white items-center justify-center shadow-sm border-2 border-white dark:border-zinc-900 pointer-events-none ${
                        isFreeReward ? "bg-emerald-600" : "bg-amber-500"
                      }`}
                    >
                      <Gift className="w-3 h-3" />
                    </div>

                    {/* Image Container with Absolute Top-Left & Top-Right Badges on Tablet/Desktop */}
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
                        src={reward.thumbnail || FALLBACK_IMAGE}
                        alt={reward.title}
                        loading="lazy"
                        className="w-full h-full object-contain mix-blend-multiply"
                      />
                    </div>

                    {/* Product Details (with inline badges on mobile horizontal row) */}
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
                      <span className="sm:hidden text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                        {reward.weight || "১ কেজি"}
                      </span>
                    </div>

                    {/* Price (right-aligned on mobile, single row with weight on desktop) */}
                    <div className="shrink-0 sm:mt-auto sm:pt-1.5 pl-1 sm:pl-0 sm:flex sm:items-center sm:justify-between sm:gap-2">
                      <div className="flex flex-col sm:flex-row items-end sm:items-baseline gap-0.5 sm:gap-1.5 flex-wrap">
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
                      <span className="hidden sm:inline text-[11px] text-zinc-500 dark:text-zinc-400 font-medium whitespace-nowrap">
                        {reward.weight || "১ কেজি"}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* MODE B: Flexible Buy Pool Selection + Fixed Reward Card */}
          {isSelectablePool && (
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
                        onClick={() => setSelectedBuyItems([])}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-500 hover:text-red-500 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>রিসেট</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className={`grid gap-2 ${getGridClassForTotal(totalCards)}`}>
                  {/* Selectable Buy Slots */}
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
                              onClick={() => handleRemoveBuySlot(slotIdx)}
                              aria-label={`Remove ${jar.title}`}
                              className="absolute -top-1.5 -right-1.5 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-xs cursor-pointer z-10"
                            >
                              <X className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                            </button>
                            <div className="w-9 h-9 rounded-md bg-zinc-50 dark:bg-[#f4f4f5] p-0.5 shrink-0 overflow-hidden">
                              <img
                                src={jar.thumbnail || FALLBACK_IMAGE}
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

                  {/* Reward Slot(s) */}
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
                            src={reward.thumbnail || FALLBACK_IMAGE}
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
                      onClick={() => handleScrollRail("left")}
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
                      onClick={() => handleScrollRail("right")}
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
                    return (
                      <div
                        key={`bxgy-pick-${prod.id}`}
                        onClick={() => {
                          if (!isLockedOut) handleToggleBuyProduct(prod)
                        }}
                        className={`group relative w-[124px] sm:w-[140px] shrink-0 rounded-xl p-2 border transition-all flex flex-col ${
                          isSelected
                            ? "bg-emerald-50/70 dark:bg-zinc-800 border-emerald-500 ring-1 ring-emerald-400/50 cursor-pointer"
                            : isLockedOut
                            ? "bg-zinc-50/70 dark:bg-zinc-900/50 border-zinc-200/70 dark:border-zinc-800 opacity-65 cursor-not-allowed"
                            : "bg-[#FBFBFA] dark:bg-zinc-900 border-zinc-200/90 dark:border-zinc-800 hover:border-emerald-400 cursor-pointer"
                        }`}
                      >
                        {isSelected && (
                          <span className="absolute top-1.5 right-1.5 z-10 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        )}
                        <div className="w-full h-[72px] sm:h-[82px] mb-1.5 rounded-lg bg-white dark:bg-[#f4f4f5] p-1.5 flex items-center justify-center border border-zinc-100 dark:border-zinc-700/50 shrink-0 overflow-hidden">
                          <img
                            src={prod.thumbnail || FALLBACK_IMAGE}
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
                              if (!isLockedOut) handleToggleBuyProduct(prod)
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
          )}

          {/* Pricing & Checkout Bar */}
          <div className="mt-4 pt-3.5 border-t border-emerald-100/80 dark:border-zinc-800/80 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 flex-wrap">
              {isReady ? (
                <>
                  <span className="text-2xl sm:text-3xl font-black text-[#D9531E] dark:text-amber-400 tracking-tight">
                    {formatPrice(finalBundlePrice)}
                  </span>
                  {totalSavings > 0 && (
                    <>
                      <span className="text-xs sm:text-sm text-zinc-400 dark:text-zinc-500 line-through font-bold">
                        {formatPrice(originalBundlePrice)}
                      </span>
                      <span className="text-[11px] font-black text-[#0A6343] dark:text-emerald-300 bg-[#D1F7E2] dark:bg-emerald-500/20 px-2.5 py-0.5 rounded-md border border-[#A3EBC5] dark:border-emerald-500/30">
                        সাশ্রয়: {formatPrice(totalSavings)}!
                      </span>
                    </>
                  )}
                </>
              ) : (
                <span className="text-xs sm:text-sm font-semibold text-zinc-600 dark:text-zinc-400">
                  অফারটি পেতে আরও {toBengaliDigits(remaining)}টি পণ্য বাছাই করুন
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleAddBundleToCart}
              disabled={!isReady || isAdding}
              className={`w-full sm:w-auto px-6 py-2.5 sm:py-3 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shrink-0 ${
                isReady
                  ? "bg-gradient-to-r from-[#0D7A53] to-[#096041] hover:from-[#096041] hover:to-[#074D34] active:scale-95 text-white shadow-md shadow-emerald-500/20 cursor-pointer"
                  : "bg-zinc-200 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 cursor-not-allowed"
              }`}
            >
              {isAdding ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>কার্টে যোগ হচ্ছে...</span>
                </>
              ) : isAdded ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>অফার প্যাকেজ কার্টে যোগ হয়েছে!</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4 fill-white" />
                  <span>
                    {isReady
                      ? isFreeReward
                        ? `ফ্রি গিফটসহ সব (${toBengaliDigits(totalCards)}টি) কার্টে নিন`
                        : `অফার মূল্যে সব (${toBengaliDigits(totalCards)}টি) কার্টে নিন`
                      : `আরও ${toBengaliDigits(remaining)}টি বাছুন`}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
