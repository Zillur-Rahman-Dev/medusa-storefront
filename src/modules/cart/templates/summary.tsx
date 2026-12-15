"use client"

import React, { useState } from "react"
import { Heading } from "@medusajs/ui"
import { Loader2 } from "lucide-react"
import { useParams } from "next/navigation"
import { useCart } from "@lib/hooks/use-cart"
import { formatPrice, formatSize } from "@lib/util/money"
import { InlineSkeleton } from "@modules/cart/components/shared"

const Summary = () => {
  const params = useParams()
  const countryCode = (params?.countryCode as string) || "bd"
  const [isNavigating, setIsNavigating] = useState(false)

  const {
    summary,
    hasStockIssues,
    isSummarySkeleton,
    flushSync,
  } = useCart()

  const cartPayableTotal = summary.subtotal

  const handleCheckout = async () => {
    if (isNavigating || hasStockIssues) return
    setIsNavigating(true)
    let ok = false
    try {
      ok = await flushSync()
    } catch {}
    if (!ok) {
      setIsNavigating(false)
      return
    }
    window.location.href = `/${countryCode}/checkout`
  }

  return (
    <div className="flex flex-col gap-y-4">
      <Heading
        level="h2"
        className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100"
      >
        অর্ডার বিবরণ ({formatSize(String(summary.totalItems))} টি পণ্য)
      </Heading>

      <div className="flex flex-col gap-y-2.5 text-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-zinc-600 dark:text-zinc-400">পণ্যের মোট মূল্য</span>
          {isSummarySkeleton ? (
            <InlineSkeleton className="h-4 w-20" />
          ) : (
            <span
              data-testid="cart-subtotal"
              className="font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums whitespace-nowrap"
            >
              {formatPrice(summary.subtotal)}
            </span>
          )}
        </div>
      </div>

      <div className="h-px w-full bg-zinc-200 dark:bg-zinc-800" />

      <div className="flex items-center justify-between gap-2">
        <span className="font-bold text-base sm:text-lg text-zinc-900 dark:text-zinc-100">
          মোট
        </span>
        {isSummarySkeleton ? (
          <InlineSkeleton className="h-7 w-24" />
        ) : (
          <span
            className="text-xl font-bold text-zinc-900 dark:text-zinc-100 tabular-nums whitespace-nowrap"
            data-testid="cart-total"
          >
            {formatPrice(cartPayableTotal)}
          </span>
        )}
      </div>

      {summary.compareAtSavings > 0 && (
        <div className="px-3.5 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-200 flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold">
          <span>সাশ্রয় হয়েছে</span>
          {isSummarySkeleton ? (
            <InlineSkeleton className="h-4 w-16 bg-emerald-100/90 dark:bg-emerald-900/50" />
          ) : (
            <span className="font-bold tabular-nums whitespace-nowrap">
              {formatPrice(summary.compareAtSavings)}
            </span>
          )}
        </div>
      )}

      {hasStockIssues && (
        <div className="px-3 py-2 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-xs font-semibold text-red-700 dark:text-red-300">
          কার্টে স্টক শেষ বা অতিরিক্ত পরিমাণ রয়েছে। চেকআউট করতে অনুগ্রহ করে ঠিক করুন।
        </div>
      )}

      <button
        type="button"
        onClick={handleCheckout}
        disabled={isNavigating || hasStockIssues}
        data-testid="checkout-button"
        className="w-full h-12 rounded-xl bg-[#f26522] hover:bg-[#e05514] active:scale-[0.99] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-all shadow-md shadow-orange-500/25 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isNavigating ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>আপনার অর্ডারটি প্রস্তুত হচ্ছে...</span>
          </>
        ) : (
          <span>অর্ডার সম্পন্ন করুন</span>
        )}
      </button>
    </div>
  )
}

export default Summary
