"use client"

import React, { useEffect, useState, useTransition } from "react"
import { createPortal } from "react-dom"
import { useParams, usePathname, useRouter } from "next/navigation"
import {
  ArrowRight,
  Loader2,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useCart } from "@lib/hooks/use-cart"
import { MAX_ITEM_QUANTITY } from "@lib/util/cart-helpers"
import { formatPrice, formatSize } from "@lib/util/money"
import {
  AppliedPromotionsList,
  CollapsiblePromoInput,
  FreeDeliveryBar,
  InlineSkeleton,
  ItemSavingsLine,
} from "@modules/cart/components/shared"

export default function CartDropdown() {
  const router = useRouter()
  const params = useParams()
  const pathname = usePathname()
  const countryCode = (params?.countryCode as string) || "bd"
  const isCheckoutPage = pathname?.includes("/checkout")
  const isCartPage = pathname?.endsWith("/cart") || pathname?.includes("/cart?")

  const {
    items,
    summary,
    freeShippingProgress,
    isInitialLoading,
    isDrawerOpen,
    isBadgePulsing,
    toastMessage,
    undoItem,
    skeletonVariantIds,
    dimmedVariantIds,
    isSummarySkeleton,
    isSummaryDimmed,
    isPromoMutating,
    promoError,
    openDrawer,
    closeDrawer,
    dismissToast,
    dismissUndo,
    undoLastDelete,
    updateItemQuantity,
    deleteItem,
    applyPromoCode,
    removePromoCode,
    clearPromoError,
    flushSync,
  } = useCart()

  const [mounted, setMounted] = useState(false)
  const [isCheckingOut, setIsCheckingOut] = useState(false)
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    setMounted(true)
  }, [])

  const isBusyUpdating = isCheckingOut || (isCheckoutPage && isPending && isDrawerOpen)
  const hasItems = items.length > 0

  const handleCheckoutClick = async (e: React.MouseEvent) => {
    e.preventDefault()
    if (isCheckingOut) return
    setIsCheckingOut(true)

    try {
      await flushSync()
    } catch (err) {
      console.error("[CartDropdown] checkout flush error:", err)
    }

    if (isCheckoutPage) {
      startTransition(() => {
        router.refresh()
        setIsCheckingOut(false)
        closeDrawer()
      })
    } else {
      window.location.href = `/${countryCode}/checkout`
    }
  }

  return (
    <div className="h-full flex items-center">
      {/* Header Cart Button with Badge Pop & Pulse */}
      <button
        type="button"
        onClick={openDrawer}
        className="flex flex-col items-center justify-center p-1 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800/60 text-zinc-700 dark:text-zinc-200 transition-colors relative cursor-pointer focus:outline-none"
        data-testid="nav-cart-button"
        aria-label="শপিং কার্ট খুলুন"
      >
        <div className="relative">
          <ShoppingCart className="w-5 h-5 text-zinc-700 dark:text-zinc-200" />
          {summary.totalItems > 0 && (
            <>
              {isBadgePulsing && (
                <span className="absolute -top-1.5 -right-2 min-w-4 h-4 px-1 rounded-full bg-amber-400 animate-ping opacity-75 pointer-events-none" />
              )}
              <span
                className={`absolute -top-1.5 -right-2 font-bold text-[10px] min-w-4 h-4 px-1 rounded-full flex items-center justify-center shadow-sm text-white select-none transition-all duration-500 ease-out ${
                  isBadgePulsing
                    ? "scale-125 bg-amber-500 shadow-md shadow-amber-500/60 ring-2 ring-amber-300"
                    : "scale-100 bg-amber-500"
                }`}
              >
                {formatSize(String(summary.totalItems))}
              </span>
            </>
          )}
        </div>
        <span className="text-[11px] font-semibold mt-0.5 leading-tight">কার্ট</span>
      </button>

      {mounted &&
        createPortal(
          <>
            {/* Sticky Floating Cart Widget on Right Edge */}
            {summary.totalItems > 0 && !isDrawerOpen && !isCheckoutPage && !isCartPage && (
              <button
                type="button"
                onClick={openDrawer}
                className="fixed right-0 top-1/2 -translate-y-1/2 z-[9990] flex flex-col rounded-l-[6px] overflow-hidden shadow-xl hover:shadow-2xl border-l border-y border-[#f26522] cursor-pointer transition-all duration-200 select-none group hover:-translate-x-0.5 active:scale-95"
                aria-label="শপিং কার্ট খুলুন"
              >
                <div className="bg-[#f26522] py-1.5 md:py-2 px-2 md:px-2.5 flex flex-col items-center justify-center text-white min-w-[62px] md:min-w-[76px]">
                  <ShoppingBag className="w-4 h-4 md:w-5 md:h-5 text-white stroke-[2.2] group-hover:scale-105 transition-transform" />
                  <span className="text-[10px] md:text-[11px] font-bold leading-tight mt-0.5 whitespace-nowrap">
                    {formatSize(String(summary.totalItems))} টি পণ্য
                  </span>
                </div>
                <div className="bg-white dark:bg-zinc-900 py-1 md:py-1.5 px-1.5 md:px-2 text-center border-t border-orange-200 dark:border-zinc-800">
                  {isSummarySkeleton ? (
                    <InlineSkeleton className="h-3.5 w-12 mx-auto" />
                  ) : (
                    <span
                      className={`text-[10px] md:text-[11px] sm:text-xs font-black text-[#f26522] tracking-tight leading-none block whitespace-nowrap transition-opacity ${
                        isSummaryDimmed ? "opacity-50" : "opacity-100"
                      }`}
                    >
                      {formatPrice(summary.payableTotal)}
                    </span>
                  )}
                </div>
              </button>
            )}

            {/* Backdrop */}
            <div
              className={`fixed inset-0 bg-black/50 backdrop-blur-[2px] z-[9999] transition-opacity duration-300 ease-in-out ${
                isDrawerOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
              }`}
              onClick={() => {
                if (!isBusyUpdating) closeDrawer()
              }}
              aria-hidden="true"
            />

            {/* Slide-over Drawer Panel */}
            <aside
              className={`fixed inset-y-0 right-0 z-[10000] w-full max-w-[420px] bg-white dark:bg-zinc-900 shadow-2xl flex flex-col h-screen max-h-screen transform transition-transform duration-300 ease-in-out border-l border-zinc-200 dark:border-zinc-800 ${
                isDrawerOpen ? "translate-x-0" : "translate-x-full"
              }`}
              aria-modal="true"
              role="dialog"
            >
              {/* Drawer Header */}
              <div className="p-4 sm:p-5 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between bg-white dark:bg-zinc-900 shrink-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm sm:text-base tracking-wider uppercase text-zinc-900 dark:text-zinc-100">
                    শপিং কার্ট
                  </h3>
                  {summary.totalItems > 0 && (
                    <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                      ({formatSize(String(summary.totalItems))} টি)
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={closeDrawer}
                  disabled={isBusyUpdating}
                  className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer group disabled:opacity-50"
                  aria-label="কার্ট বন্ধ করুন"
                  data-testid="close-cart-drawer"
                >
                  <span>বন্ধ করুন</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>

              {/* Toast Banner */}
              {toastMessage && (
                <div className="mx-4 mt-2 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-200 text-xs font-medium flex items-center justify-between shrink-0">
                  <span>⚠️ {toastMessage}</span>
                  <button
                    type="button"
                    onClick={dismissToast}
                    className="p-0.5 hover:opacity-75 cursor-pointer"
                    aria-label="বার্তা বন্ধ করুন"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Undo Deleted Item Banner */}
              {undoItem && (
                <div className="mx-4 mt-2 px-3 py-2 rounded-lg bg-zinc-900 dark:bg-zinc-800 text-white text-xs flex items-center justify-between gap-2 shrink-0">
                  <span className="truncate">“{undoItem.title}” সরানো হয়েছে</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={undoLastDelete}
                      className="inline-flex items-center gap-1 text-orange-400 hover:text-orange-300 font-bold cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      ফিরিয়ে আনুন
                    </button>
                    <button
                      type="button"
                      onClick={dismissUndo}
                      className="text-zinc-400 hover:text-white cursor-pointer"
                      aria-label="বন্ধ করুন"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Active Checkout Processing Lock */}
              {isBusyUpdating && (
                <div className="absolute inset-0 bg-white/75 dark:bg-zinc-900/75 backdrop-blur-[1px] z-50 flex flex-col items-center justify-center gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
                  <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                    {isCheckoutPage ? "আপডেট সংরক্ষণ করা হচ্ছে..." : "আপনার অর্ডারটি প্রস্তুত হচ্ছে..."}
                  </p>
                </div>
              )}

              {/* Initial Load Full Skeleton (only when cache is completely empty & fetching) */}
              {isInitialLoading ? (
                <div className="flex-1 p-4 space-y-4 overflow-y-auto">
                  {[1, 2, 3].map((k) => (
                    <div key={k} className="flex items-center gap-3 py-2">
                      <InlineSkeleton className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl shrink-0" />
                      <div className="flex-1 space-y-2">
                        <InlineSkeleton className="h-4 w-3/4 block" />
                        <InlineSkeleton className="h-5 w-1/2 block" />
                        <InlineSkeleton className="h-3.5 w-2/5 block" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : hasItems ? (
                <>
                  {/* Free Delivery Progress Bar (when configured in store shipping options) */}
                  {freeShippingProgress && (
                    <div className="px-4 pt-3 shrink-0">
                      <FreeDeliveryBar progress={freeShippingProgress} />
                    </div>
                  )}

                  {/* Scrollable 3-Line Item Cards */}
                  <div className="flex-1 overflow-y-auto min-h-0 px-4 py-1 flex flex-col divide-y divide-zinc-100 dark:divide-zinc-800">
                    {items.map((item) => {
                      const itemKey = item.variantId || item.id
                      const isItemSkeleton =
                        item.isOptimistic || skeletonVariantIds.has(itemKey)
                      const isItemDimmed = !isItemSkeleton && dimmedVariantIds.has(itemKey)

                      return (
                        <div
                          key={itemKey}
                          className="relative py-3 sm:py-3.5 flex items-center gap-3 transition-colors"
                          data-testid="cart-item"
                        >
                          {/* Square Product Image (no border, balanced for 3-line item card) */}
                          <LocalizedClientLink
                            href={`/products/${item.productHandle || ""}`}
                            onClick={closeDrawer}
                            className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-xl overflow-hidden bg-white dark:bg-zinc-800 flex items-center justify-center relative group"
                          >
                            {item.thumbnail ? (
                              <img
                                src={item.thumbnail}
                                alt={item.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                              />
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-amber-50 to-orange-50 dark:from-zinc-800 dark:to-zinc-900 text-amber-700 dark:text-amber-400">
                                <span className="text-xl">🍯</span>
                                <span className="text-[9px]">মধু</span>
                              </div>
                            )}
                            {item.isFreeItem && (
                              <span className="absolute top-0 right-0 bg-emerald-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-bl-md leading-none">
                                ফ্রি
                              </span>
                            )}
                          </LocalizedClientLink>

                          {/* 3-Line Product Details */}
                          <div className="flex-1 min-w-0 flex flex-col justify-center">
                            {/* Line 1: Title & Variant + Delete Icon */}
                            <div className="flex items-start justify-between gap-2 min-w-0">
                              <div className="flex items-center gap-1 min-w-0 flex-1 pr-1">
                                <h4 className="text-xs sm:text-sm font-medium truncate text-zinc-900 dark:text-zinc-100">
                                  <LocalizedClientLink
                                    href={`/products/${item.productHandle || ""}`}
                                    onClick={closeDrawer}
                                    className="hover:text-[#f26522] transition-colors"
                                    data-testid="product-link"
                                    title={`${item.title} (${formatSize(item.variantTitle)})`}
                                  >
                                    {item.title}
                                  </LocalizedClientLink>
                                </h4>
                                {item.variantTitle && (
                                  <span className="shrink-0 text-[11px] text-zinc-500 dark:text-zinc-400">
                                    ({formatSize(item.variantTitle)})
                                  </span>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() => deleteItem(itemKey)}
                                disabled={isCheckingOut}
                                className="p-1 -mt-0.5 -mr-1 text-zinc-400 hover:text-red-500 dark:hover:text-red-400 transition-colors cursor-pointer rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 shrink-0"
                                aria-label="কার্ট থেকে মুছে ফেলুন"
                                title="কার্ট থেকে মুছে ফেলুন"
                                data-testid="cart-item-remove-button"
                              >
                                <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                              </button>
                            </div>

                            {/* Line 2: Stepper [- qty +] (Left) + Price (Right, Exact-size Inline Skeleton or Dim) */}
                            <div className="flex items-center justify-between gap-2 mt-1.5">
                              <div className="inline-flex items-center rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 overflow-hidden">
                                <button
                                  type="button"
                                  onClick={() => updateItemQuantity(itemKey, item.quantity - 1)}
                                  disabled={item.quantity <= 1 || isCheckingOut}
                                  className="w-6 h-6 flex items-center justify-center text-[#f26522] hover:bg-zinc-100 dark:hover:bg-zinc-700 active:scale-95 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                                  aria-label="পরিমাণ কমান"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="px-2 h-6 flex items-center justify-center bg-white dark:bg-zinc-900 border-x border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-800 dark:text-zinc-200 min-w-[24px] select-none">
                                  {formatSize(String(item.quantity))}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateItemQuantity(itemKey, item.quantity + 1)}
                                  disabled={item.quantity >= MAX_ITEM_QUANTITY || isCheckingOut}
                                  className="w-6 h-6 flex items-center justify-center text-[#f26522] hover:bg-zinc-100 dark:hover:bg-zinc-700 active:scale-95 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                                  aria-label="পরিমাণ বাড়ান"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              <div className="flex items-baseline gap-1.5 shrink-0 min-h-[20px] tabular-nums whitespace-nowrap">
                                {isItemSkeleton ? (
                                  <InlineSkeleton className="h-4 w-16" />
                                ) : (
                                  <div
                                    className={`flex items-baseline gap-1.5 transition-opacity duration-150 ${
                                      isItemDimmed ? "opacity-50" : "opacity-100"
                                    }`}
                                  >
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
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Line 3: Savings Amount + Promotion Tag/Logo (Exact-size Inline Skeleton or Dim) */}
                            <ItemSavingsLine
                              savingsAmount={item.savingsAmount}
                              isFreeItem={item.isFreeItem}
                              itemPromotions={item.itemPromotions}
                              isSkeleton={isItemSkeleton}
                              isDimmed={isItemDimmed}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {/* Cart Bottom Section: Promotions, Promo Input, Total, Checkout Button & Underlined Cart Link */}
                  <div className="p-4 sm:p-5 border-t border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col gap-y-2.5 shrink-0">
                    {/* Applied Promotions (Separate pills; Manual has ×, Automatic has no ×) */}
                    {(summary.promotions.length > 0 || isSummarySkeleton) && (
                      <AppliedPromotionsList
                        promotions={summary.promotions}
                        isSkeleton={isSummarySkeleton}
                        isDimmed={isSummaryDimmed}
                        isMutating={isPromoMutating}
                        onRemovePromo={removePromoCode}
                      />
                    )}

                    {/* Collapsible Promo Code Input */}
                    <CollapsiblePromoInput
                      onApply={applyPromoCode}
                      isLoading={isPromoMutating}
                      error={promoError}
                      onClearError={clearPromoError}
                    />

                    {/* Total Savings Strip */}
                    {(summary.totalSavings > 0 || isSummarySkeleton) && (
                      <div className="flex items-center justify-between gap-2 text-xs min-h-[18px]">
                        <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                          মোট সাশ্রয় হয়েছে:
                          {!isSummarySkeleton && summary.compareAtSavings > 0 && summary.discountTotal > 0 && (
                            <span className="ml-1 text-[10px] opacity-80">
                              (পণ্য ছাড় + প্রোমো)
                            </span>
                          )}
                        </span>
                        {isSummarySkeleton ? (
                          <InlineSkeleton className="h-3.5 w-16 bg-emerald-100/90 dark:bg-emerald-900/50" />
                        ) : (
                          <span
                            className={`font-bold text-emerald-700 dark:text-emerald-400 tabular-nums whitespace-nowrap transition-opacity duration-150 ${
                              isSummaryDimmed ? "opacity-50" : "opacity-100"
                            }`}
                          >
                            {formatPrice(summary.totalSavings)}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Shipping Charge (if already attached to cart) */}
                    {summary.shippingTotal > 0 && !isSummarySkeleton && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-600 dark:text-zinc-400">ডেলিভারি চার্জ</span>
                        <span className={`font-medium text-zinc-800 dark:text-zinc-200 ${isSummaryDimmed ? "opacity-50" : ""}`}>
                          {formatPrice(summary.shippingTotal)}
                        </span>
                      </div>
                    )}

                    {/* Total Price Row */}
                    <div className="flex items-center justify-between text-base pt-0.5">
                      <span className="font-normal text-zinc-800 dark:text-zinc-300">
                        মোট:
                      </span>
                      {isSummarySkeleton ? (
                        <InlineSkeleton className="h-6 w-24" />
                      ) : (
                        <span
                          className={`text-lg font-bold text-zinc-900 dark:text-zinc-100 tabular-nums whitespace-nowrap transition-opacity duration-150 ${
                            isSummaryDimmed ? "opacity-50" : "opacity-100"
                          }`}
                          data-testid="cart-subtotal"
                        >
                          {formatPrice(summary.payableTotal)}
                        </span>
                      )}
                    </div>

                    {/* Highlighted Orange CHECKOUT Button */}
                    <button
                      type="button"
                      onClick={handleCheckoutClick}
                      disabled={isBusyUpdating}
                      className="w-full h-12 rounded-xl bg-[#f26522] hover:bg-[#e05514] active:scale-[0.99] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-all shadow-md shadow-orange-500/25 cursor-pointer disabled:opacity-80 tracking-wide"
                    >
                      {isBusyUpdating ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span>{isCheckoutPage ? "আপডেট সংরক্ষণ হচ্ছে..." : "আপনার অর্ডারটি প্রস্তুত হচ্ছে..."}</span>
                        </>
                      ) : (
                        <span>{isCheckoutPage ? "আপডেট সংরক্ষণ করুন" : "অর্ডার সম্পন্ন করুন"}</span>
                      )}
                    </button>

                    {/* Plain Text Underlined Link to Cart Page (NOT highlighted) */}
                    {!isCheckoutPage && (
                      <LocalizedClientLink
                        href="/cart"
                        onClick={closeDrawer}
                        className="block text-center text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 underline underline-offset-4 transition-colors py-0.5"
                        data-testid="drawer-view-cart-link"
                      >
                        কার্ট পেজ দেখুন
                      </LocalizedClientLink>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-6 min-h-0">
                  <div className="w-16 h-16 rounded-full bg-orange-100 dark:bg-zinc-800 flex items-center justify-center text-3xl mb-4">
                    🍯
                  </div>
                  <h4 className="font-bold text-base text-zinc-900 dark:text-zinc-100">
                    আপনার শপিং কার্ট খালি
                  </h4>
                  <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-[240px]">
                    পছন্দের খাঁটি মধু বেছে নিয়ে কার্টে যোগ করুন।
                  </p>
                  <div className="mt-5">
                    <LocalizedClientLink
                      href="/store"
                      onClick={closeDrawer}
                      className="inline-flex h-10 items-center justify-center px-5 rounded-xl bg-[#f26522] hover:bg-[#e05514] text-white font-bold text-xs transition-colors shadow-sm"
                    >
                      মধু ব্রাউজ করুন ➔
                    </LocalizedClientLink>
                  </div>
                </div>
              )}
            </aside>
          </>,
          document.body
        )}
    </div>
  )
}
