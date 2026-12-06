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
import { useCart } from "@lib/hooks/use-cart"
import { toBengaliDigits } from "@lib/util/combo-helpers"
import { HoneyProductItem } from "@modules/products/components/honey-product-card"

export type CustomComboProps = {
  products?: HoneyProductItem[]
  title?: string
  subtitle?: string
  discountBadge?: string
  freeGiftNote?: string
  boxSize?: number
  discountType?: "percentage" | "fixed"
  discountValue?: number
  promoCode?: string
  isAutomatic?: boolean
}

const FALLBACK_IMAGE =
  "https://res.cloudinary.com/dqseoiw8p/image/upload/v1795881532/873ab9f0-00b1-4ed3-ae37-38574e22f6fc_imgi_25_3e07f559-54e0-48fc-853c-c0cb6a5a87f1.webp.webp"

export default function CustomCombo({
  products = [],
  title = "পছন্দমতো ৩টি মধু কম্বো প্যাকেজ",
  subtitle,
  discountBadge,
  freeGiftNote,
  boxSize = 3,
  discountType = "percentage",
  discountValue = 15,
  promoCode,
  isAutomatic = false,
}: CustomComboProps) {
  const [selectedJars, setSelectedJars] = useState<HoneyProductItem[]>([])
  const [isAdding, setIsAdding] = useState(false)
  const [isAdded, setIsAdded] = useState(false)
  const { addItemsBatch } = useCart()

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
  }, [products.length])

  if (!products || products.length === 0) return null

  const targetCount = Math.min(Math.max(2, boxSize), products.length)
  const isComplete = selectedJars.length === targetCount
  const remaining = Math.max(0, targetCount - selectedJars.length)

  const resolvedSubtitle =
    subtitle && subtitle.trim().length > 0
      ? subtitle.trim()
      : discountValue > 0
      ? discountType === "fixed"
        ? `যেকোনো ${toBengaliDigits(targetCount)}টি মধু বেছে নিলেই পাচ্ছেন ৳${toBengaliDigits(discountValue)} স্পেশাল ছাড়`
        : `যেকোনো ${toBengaliDigits(targetCount)}টি মধু বেছে নিলেই ${toBengaliDigits(discountValue)}% স্পেশাল ছাড়`
      : `নিচের তালিকা থেকে পছন্দের ${toBengaliDigits(targetCount)}টি মধু বেছে নিন`

  const rawSubtotal = selectedJars.reduce(
    (acc, it) => acc + (it.price || it.regularPrice || 0),
    0
  )

  let calcDiscount = 0
  if (isComplete && rawSubtotal > 0 && discountValue > 0) {
    calcDiscount =
      discountType === "fixed"
        ? Math.min(rawSubtotal, discountValue)
        : Math.round((rawSubtotal * discountValue) / 100)
  }
  const finalTotal = Math.max(0, rawSubtotal - calcDiscount)

  // Strictly max 1 selection per product (toggle on/off)
  const handleToggleProduct = (product: HoneyProductItem) => {
    const alreadySelected = selectedJars.some((j) => j.id === product.id)
    if (alreadySelected) {
      setSelectedJars((prev) => prev.filter((j) => j.id !== product.id))
      return
    }
    if (selectedJars.length >= targetCount) return
    setSelectedJars((prev) => [...prev, product])
  }

  const handleRemoveSlot = (slotIdx: number) => {
    setSelectedJars((prev) => prev.filter((_, idx) => idx !== slotIdx))
  }

  const handleScrollRail = (dir: "left" | "right") => {
    const el = railRef.current
    if (!el) return
    el.scrollBy({ left: dir === "left" ? -280 : 280, behavior: "smooth" })
  }

  const handleAddCustomCombo = async () => {
    if (!isComplete || isAdding) return
    try {
      setIsAdding(true)

      await addItemsBatch(
        selectedJars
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
          })),
        { promoCode, isAutomatic, openDrawer: true }
      )

      setIsAdded(true)
      setTimeout(() => {
        setIsAdded(false)
        setSelectedJars([])
      }, 2400)
    } catch (err) {
      console.error("Custom combo add error:", err)
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <section className="w-full py-5 sm:py-6 bg-gradient-to-b from-amber-50/40 via-[#FCFBF8] to-white dark:from-zinc-950 dark:via-zinc-900/80 dark:to-zinc-950 border-b border-amber-200/50 dark:border-zinc-800 transition-colors">
      <div className="content-container">
        <div className="max-w-5xl mx-auto rounded-2xl sm:rounded-3xl bg-white dark:bg-zinc-900 border border-amber-200/90 dark:border-zinc-800 p-3.5 sm:p-5 shadow-lg shadow-amber-500/5 dark:shadow-black/30">
          {/* Header Strip (No promo code pill shown) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 mb-3 border-b border-amber-100 dark:border-zinc-800/80">
            <div className="space-y-0.5">
              {discountBadge && discountBadge.trim().length > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-[#0D7A53] text-white shadow-xs">
                  <Gift className="w-3 h-3 shrink-0" />
                  <span>{discountBadge}</span>
                </span>
              )}

              <h2 className="text-base sm:text-xl font-black text-zinc-900 dark:text-white tracking-tight pt-0.5">
                {title}
              </h2>
              <p className="text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                {resolvedSubtitle}
              </p>
            </div>

            {freeGiftNote && freeGiftNote.trim().length > 0 && (
              <span className="self-start sm:self-center inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-50 dark:bg-zinc-800 text-amber-900 dark:text-amber-300 border border-amber-200/70 dark:border-zinc-700 text-[11px] font-bold shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>{freeGiftNote}</span>
              </span>
            )}
          </div>

          {/* Compact Selected Package Bar */}
          <div className="rounded-xl sm:rounded-2xl bg-[#FBFBFA] dark:bg-zinc-950/60 border border-amber-200/70 dark:border-zinc-800 p-2.5 sm:p-3.5 mb-3.5">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[11px] sm:text-xs font-bold text-zinc-700 dark:text-zinc-300">
                নির্বাচিত প্যাকেজ: ({toBengaliDigits(selectedJars.length)}/
                {toBengaliDigits(targetCount)})
              </span>
              <div className="flex items-center gap-2.5">
                {isComplete ? (
                  <span className="text-[11px] sm:text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    কম্বো সম্পূর্ণ হয়েছে!
                  </span>
                ) : (
                  <span className="text-[11px] sm:text-xs font-semibold text-amber-600 dark:text-amber-400">
                    আরও {toBengaliDigits(remaining)}টি ভিন্ন মধু বাছাই করুন
                  </span>
                )}
                {selectedJars.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedJars([])}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-500 hover:text-red-500 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>রিসেট</span>
                  </button>
                )}
              </div>
            </div>

            {/* Selected Slots */}
            <div
              className={`grid gap-2 ${
                targetCount === 2
                  ? "grid-cols-2"
                  : targetCount === 4
                  ? "grid-cols-2 sm:grid-cols-4"
                  : "grid-cols-3"
              }`}
            >
              {Array.from({ length: targetCount }).map((_, slotIdx) => {
                const jar = selectedJars[slotIdx]
                return (
                  <div
                    key={`slot-${slotIdx}`}
                    className={`relative flex items-center gap-2 p-1.5 sm:p-2 rounded-lg sm:rounded-xl transition-all ${
                      jar
                        ? "bg-white dark:bg-zinc-900 border border-amber-400 dark:border-amber-500/70 shadow-2xs"
                        : "bg-zinc-100/70 dark:bg-zinc-900/40 border border-dashed border-zinc-300 dark:border-zinc-700 text-zinc-400"
                    }`}
                  >
                    {jar ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleRemoveSlot(slotIdx)}
                          aria-label={`Remove ${jar.title}`}
                          className="absolute -top-1.5 -right-1.5 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-xs cursor-pointer z-10 transition-colors"
                        >
                          <X className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                        </button>
                        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-md bg-zinc-50 dark:bg-zinc-800 p-0.5 flex items-center justify-center shrink-0">
                          <img
                            src={jar.thumbnail || FALLBACK_IMAGE}
                            alt={jar.title}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] sm:text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                            {jar.title}
                          </p>
                          <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-400 block">
                            {formatPrice(jar.price)}
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="w-full py-1 flex items-center justify-center gap-1 text-zinc-400 dark:text-zinc-500">
                        <Plus className="w-3 h-3 shrink-0" />
                        <span className="text-[10px] sm:text-xs font-semibold">
                          পছন্দ #{toBengaliDigits(slotIdx + 1)}
                        </span>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Live Price & Fixed CTA Bar */}
            <div className="mt-2.5 pt-2.5 border-t border-zinc-200/80 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 flex-wrap">
                {selectedJars.length === 0 ? (
                  <span className="text-[11px] sm:text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    নিচ থেকে {toBengaliDigits(targetCount)}টি আলাদা মধু বাছাই করুন
                  </span>
                ) : isComplete ? (
                  <>
                    <span className="text-xl sm:text-2xl font-black text-[#D9531E] dark:text-amber-400 tracking-tight">
                      {formatPrice(finalTotal)}
                    </span>
                    {calcDiscount > 0 && (
                      <>
                        <span className="text-xs text-zinc-400 dark:text-zinc-500 line-through font-bold">
                          {formatPrice(rawSubtotal)}
                        </span>
                        <span className="text-[10px] sm:text-[11px] font-black text-[#0A6343] bg-[#D1F7E2] px-2 py-0.5 rounded-md border border-[#A3EBC5]">
                          সাশ্রয়: {formatPrice(calcDiscount)}!
                        </span>
                      </>
                    )}
                  </>
                ) : (
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="font-bold text-zinc-700 dark:text-zinc-300">
                      মোট: {formatPrice(rawSubtotal)}
                    </span>
                    <span className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold">
                      (ছাড় পেতে আরও {toBengaliDigits(remaining)}টি বাছুন)
                    </span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleAddCustomCombo}
                disabled={!isComplete || isAdding}
                className={`w-full sm:w-auto px-5 py-2 sm:py-2.5 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shrink-0 ${
                  isComplete
                    ? "bg-gradient-to-r from-[#F05A22] to-[#E3480B] hover:from-[#E3480B] hover:to-[#CF3B02] active:scale-95 text-white shadow-md shadow-orange-500/20 cursor-pointer"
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
                    <span>কম্বো কার্টে যোগ হয়েছে!</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4" />
                    <span>
                      {isComplete
                        ? "পছন্দের কম্বো কার্টে নিন"
                        : `আরও ${toBengaliDigits(remaining)}টি বাছুন`}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 1-Row Horizontal Product Scroll with Fixed Navigation Buttons */}
          <div className="relative">
            {/* Subheader with Fixed Scroll Buttons */}
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] sm:text-xs font-bold text-zinc-600 dark:text-zinc-400">
                প্রতিটি পণ্য সর্বোচ্চ ১টি করে সিলেক্ট করতে পারবেন:
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleScrollRail("left")}
                  disabled={!canScrollLeft}
                  aria-label="Scroll products left"
                  className={`w-7 h-7 rounded-full flex items-center justify-center border transition-all ${
                    canScrollLeft
                      ? "bg-amber-500 hover:bg-amber-600 border-amber-500 text-white shadow-xs active:scale-95 cursor-pointer"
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
                      ? "bg-amber-500 hover:bg-amber-600 border-amber-500 text-white shadow-xs active:scale-95 cursor-pointer"
                      : "bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-400 cursor-not-allowed opacity-60"
                  }`}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Fixed Side Floating Arrow Buttons (Always pinned on left/right of 1-row rail) */}
            <button
              type="button"
              onClick={() => handleScrollRail("left")}
              disabled={!canScrollLeft}
              aria-label="Previous combo products"
              className={`hidden sm:flex absolute left-0 top-[54%] -translate-y-1/2 -translate-x-2 z-20 w-7 h-7 rounded-full items-center justify-center shadow-md border transition-all ${
                canScrollLeft
                  ? "bg-white dark:bg-zinc-800 border-amber-400 text-amber-600 hover:bg-amber-500 hover:text-white cursor-pointer"
                  : "bg-white/80 dark:bg-zinc-900/80 border-zinc-200 dark:border-zinc-800 text-zinc-300 dark:text-zinc-700 cursor-not-allowed opacity-60"
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => handleScrollRail("right")}
              disabled={!canScrollRight}
              aria-label="Next combo products"
              className={`hidden sm:flex absolute right-0 top-[54%] -translate-y-1/2 translate-x-2 z-20 w-7 h-7 rounded-full items-center justify-center shadow-md border transition-all ${
                canScrollRight
                  ? "bg-white dark:bg-zinc-800 border-amber-400 text-amber-600 hover:bg-amber-500 hover:text-white cursor-pointer"
                  : "bg-white/80 dark:bg-zinc-900/80 border-zinc-200 dark:border-zinc-800 text-zinc-300 dark:text-zinc-700 cursor-not-allowed opacity-60"
              }`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* 1 Row Horizontal Scrollable Cards */}
            <div
              ref={railRef}
              className="flex flex-nowrap items-stretch gap-2.5 overflow-x-auto scroll-smooth scrollbar-none no-scrollbar pb-1 px-0.5"
              style={{
                scrollbarWidth: "none",
                msOverflowStyle: "none",
                WebkitOverflowScrolling: "touch",
              }}
            >
              {products.map((prod) => {
                const isSelected = selectedJars.some((j) => j.id === prod.id)
                const isLockedOut = !isSelected && isComplete

                return (
                  <div
                    key={prod.id}
                    onClick={() => {
                      if (!isLockedOut) handleToggleProduct(prod)
                    }}
                    className={`group relative w-[124px] sm:w-[140px] shrink-0 rounded-xl p-2 border transition-all flex flex-col ${
                      isSelected
                        ? "bg-amber-50/80 dark:bg-zinc-800/90 border-amber-500 ring-1 ring-amber-400/50 shadow-xs cursor-pointer"
                        : isLockedOut
                        ? "bg-zinc-50/70 dark:bg-zinc-900/50 border-zinc-200/70 dark:border-zinc-800 opacity-65 cursor-not-allowed"
                        : "bg-[#FBFBFA] dark:bg-zinc-900 border-zinc-200/90 dark:border-zinc-800 hover:border-amber-400 dark:hover:border-amber-500/60 hover:shadow-xs cursor-pointer"
                    }`}
                  >
                    {/* Selected Tick Badge */}
                    {isSelected && (
                      <span className="absolute top-1.5 right-1.5 z-10 w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-xs">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}

                    {/* Small Image */}
                    <div className="w-full h-[72px] sm:h-[82px] mb-1.5 rounded-lg bg-white dark:bg-zinc-800 p-1.5 flex items-center justify-center overflow-hidden border border-zinc-100 dark:border-zinc-700/60 shrink-0">
                      <img
                        src={prod.thumbnail || FALLBACK_IMAGE}
                        alt={prod.title}
                        loading="lazy"
                        className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>

                    {/* Small Title & Kg & Price */}
                    <div className="flex flex-col flex-1">
                      <h4 className="text-[11px] font-bold text-zinc-900 dark:text-zinc-100 line-clamp-1 leading-snug">
                        {prod.title}
                      </h4>
                      <span className="text-[9px] sm:text-[10px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                        {prod.weight || "১ কেজি"}
                      </span>
                      <span className="text-xs font-black text-amber-700 dark:text-amber-400 mt-0.5">
                        {formatPrice(prod.price)}
                      </span>

                      {/* Fixed Bottom Toggle Button inside Card */}
                      <button
                        type="button"
                        disabled={isLockedOut}
                        onClick={(e) => {
                          e.stopPropagation()
                          if (!isLockedOut) handleToggleProduct(prod)
                        }}
                        className={`mt-auto pt-1.5 w-full`}
                      >
                        <div
                          className={`w-full py-1 px-2 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 transition-colors ${
                            isSelected
                              ? "bg-amber-500 text-white hover:bg-amber-600 cursor-pointer"
                              : isLockedOut
                              ? "bg-zinc-200 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed"
                              : "bg-amber-500/10 group-hover:bg-amber-500 text-amber-800 group-hover:text-white dark:bg-amber-500/20 dark:text-amber-300 dark:group-hover:bg-amber-500 dark:group-hover:text-white cursor-pointer"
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
      </div>
    </section>
  )
}
