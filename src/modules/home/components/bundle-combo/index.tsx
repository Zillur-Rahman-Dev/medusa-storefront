"use client"

import React, { useState } from "react"
import { Gift, CheckCircle2, ShoppingCart, Loader2, Plus, Sparkles } from "lucide-react"
import { formatPrice } from "@lib/util/money"
import { useCart } from "@lib/hooks/use-cart"
import { HoneyProductItem } from "@modules/products/components/honey-product-card"

type BundleComboProps = {
  products?: HoneyProductItem[]
  title?: string
  subtitle?: string
  discountBadge?: string
  comboPrice?: number
  originalPrice?: number
  freeGiftNote?: string
  promoCode?: string
  isAutomatic?: boolean
  discountType?: "percentage" | "fixed"
  discountValue?: number
}

const FALLBACK_HONEY_IMAGES = [
  "https://res.cloudinary.com/dqseoiw8p/image/upload/v1794167286/c5582ba6-d0c3-43b3-afbf-57ead15f9b54_imgi_138_c9eefb3810ff098b0fc9651e2e21f012.jpg.jpg",
  "https://res.cloudinary.com/dqseoiw8p/raw/upload/v1794166098/e9b3e553-c496-419a-a1ca-e817d73045f1_imgi_176_1751782381-whatsapp-image-2025-07-05-at-9.47.28-pm.jpg",
  "https://res.cloudinary.com/dqseoiw8p/image/upload/v1794167194/2f318c58-a2a2-48bc-80e6-56ccd4b5a553_imgi_176_1751782381-whatsapp-image-2025-07-05-at-9.47.28-pm.jpg.jpg",
]

