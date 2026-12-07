"use client"

import React, { useState, useRef, useEffect } from "react"
import {
  Gift,
  CheckCircle2,
  ShoppingCart,
  Sparkles,
  Clock,
} from "lucide-react"
import { formatPrice } from "@lib/util/money"
import { useCart } from "@lib/hooks/use-cart"
import { PromotionScheduleInfo, toBengaliDigits } from "@lib/util/combo-helpers"
import { HoneyProductItem } from "@modules/products/components/honey-product-card"
import CampaignTimerBanner from "./campaign-timer-banner"
import BuyGetShowcaseCards from "./buy-get-showcase-cards"
import BuyPoolSelector from "./buy-pool-selector"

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
  schedule?: PromotionScheduleInfo
  freeShippingProductIds?: string[]
  hasGlobalFreeShipping?: boolean
}

function padToCount(pool: HoneyProductItem[], targetCount: number): HoneyProductItem[] {
  if (!pool || pool.length === 0) return []
  const result: HoneyProductItem[] = []
  for (let i = 0; i < targetCount; i++) {
    result.push(pool[i % pool.length])
  }
  return result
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
  schedule,
  freeShippingProductIds = [],
  hasGlobalFreeShipping = false,
}: BuyXGetYProps) {
  const safeBuyQty = Math.max(1, buyQuantity)
  const safeGetQty = Math.max(1, getQuantity)
  const isSelectablePool = buyItems.length > safeBuyQty

  const [selectedBuyItems, setSelectedBuyItems] = useState<HoneyProductItem[]>([])
  const [isAdded, setIsAdded] = useState(false)
  const { addItemsBatch } = useCart()

  const railRef = useRef<HTMLDivElement>(null)
  const addedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const tapCooldownRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isCoolingDownRef = useRef(false)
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

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) clearTimeout(addedTimerRef.current)
      if (tapCooldownRef.current) clearTimeout(tapCooldownRef.current)
    }
  }, [])

  if (schedule?.status === "expired") return null
  if (!buyItems || buyItems.length === 0 || !rewardItems || rewardItems.length === 0) {
    return null
  }

  const isComingSoon = schedule?.status === "coming_soon"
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

  const sectionHasFreeShipping =
    hasGlobalFreeShipping ||
    [...buyItems, ...rewardItems].some((it) => freeShippingProductIds.includes(it.id))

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
    railRef.current?.scrollBy({ left: dir === "left" ? -280 : 280, behavior: "smooth" })
  }

  const handleAddBundleToCart = () => {
    if (!isReady || isComingSoon || isCoolingDownRef.current) return

    isCoolingDownRef.current = true
    if (tapCooldownRef.current) clearTimeout(tapCooldownRef.current)
    tapCooldownRef.current = setTimeout(() => {
      isCoolingDownRef.current = false
    }, 450)

    const itemsPayload = [...activeBuyList, ...activeRewardList]
      .filter((it) => Boolean(it.variantId))
      .map((it) => ({
        variantId: it.variantId,
        quantity: 1,
        title: it.title,
        variantTitle: it.weight || "১ কেজি",
        price: it.price,
        originalPrice: it.regularPrice,
        thumbnail: it.thumbnail,
        handle: it.handle,
      }))

    // Instant 0ms UI confirmation (no spinner) while batch sync & promo apply run in background
    setIsAdded(true)
    if (addedTimerRef.current) clearTimeout(addedTimerRef.current)
    addedTimerRef.current = setTimeout(() => {
      setIsAdded(false)
      if (isSelectablePool) setSelectedBuyItems([])
    }, 2400)

    void addItemsBatch(itemsPayload, { promoCode, isAutomatic, openDrawer: false }).catch(
      (err) => {
        console.error("Buy X Get Y add error:", err)
      }
    )
  }

  const totalCards = safeBuyQty + safeGetQty

  return (
    <section className="w-full py-5 sm:py-7 bg-gradient-to-b from-emerald-50/40 via-[#FCFBF8] to-white dark:from-zinc-950 dark:via-zinc-900/80 dark:to-zinc-950 border-b border-emerald-200/50 dark:border-zinc-800 transition-colors">
      <div className="content-container">
        <div className="max-w-5xl mx-auto rounded-2xl sm:rounded-3xl bg-white dark:bg-zinc-900 border border-emerald-200/80 dark:border-zinc-800 p-4 sm:p-6 shadow-lg shadow-emerald-500/5 dark:shadow-black/30">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 mb-4 border-b border-emerald-100/80 dark:border-zinc-800/80">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black text-white shadow-xs ${
                    isFreeReward ? "bg-[#0D7A53]" : "bg-amber-600"
                  }`}
                >
                  <Gift className="w-3 h-3 shrink-0" />
                  <span>{resolvedHeaderBadge}</span>
                </span>
                <CampaignTimerBanner
                  schedule={schedule}
                  hasFreeShipping={sectionHasFreeShipping}
                />
              </div>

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

          {!isSelectablePool ? (
            <BuyGetShowcaseCards
              fixedBuyList={fixedBuyList}
              activeRewardList={activeRewardList}
              safeBuyQty={safeBuyQty}
              totalCards={totalCards}
              isFreeReward={isFreeReward}
              rewardBadgeText={rewardBadgeText}
              getRewardFinalUnitPrice={getRewardFinalUnitPrice}
              freeShippingProductIds={freeShippingProductIds}
              hasGlobalFreeShipping={hasGlobalFreeShipping}
            />
          ) : (
            <BuyPoolSelector
              buyItems={buyItems}
              selectedBuyItems={selectedBuyItems}
              activeRewardList={activeRewardList}
              safeBuyQty={safeBuyQty}
              totalCards={totalCards}
              isReady={isReady}
              remaining={remaining}
              isFreeReward={isFreeReward}
              rewardBadgeText={rewardBadgeText}
              getRewardFinalUnitPrice={getRewardFinalUnitPrice}
              freeShippingProductIds={freeShippingProductIds}
              hasGlobalFreeShipping={hasGlobalFreeShipping}
              railRef={railRef}
              canScrollLeft={canScrollLeft}
              canScrollRight={canScrollRight}
              onResetSelection={() => setSelectedBuyItems([])}
              onRemoveSlot={handleRemoveBuySlot}
              onToggleProduct={handleToggleBuyProduct}
              onScrollRail={handleScrollRail}
            />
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
              disabled={!isReady || isComingSoon}
              className={`w-full sm:w-auto px-6 py-2.5 sm:py-3 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shrink-0 ${
                isComingSoon
                  ? "bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-300 cursor-not-allowed"
                  : isReady
                  ? "bg-gradient-to-r from-[#0D7A53] to-[#096041] hover:from-[#096041] hover:to-[#074D34] active:scale-95 text-white shadow-md shadow-emerald-500/20 cursor-pointer"
                  : "bg-zinc-200 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 cursor-not-allowed"
              }`}
            >
              {isComingSoon ? (
                <>
                  <Clock className="w-4 h-4" />
                  <span>অফারটি শীঘ্রই শুরু হবে</span>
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
