"use client"

import React, { useState } from "react"
import { Heading } from "@medusajs/ui"
import { Loader2 } from "lucide-react"
import { useParams } from "next/navigation"
import { useCart } from "@lib/hooks/use-cart"
import { formatPrice, formatSize } from "@lib/util/money"
import {
  AppliedPromotionsList,
  CollapsiblePromoInput,
  InlineSkeleton,
} from "@modules/cart/components/shared"

const Summary = () => {
  const params = useParams()
  const countryCode = (params?.countryCode as string) || "bd"
  const [isNavigating, setIsNavigating] = useState(false)

  const {
    summary,
    isSummarySkeleton,
    isPromoMutating,
    promoError,
    applyPromoCode,
    removePromoCode,
    clearPromoError,
    flushSync,
  } = useCart()

  const handleCheckout = async () => {
    if (isNavigating) return
    setIsNavigating(true)
    try {
      await flushSync()
    } catch {}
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

        {(summary.discountTotal > 0 || isSummarySkeleton) && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-emerald-700 dark:text-emerald-400 font-medium">
              ডিসকাউন্ট
            </span>
            {isSummarySkeleton ? (
              <InlineSkeleton className="h-4 w-16 bg-emerald-100/90 dark:bg-emerald-900/50" />
            ) : (
              <span
                className="text-emerald-600 dark:text-emerald-400 font-semibold tabular-nums whitespace-nowrap"
                data-testid="cart-discount"
              >
                - {formatPrice(summary.discountTotal)}
              </span>
            )}
          </div>
        )}

        {summary.shippingTotal > 0 && !isSummarySkeleton && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-zinc-600 dark:text-zinc-400">ডেলিভারি চার্জ</span>
            <span
              className="font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums whitespace-nowrap"
              data-testid="cart-shipping"
            >
              {formatPrice(summary.shippingTotal)}
            </span>
          </div>
        )}

        {(summary.promotions.length > 0 || isSummarySkeleton) && (
          <div className="pt-1">
            <AppliedPromotionsList
              promotions={summary.promotions}
              isSkeleton={isSummarySkeleton}
              isMutating={isPromoMutating}
              onRemovePromo={removePromoCode}
            />
          </div>
        )}

        <div className="pt-1">
          <CollapsiblePromoInput
            onApply={applyPromoCode}
            isLoading={isPromoMutating}
            error={promoError}
            onClearError={clearPromoError}
          />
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
            {formatPrice(summary.payableTotal)}
          </span>
        )}
      </div>

      {(summary.totalSavings > 0 || isSummarySkeleton) && (
        <div className="px-3.5 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-200 flex flex-col gap-0.5">
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold">
            <span>মোট সাশ্রয় হয়েছে</span>
            {isSummarySkeleton ? (
              <InlineSkeleton className="h-4 w-16 bg-emerald-100/90 dark:bg-emerald-900/50" />
            ) : (
              <span className="font-bold tabular-nums whitespace-nowrap">
                {formatPrice(summary.totalSavings)}
              </span>
            )}
          </div>
          {!isSummarySkeleton && summary.compareAtSavings > 0 && summary.discountTotal > 0 && (
            <span className="text-[11px] text-emerald-700/85 dark:text-emerald-300/85 tabular-nums">
              (পণ্য ছাড় {formatPrice(summary.compareAtSavings)} + প্রোমো {formatPrice(summary.discountTotal)})
            </span>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={handleCheckout}
        disabled={isNavigating}
        data-testid="checkout-button"
        className="w-full h-12 rounded-xl bg-[#f26522] hover:bg-[#e05514] active:scale-[0.99] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-all shadow-md shadow-orange-500/25 cursor-pointer disabled:opacity-80"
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
