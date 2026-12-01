"use client"

import React, { useState } from "react"
import {
  Gift,
  CheckCircle2,
  ShoppingCart,
  Loader2,
  Plus,
  Minus,
  X,
  Sparkles,
  RotateCcw,
} from "lucide-react"
import { formatPrice } from "@lib/util/money"
import { addComboItemsToCart } from "@lib/util/add-combo-to-cart"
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

  if (!products || products.length === 0) return null

  const targetCount = Math.max(2, boxSize)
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

  const handleAddJar = (product: HoneyProductItem) => {
    if (selectedJars.length >= targetCount) return
    setSelectedJars((prev) => [...prev, product])
  }

  const handleDecrementJar = (productId: string) => {
    setSelectedJars((prev) => {
      let idx = -1
      for (let i = prev.length - 1; i >= 0; i--) {
        if (prev[i].id === productId) {
          idx = i
          break
        }
      }
      if (idx === -1) return prev
      return [...prev.slice(0, idx), ...prev.slice(idx + 1)]
    })
  }

  const handleRemoveSlot = (slotIdx: number) => {
    setSelectedJars((prev) => prev.filter((_, idx) => idx !== slotIdx))
  }

  const handleAddCustomCombo = async () => {
    if (!isComplete || isAdding) return
    try {
      setIsAdding(true)

      await addComboItemsToCart({
        items: selectedJars,
        promoCode,
        isAutomatic,
      })

      setIsAdded(true)
      setTimeout(() => {
        setIsAdded(false)
        setSelectedJars([])
      }, 2800)
    } catch (err) {
      console.error("Custom combo add error:", err)
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <section className="w-full py-5 sm:py-7 bg-gradient-to-b from-amber-50/40 via-[#FCFBF8] to-white dark:from-zinc-950 dark:via-zinc-900/80 dark:to-zinc-950 border-b border-amber-200/50 dark:border-zinc-800 transition-colors">
      <div className="content-container">
        <div className="max-w-5xl mx-auto rounded-2xl sm:rounded-3xl bg-white dark:bg-zinc-900 border border-amber-200/90 dark:border-zinc-800 p-4 sm:p-6 shadow-lg shadow-amber-500/5 dark:shadow-black/30">
          {/* Header Strip */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-4 border-b border-amber-100 dark:border-zinc-800/80">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                {discountBadge && discountBadge.trim().length > 0 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-[#0D7A53] text-white shadow-xs">
                    <Gift className="w-3 h-3 shrink-0" />
                    <span>{discountBadge}</span>
                  </span>
                )}
                {promoCode && !isAutomatic && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100/80 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/60">
                    কোড: {promoCode} (অটো অ্যাপ্লাই)
                  </span>
                )}
              </div>

              <h2 className="text-base sm:text-xl md:text-2xl font-black text-zinc-900 dark:text-white tracking-tight">
                {title}
              </h2>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 font-medium">
                {resolvedSubtitle}
              </p>
            </div>

            {freeGiftNote && freeGiftNote.trim().length > 0 && (
              <span className="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-50 dark:bg-zinc-800 text-amber-900 dark:text-amber-300 border border-amber-200/70 dark:border-zinc-700 text-[11px] font-bold shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>{freeGiftNote}</span>
              </span>
            )}
          </div>

          {/* Selection Slots + Action Bar */}
          <div className="rounded-2xl bg-[#FBFBFA] dark:bg-zinc-950/60 border border-amber-200/70 dark:border-zinc-800 p-3 sm:p-4 mb-4">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                নির্বাচিত প্যাকেজ: ({toBengaliDigits(selectedJars.length)}/{toBengaliDigits(targetCount)})
              </span>
              <div className="flex items-center gap-3">
                {isComplete ? (
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    কম্বো সম্পূর্ণ হয়েছে!
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                    আরও {toBengaliDigits(remaining)}টি মধু বাছাই করুন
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

            {/* Dynamic Selected Slots */}
            <div
              className={`grid gap-2 sm:gap-3 ${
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
                    className={`relative flex items-center gap-2 sm:gap-2.5 p-2 sm:p-2.5 rounded-xl transition-all ${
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
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-xs cursor-pointer z-10 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                        <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-zinc-50 dark:bg-zinc-800 p-1 flex items-center justify-center shrink-0">
                          <img
                            src={jar.thumbnail || FALLBACK_IMAGE}
                            alt={jar.title}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] sm:text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                            {jar.title}
                          </p>
                          <span className="text-[10px] sm:text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                            {formatPrice(jar.price)}
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="w-full py-1.5 flex items-center justify-center gap-1.5 text-zinc-400 dark:text-zinc-500">
                        <Plus className="w-3.5 h-3.5 shrink-0" />
                        <span className="text-[11px] sm:text-xs font-semibold">
                          পছন্দ #{toBengaliDigits(slotIdx + 1)}
                        </span>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Pricing & Add to Cart Row */}
            <div className="mt-3 pt-3 border-t border-zinc-200/80 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 flex-wrap">
                {selectedJars.length === 0 ? (
                  <span className="text-xs sm:text-sm font-semibold text-zinc-500 dark:text-zinc-400">
                    নিচ থেকে {toBengaliDigits(targetCount)}টি মধু বাছাই করে কম্বো তৈরি করুন
                  </span>
                ) : isComplete ? (
                  <>
                    <span className="text-2xl sm:text-3xl font-black text-[#D9531E] dark:text-amber-400 tracking-tight">
                      {formatPrice(finalTotal)}
                    </span>
                    {calcDiscount > 0 && (
                      <>
                        <span className="text-xs sm:text-sm text-zinc-400 dark:text-zinc-500 line-through font-bold">
                          {formatPrice(rawSubtotal)}
                        </span>
                        <span className="text-[11px] font-black text-[#0A6343] bg-[#D1F7E2] px-2 py-0.5 rounded-md border border-[#A3EBC5]">
                          সাশ্রয়: {formatPrice(calcDiscount)}!
                        </span>
                      </>
                    )}
                  </>
                ) : (
                  <div className="flex items-center gap-2 text-xs sm:text-sm">
                    <span className="font-bold text-zinc-700 dark:text-zinc-300">
                      বর্তমান মূল্য: {formatPrice(rawSubtotal)}
                    </span>
                    <span className="text-amber-600 dark:text-amber-400 font-semibold">
                      (ছাড় পেতে আরও {toBengaliDigits(remaining)}টি বাছুন)
                    </span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleAddCustomCombo}
                disabled={!isComplete || isAdding}
                className={`w-full sm:w-auto px-6 py-2.5 sm:py-3 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all ${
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

          {/* Eligible Product Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3">
            {products.map((prod) => {
              const count = selectedJars.filter((j) => j.id === prod.id).length
              const isSelected = count > 0
              const canAddMore = selectedJars.length < targetCount

              return (
                <div
                  key={prod.id}
                  onClick={() => {
                    if (canAddMore) handleAddJar(prod)
                  }}
                  className={`group relative rounded-xl p-2.5 sm:p-3 border transition-all flex flex-col justify-between ${
                    isSelected
                      ? "bg-amber-50/70 dark:bg-zinc-800/80 border-amber-500 ring-1 ring-amber-400/50 shadow-xs"
                      : "bg-[#FBFBFA] dark:bg-zinc-900 border-zinc-200/90 dark:border-zinc-800 hover:border-amber-400 dark:hover:border-amber-500/60 hover:shadow-sm"
                  } ${canAddMore ? "cursor-pointer" : "cursor-default"}`}
                >
                  {/* Quantity Badge */}
                  {isSelected && (
                    <span className="absolute top-2 right-2 z-10 px-1.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-black shadow-xs">
                      ×{toBengaliDigits(count)}
                    </span>
                  )}

                  {/* Image */}
                  <div className="aspect-square w-full mb-2 rounded-lg bg-white dark:bg-zinc-800 p-2 flex items-center justify-center overflow-hidden border border-zinc-100 dark:border-zinc-700/60">
                    <img
                      src={prod.thumbnail || FALLBACK_IMAGE}
                      alt={prod.title}
                      loading="lazy"
                      className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  {/* Info & Controls */}
                  <div>
                    <h4 className="text-xs sm:text-[13px] font-bold text-zinc-900 dark:text-zinc-100 line-clamp-1">
                      {prod.title}
                    </h4>
                    <div className="flex items-center justify-between gap-1 mt-1">
                      <span className="text-xs sm:text-sm font-black text-amber-700 dark:text-amber-400">
                        {formatPrice(prod.price)}
                      </span>
                      <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                        {prod.weight || "১ কেজি"}
                      </span>
                    </div>

                    {/* Action / Stepper */}
                    <div
                      className="mt-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {isSelected ? (
                        <div className="flex items-center justify-between rounded-lg bg-white dark:bg-zinc-900 border border-amber-400 dark:border-amber-600 px-1.5 py-1">
                          <button
                            type="button"
                            onClick={() => handleDecrementJar(prod.id)}
                            aria-label={`Remove one ${prod.title}`}
                            className="w-6 h-6 rounded-md bg-amber-100 dark:bg-zinc-800 text-amber-900 dark:text-amber-300 hover:bg-amber-200 flex items-center justify-center cursor-pointer transition-colors"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-extrabold text-zinc-900 dark:text-zinc-100">
                            {toBengaliDigits(count)}টি
                          </span>
                          <button
                            type="button"
                            disabled={!canAddMore}
                            onClick={() => handleAddJar(prod)}
                            aria-label={`Add one more ${prod.title}`}
                            className={`w-6 h-6 rounded-md flex items-center justify-center transition-colors ${
                              canAddMore
                                ? "bg-amber-500 text-white hover:bg-amber-600 cursor-pointer"
                                : "bg-zinc-200 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed"
                            }`}
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAddMore}
                          onClick={() => handleAddJar(prod)}
                          className={`w-full py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-colors ${
                            canAddMore
                              ? "bg-amber-500/10 hover:bg-amber-500 text-amber-800 hover:text-white dark:bg-amber-500/20 dark:text-amber-300 dark:hover:bg-amber-500 dark:hover:text-white cursor-pointer"
                              : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed"
                          }`}
                        >
                          <Plus className="w-3 h-3" />
                          <span>বাছাই করুন</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
