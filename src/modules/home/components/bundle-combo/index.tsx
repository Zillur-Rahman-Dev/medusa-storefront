"use client"

import React, { useState } from "react"
import Image from "next/image"
import { Gift, CheckCircle2, ShoppingCart, Loader2 } from "lucide-react"
import { formatPrice } from "@lib/util/money"
import { addToCart } from "@lib/data/cart"
import { HoneyProductItem } from "@modules/products/components/honey-product-card"

type BundleComboProps = {
  products?: HoneyProductItem[]
  title?: string
  subtitle?: string
  discountBadge?: string
  comboPrice?: number
  originalPrice?: number
  freeGiftNote?: string
}

const FALLBACK_HONEY_IMAGES = [
  "https://res.cloudinary.com/dqseoiw8p/image/upload/v1794167286/c5582ba6-d0c3-43b3-afbf-57ead15f9b54_imgi_138_c9eefb3810ff098b0fc9651e2e21f012.jpg.jpg",
  "https://res.cloudinary.com/dqseoiw8p/raw/upload/v1794166098/e9b3e553-c496-419a-a1ca-e817d73045f1_imgi_176_1751782381-whatsapp-image-2025-07-05-at-9.47.28-pm.jpg",
  "https://res.cloudinary.com/dqseoiw8p/image/upload/v1794167194/2f318c58-a2a2-48bc-80e6-56ccd4b5a553_imgi_176_1751782381-whatsapp-image-2025-07-05-at-9.47.28-pm.jpg.jpg",
]

export default function BundleCombo({
  products = [],
  title = "ফ্যামিলি মেগা কম্বো প্যাকেজ",
  subtitle = "খলিশা + সরিষা + কালোজিরা মধুর পূর্ণাঙ্গ স্বাস্থ্য প্যাকেজ",
  discountBadge = "🎁 ১৫% স্পেশাল সাশ্রয়",
  comboPrice,
  originalPrice,
  freeGiftNote = "🎁 সাথে পাচ্ছেন ১টি প্রিমিয়াম কাঠের মধুর চামচ সম্পূর্ণ ফ্রি!",
}: BundleComboProps) {
  const [isAdding, setIsAdding] = useState(false)
  const [isAdded, setIsAdded] = useState(false)

  if (!products || products.length === 0) return null

  // Ensure up to 3 products are in this bundle
  const items = products.slice(0, 3)

  // Calculate prices dynamically if not explicitly overridden
  const calcOriginal =
    originalPrice ||
    items.reduce((acc, it) => acc + (it.regularPrice || it.price || 1000), 0)
  const calcCombo = comboPrice || Math.round(calcOriginal * 0.85)
  const savings = Math.max(0, calcOriginal - calcCombo)

  const handleAddBundle = async () => {
    try {
      setIsAdding(true)

      // Add each item in the bundle to the cart
      for (const item of items) {
        if (item.variantId) {
          await addToCart({
            variantId: item.variantId,
            quantity: 1,
            countryCode: "bd",
          })
        }
      }

      setIsAdded(true)

      // Broadcast cart event to open cart drawer smoothly
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("cart:item-added", {
            detail: {
              openDrawer: true,
            },
          })
        )
      }

      setTimeout(() => setIsAdded(false), 3000)
    } catch (err) {
      console.error("Bundle add error:", err)
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <section className="w-full py-10 sm:py-14 bg-gradient-to-b from-amber-50/40 via-white to-amber-50/20 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 border-y border-amber-200/50 dark:border-zinc-800 transition-colors">
      <div className="content-container">
        <div className="max-w-4xl mx-auto rounded-[28px] sm:rounded-[36px] bg-white dark:bg-zinc-900 border border-amber-200/80 dark:border-zinc-800 p-6 sm:p-10 shadow-xl shadow-amber-500/5 dark:shadow-black/40">
          {/* Header */}
          <div className="text-center max-w-xl mx-auto space-y-2.5 mb-8 sm:mb-10">
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-black bg-[#0D7A53] hover:bg-[#0A6343] text-white shadow-sm transition-colors">
              <Gift className="w-3.5 h-3.5" />
              <span>{discountBadge}</span>
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-zinc-900 dark:text-white tracking-tight leading-snug">
              {title}
            </h2>
            <p className="text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-400 max-w-lg mx-auto">
              {subtitle}
            </p>
          </div>

          {/* Bundle 3-Items Grid (Matching reference design) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-8 sm:mb-10">
            {items.map((prod, idx) => {
              const fallbackImg = FALLBACK_HONEY_IMAGES[idx % FALLBACK_HONEY_IMAGES.length]
              const displayImg = prod.thumbnail || fallbackImg

              return (
                <div
                  key={prod.id}
                  className="relative flex items-center gap-3.5 sm:flex-col sm:text-center p-4 sm:p-6 rounded-2xl bg-[#FBFBFA] dark:bg-zinc-850 border border-zinc-200/90 dark:border-zinc-800/80 hover:border-amber-400 dark:hover:border-amber-500/50 hover:shadow-md transition-all group"
                >
                  <div className="w-20 h-20 sm:w-28 sm:h-28 relative flex items-center justify-center p-2 mb-1 sm:mb-2 bg-white dark:bg-zinc-800 rounded-xl overflow-hidden shadow-xs shrink-0">
                    <img
                      src={displayImg}
                      alt={prod.title}
                      loading="lazy"
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 block mb-0.5 tracking-wide">
                      আইটেম #{idx + 1}
                    </span>
                    <h4 className="text-sm sm:text-base font-extrabold text-zinc-900 dark:text-zinc-100 truncate">
                      {prod.title}
                    </h4>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium block mt-0.5">
                      {prod.weight || "১ কেজি"}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Pricing & Order Card */}
          <div className="bg-[#FFFDF5] dark:bg-zinc-850 rounded-2xl p-5 sm:p-6 border border-amber-300/80 dark:border-amber-900/60 flex flex-col sm:flex-row items-center justify-between gap-5 shadow-xs">
            <div className="space-y-1.5 text-center sm:text-left">
              <div className="flex items-baseline justify-center sm:justify-start gap-2.5 flex-wrap">
                <span className="text-3xl sm:text-4xl font-black text-[#D9531E] dark:text-amber-400 tracking-tight">
                  {formatPrice(calcCombo)}
                </span>
                <span className="text-base sm:text-lg text-zinc-400 dark:text-zinc-500 line-through font-bold">
                  {formatPrice(calcOriginal)}
                </span>
                <span className="text-xs font-black text-[#0A6343] bg-[#D1F7E2] px-2.5 py-0.5 rounded-md border border-[#A3EBC5]">
                  সাশ্রয়: {formatPrice(savings)}!
                </span>
              </div>
              <p className="text-xs sm:text-[13px] text-zinc-700 dark:text-zinc-300 font-bold flex items-center justify-center sm:justify-start gap-1.5">
                {freeGiftNote}
              </p>
            </div>

            {/* Action Button */}
            <button
              type="button"
              onClick={handleAddBundle}
              disabled={isAdding}
              className="w-full sm:w-auto px-7 py-4 rounded-xl bg-gradient-to-r from-[#F05A22] to-[#E3480B] hover:from-[#E3480B] hover:to-[#CF3B02] active:scale-95 text-white font-black text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-lg shadow-orange-500/25 transition-all cursor-pointer disabled:opacity-50"
            >
              {isAdding ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>কার্টে যোগ হচ্ছে...</span>
                </>
              ) : isAdded ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-white" />
                  <span>কম্বো কার্টে যোগ হয়েছে!</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="w-5 h-5 fill-white" />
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