export default function BundleCombo({
  products = [],
  title = "ফ্যামিলি মেগা কম্বো প্যাকেজ",
  subtitle,
  discountBadge,
  comboPrice,
  originalPrice,
  freeGiftNote,
  promoCode,
  isAutomatic = true,
  discountType = "percentage",
  discountValue = 15,
}: BundleComboProps) {
  const [isAdding, setIsAdding] = useState(false)
  const [isAdded, setIsAdded] = useState(false)
  const { addItemsBatch } = useCart()

  if (!products || products.length === 0) return null

  // Ensure up to 3 products are in this bundle
  const items = products.slice(0, 3)

  // Calculate prices dynamically if not explicitly overridden
  const calcOriginal =
    originalPrice ||
    items.reduce((acc, it) => acc + (it.regularPrice || it.price || 1000), 0)
  const calcCombo =
    comboPrice ||
    (discountType === "fixed"
      ? Math.max(0, calcOriginal - discountValue)
      : Math.round(calcOriginal * (1 - discountValue / 100)))
  const savings = Math.max(0, calcOriginal - calcCombo)

  const handleAddBundle = async () => {
    try {
      setIsAdding(true)

      await addItemsBatch(
        items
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
      setTimeout(() => setIsAdded(false), 3000)
    } catch (err) {
      console.error("Bundle add error:", err)
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <section className="w-full py-5 sm:py-7 bg-gradient-to-b from-amber-50/50 via-white to-amber-50/30 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 border-y border-amber-200/50 dark:border-zinc-800 transition-colors">
      <div className="content-container">
        {/* Compact, Low-Height Container */}
        <div className="max-w-4xl mx-auto rounded-2xl sm:rounded-3xl bg-white dark:bg-zinc-900 border border-amber-200/90 dark:border-zinc-800 p-4 sm:p-5 shadow-lg shadow-amber-500/5 dark:shadow-black/30">
          
          {/* Header Row: Compact horizontal alignment */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-3 border-b border-amber-100 dark:border-zinc-800/80">
            <div className="flex items-center gap-2.5 flex-wrap">
              {discountBadge && discountBadge.trim().length > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-[#0D7A53] text-white shadow-xs">
                  <Gift className="w-3 h-3 shrink-0" />
                  <span>{discountBadge}</span>
                </span>
              )}
              <h2 className="text-base sm:text-lg md:text-xl font-black text-zinc-900 dark:text-white tracking-tight">
                {title}
              </h2>
              {subtitle && subtitle.trim().length > 0 && (
                <>
                  <span className="hidden md:inline text-xs text-zinc-400">•</span>
                  <p className="text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                    {subtitle}
                  </p>
                </>
              )}
            </div>

            {/* Free Gift Pill: Shown ONLY when freeGiftNote is defined in promotion metadata */}
            {freeGiftNote && freeGiftNote.trim().length > 0 && (
              <span className="self-start sm:self-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-zinc-800 text-amber-900 dark:text-amber-300 border border-amber-200/70 dark:border-zinc-700 text-[11px] font-bold">
                <Sparkles className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                <span className="truncate">{freeGiftNote}</span>
              </span>
            )}
          </div>

          {/* 3-Item Micro Cards in Connected Row with '+' Connectors */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 relative">
            {items.map((prod, idx) => {
              const fallbackImg = FALLBACK_HONEY_IMAGES[idx % FALLBACK_HONEY_IMAGES.length]
              const displayImg = prod.thumbnail || fallbackImg

              return (
                <div
                  key={prod.id}
                  className="relative flex items-center gap-3 p-2.5 sm:p-3 rounded-xl bg-[#FBFBFA] dark:bg-zinc-850 border border-zinc-200/80 dark:border-zinc-800 hover:border-amber-400 dark:hover:border-amber-500/50 hover:shadow-sm transition-all"
                >
                  {/* Plus Icon between items on tablet/desktop */}
                  {idx > 0 && (
                    <div className="hidden sm:flex absolute -left-3.5 top-1/2 -translate-y-1/2 z-10 w-5 h-5 rounded-full bg-amber-500 text-zinc-950 items-center justify-center shadow-xs border border-white dark:border-zinc-900 pointer-events-none">
                      <Plus className="w-3 h-3 stroke-[3]" />
                    </div>
                  )}

                  {/* Bottle Thumbnail */}
                  <div className="w-12 h-12 sm:w-14 sm:h-14 relative flex items-center justify-center p-1 bg-white dark:bg-zinc-800 rounded-lg overflow-hidden border border-zinc-100 dark:border-zinc-700 shrink-0">
                    <img
                      src={displayImg}
                      alt={prod.title}
                      loading="lazy"
                      className="w-full h-full object-contain"
                    />
                  </div>

                  {/* Title & Info */}
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 block leading-tight">
                      আইটেম #{idx + 1}
                    </span>
                    <h4 className="text-xs sm:text-[13px] font-extrabold text-zinc-900 dark:text-zinc-100 truncate leading-snug">
                      {prod.title}
                    </h4>
                    <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium block">
                      {prod.weight || "১ কেজি"}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Pricing & Order Row: Streamlined Horizontal Action Strip */}
          <div className="mt-3 pt-3 border-t border-amber-100 dark:border-zinc-800/80 flex flex-col sm:flex-row items-center justify-between gap-3">
            {/* Price block */}
            <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
              <span className="text-2xl sm:text-3xl font-black text-[#D9531E] dark:text-amber-400 tracking-tight">
                {formatPrice(calcCombo)}
              </span>
              <span className="text-xs sm:text-sm text-zinc-400 dark:text-zinc-500 line-through font-bold">
                {formatPrice(calcOriginal)}
              </span>
              <span className="text-[11px] font-black text-[#0A6343] bg-[#D1F7E2] px-2 py-0.5 rounded-md border border-[#A3EBC5]">
                সাশ্রয়: {formatPrice(savings)}!
              </span>
            </div>

            {/* Action Button */}
            <button
              type="button"
              onClick={handleAddBundle}
              disabled={isAdding}
              className="w-full sm:w-auto px-6 py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-[#F05A22] to-[#E3480B] hover:from-[#E3480B] hover:to-[#CF3B02] active:scale-95 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-orange-500/20 transition-all cursor-pointer disabled:opacity-50"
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
                  <ShoppingCart className="w-4 h-4 fill-white" />
                  <span>সম্পূর্ণ কম্বো কার্টে যোগ করুন</span>
                </>
              )}
            </button>
          </div>

        </div>
      </div>
    </section>
  )
}
