"use client"

import React, { useEffect } from "react"
import { Heading } from "@medusajs/ui"
import { useParams } from "next/navigation"
import { HttpTypes } from "@medusajs/types"
import { useCheckoutCart } from "@lib/hooks/use-checkout-cart"
import { formatPrice, formatSize } from "@lib/util/money"
import { optimizeCloudinaryUrl } from "@lib/util/media-helpers"
import {
  AppliedPromotionsList,
  CollapsiblePromoInput,
  InlineSkeleton,
  ItemSavingsLine,
} from "@modules/cart/components/shared"

const CheckoutSummary = ({ cart: initialCart }: { cart: HttpTypes.StoreCart | any }) => {
  const params = useParams()
  const countryCode = (params?.countryCode as string) || "bd"

  const {
    cart,
    items,
    summary,
    isPromoMutating,
    isShippingMutating,
    isCheckoutBusy,
    promoError,
    clearPromoError,
    applyPromoCode,
    removePromoCode,
  } = useCheckoutCart(initialCart)

  // Redirect back to store if cart becomes empty on server
  useEffect(() => {
    if (cart && items.length === 0) {
      window.location.href = `/${countryCode}/store`
    }
  }, [cart, items.length, countryCode])

  const shippingMethod = (cart as any)?.shipping_methods?.at?.(-1)
  const rawShippingAmount = Number(
    shippingMethod?.amount ?? (summary.shippingTotal > 0 ? summary.shippingTotal : 0)
  )
  const effectiveShipping = summary.isFreeShipping
    ? 0
    : summary.shippingTotal > 0
    ? summary.shippingTotal
    : rawShippingAmount
  const freeShippingSaved = summary.isFreeShipping && rawShippingAmount > 0 ? rawShippingAmount : 0
  const promoPlusShippingSavings = summary.discountTotal + freeShippingSaved
  const checkoutPayableTotal = Math.max(0, summary.subtotal - summary.discountTotal + effectiveShipping)
  const totalSavingsWithShipping = summary.totalSavings + freeShippingSaved

  return (
    <div className="relative lg:sticky lg:top-6 flex flex-col w-full">
      <div className="w-full bg-white dark:bg-zinc-900 rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-stone-200/80 dark:border-zinc-800 shadow-2xs flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 mb-1 border-b border-stone-200/80 dark:border-zinc-800">
          <Heading
            level="h2"
            className="text-base sm:text-lg font-bold text-gray-900 dark:text-zinc-100"
          >
            অর্ডারের সারসংক্ষেপ ({formatSize(String(summary.totalItems))}টি পণ্য)
          </Heading>
        </div>

        {/* 1. Products List (3-Line Cards matching Cart Drawer & Cart Page) */}
        <div className="flex flex-col divide-y divide-zinc-100 dark:divide-zinc-800">
          {items.map((item) => {
            const showItemSavingsSkeleton =
              isPromoMutating &&
              (item.savingsAmount > 0 || item.isFreeItem || item.itemPromotions.length > 0)

            return (
              <div
                key={item.variantId || item.id}
                className="relative py-3.5 flex items-center gap-3 transition-colors"
                data-testid="checkout-item"
              >
                {/* Square Padded Image Card (matching Cart Drawer & Cart Page) */}
                <div className="w-16 h-16 sm:w-20 sm:h-20 p-1.5 rounded-xl overflow-hidden bg-stone-100 dark:bg-zinc-800/90 shrink-0 flex items-center justify-center">
                  {item.thumbnail ? (
                    <img
                      src={optimizeCloudinaryUrl(item.thumbnail, 180)}
                      alt={item.title}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    <div className="w-full h-full rounded-lg flex items-center justify-center bg-amber-50 dark:bg-zinc-900 text-xl">
                      🍯
                    </div>
                  )}
                </div>

                {/* 3-Line Details */}
                <div className="flex-1 min-w-0 flex flex-col justify-center">
                  {/* Line 1: Title & Variant */}
                  <div className="flex items-center gap-1 min-w-0">
                    <h4
                      className="text-xs sm:text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate min-w-0"
                      title={`${item.title} ${item.variantTitle ? `(${formatSize(item.variantTitle)})` : ""}`}
                    >
                      {item.title}
                    </h4>
                    {item.variantTitle && (
                      <span className="shrink-0 text-[11px] text-zinc-500 dark:text-zinc-400">
                        ({formatSize(item.variantTitle)})
                      </span>
                    )}
                  </div>

                  {/* Line 2: Qty × Unit Price (Left) + Strikethrough & Current Total (Right) */}
                  <div className="flex items-center justify-between gap-2 mt-1.5">
                    <div className="flex items-center gap-1 text-xs text-zinc-600 dark:text-zinc-300 select-none tabular-nums">
                      <span className="font-medium text-zinc-900 dark:text-zinc-100">
                        {formatSize(String(item.quantity))} টি
                      </span>
                      <span className="text-zinc-400">×</span>
                      <span className="font-medium text-zinc-800 dark:text-zinc-200">
                        {item.isFreeItem ? "ফ্রি" : formatPrice(item.unitPrice)}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-1.5 shrink-0 min-h-[20px] tabular-nums whitespace-nowrap">
                      {isPromoMutating ? (
                        <InlineSkeleton className="h-4 w-16" />
                      ) : (
                        <>
                          {item.savingsAmount > 0 && item.originalTotal > item.currentTotal && (
                            <span className="line-through text-[11px] text-zinc-400 dark:text-zinc-500">
                              {formatPrice(item.originalTotal)}
                            </span>
                          )}
                          <span className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100">
                            {item.isFreeItem ? (
                              <span className="text-emerald-600 dark:text-emerald-400">ফ্রি</span>
                            ) : (
                              formatPrice(item.currentTotal)
                            )}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Line 3: Promo Tag(s) (Left) + Savings (Right) */}
                  <ItemSavingsLine
                    savingsAmount={item.savingsAmount}
                    isFreeItem={item.isFreeItem}
                    itemPromotions={item.itemPromotions}
                    isSkeleton={showItemSavingsSkeleton}
                  />
                </div>
              </div>
            )
          })}
        </div>

        <div className="h-px w-full bg-zinc-200 dark:bg-zinc-800 my-3.5" />

        {/* 2. Server-First Totals & Promotions */}
        <div className="flex flex-col gap-y-2.5 text-xs sm:text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-zinc-600 dark:text-zinc-400">পণ্যের মোট মূল্য</span>
            <span
              data-testid="cart-subtotal"
              className="text-zinc-900 dark:text-zinc-100 font-semibold tabular-nums whitespace-nowrap"
            >
              {formatPrice(summary.subtotal)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-zinc-600 dark:text-zinc-400">ডেলিভারি চার্জ</span>
            {isShippingMutating ? (
              <InlineSkeleton className="h-4 w-14" />
            ) : summary.isFreeShipping ? (
              <div data-testid="cart-shipping" className="flex items-center gap-1.5 tabular-nums whitespace-nowrap">
                {rawShippingAmount > 0 && (
                  <span className="line-through text-zinc-400 dark:text-zinc-500 text-xs">
                    {formatPrice(rawShippingAmount)}
                  </span>
                )}
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                  ফ্রি
                </span>
              </div>
            ) : (
              <span
                data-testid="cart-shipping"
                className="text-zinc-900 dark:text-zinc-100 font-semibold tabular-nums whitespace-nowrap"
              >
                {effectiveShipping > 0 ? formatPrice(effectiveShipping) : "ডেলিভারি এলাকা অনুযায়ী"}
              </span>
            )}
          </div>

          {summary.compareAtSavings > 0 && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                পণ্য ছাড়
              </span>
              <span
                className="text-emerald-600 dark:text-emerald-400 font-semibold tabular-nums whitespace-nowrap"
                data-testid="cart-product-discount"
              >
                - {formatPrice(summary.compareAtSavings)}
              </span>
            </div>
          )}

          {(summary.discountTotal > 0 || isPromoMutating) && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                প্রোমো ছাড়
              </span>
              {isPromoMutating ? (
                <InlineSkeleton className="h-4 w-16 bg-emerald-100/90 dark:bg-emerald-900/50" />
              ) : (
                <span
                  className="text-emerald-600 dark:text-emerald-400 font-semibold tabular-nums whitespace-nowrap"
                  data-testid="cart-promo-discount"
                >
                  - {formatPrice(summary.discountTotal)}
                </span>
              )}
            </div>
          )}

          {(totalSavingsWithShipping > 0 || isCheckoutBusy) && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                মোট সাশ্রয় হয়েছে
                {!isCheckoutBusy &&
                  summary.compareAtSavings > 0 &&
                  promoPlusShippingSavings > 0 && (
                    <span className="ml-1 text-[11px] opacity-85">
                      (পণ্য ছাড় + প্রোমো)
                    </span>
                  )}
                :
              </span>
              {isCheckoutBusy ? (
                <InlineSkeleton className="h-4 w-16 bg-emerald-100/90 dark:bg-emerald-900/50" />
              ) : (
                <span
                  className="text-emerald-600 dark:text-emerald-400 font-semibold tabular-nums whitespace-nowrap"
                  data-testid="cart-discount"
                >
                  {formatPrice(totalSavingsWithShipping)}
                </span>
              )}
            </div>
          )}

          {/* Applied Promotions Pills (same as Cart Drawer & Cart Page) */}
          {(summary.promotions.length > 0 || isPromoMutating) && (
            <div className="pt-0.5">
              <AppliedPromotionsList
                promotions={summary.promotions}
                isSkeleton={isPromoMutating}
                isMutating={isPromoMutating}
                onRemovePromo={removePromoCode}
              />
            </div>
          )}

          {/* Collapsible Promo Code Input (same as Cart Drawer & Cart Page) */}
          <div className="pt-0.5">
            <CollapsiblePromoInput
              onApply={applyPromoCode}
              isLoading={isPromoMutating}
              error={promoError}
              onClearError={clearPromoError}
            />
          </div>
        </div>

        <div className="h-px w-full bg-zinc-200 dark:bg-zinc-800 my-3.5" />

        {/* Grand Total */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-base sm:text-lg text-zinc-900 dark:text-zinc-100 font-bold">
            সর্বমোট বিল
          </span>
          {isCheckoutBusy ? (
            <InlineSkeleton className="h-7 w-24" />
          ) : (
            <span
              className="text-xl sm:text-2xl text-amber-700 dark:text-amber-500 font-bold tabular-nums whitespace-nowrap"
              data-testid="cart-total"
            >
              {formatPrice(checkoutPayableTotal)}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export default CheckoutSummary
