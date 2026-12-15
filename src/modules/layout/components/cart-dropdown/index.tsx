"use client"

import React, { useEffect, useRef, useState, useTransition } from "react"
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
import { optimizeCloudinaryUrl } from "@lib/util/media-helpers"
import {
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
    isInitialLoading,
    isDrawerOpen,
    lastCartAddEvent,
    toastMessage,
    undoItem,
    hasStockIssues,
    skeletonVariantIds,
    dimmedVariantIds,
    isSummarySkeleton,
    isSummaryDimmed,
    openDrawer,
    closeDrawer,
    dismissToast,
    dismissUndo,
    undoLastDelete,
    updateItemQuantity,
    deleteItem,
    flushSync,
  } = useCart()

  const [mounted, setMounted] = useState(false)
  const [isCheckingOut, setIsCheckingOut] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [activeDrops, setActiveDrops] = useState<Array<{ id: number; delta: number }>>([])
  const [isFloatingGlowing, setIsFloatingGlowing] = useState(false)

  const lastHandledDropIdRef = useRef<number>(0)
  const dropCleanupTimersRef = useRef<Record<number, ReturnType<typeof setTimeout>>>({})
  const glowTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const prevPathnameRef = useRef(pathname)

  useEffect(() => {
    setMounted(true)
    return () => {
      if (glowTimerRef.current) clearTimeout(glowTimerRef.current)
      Object.values(dropCleanupTimersRef.current).forEach((t) => clearTimeout(t))
    }
  }, [])

  // Auto-close Cart Drawer whenever route changes (e.g. clicking "কার্ট পেজ দেখুন" or browser Back)
  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname
      if (isDrawerOpen) {
        closeDrawer()
      }
    }
  }, [pathname, isDrawerOpen, closeDrawer])

  useEffect(() => {
    if (!lastCartAddEvent || lastCartAddEvent.id === lastHandledDropIdRef.current) return
    lastHandledDropIdRef.current = lastCartAddEvent.id

    if (isDrawerOpen || isCheckoutPage || isCartPage) return

    const evt = lastCartAddEvent
    setActiveDrops((prev) => [...prev.slice(-4), evt])
    setIsFloatingGlowing(true)

    if (glowTimerRef.current) clearTimeout(glowTimerRef.current)
    glowTimerRef.current = setTimeout(() => {
      setIsFloatingGlowing(false)
    }, 540)

    dropCleanupTimersRef.current[evt.id] = setTimeout(() => {
      setActiveDrops((prev) => prev.filter((d) => d.id !== evt.id))
      delete dropCleanupTimersRef.current[evt.id]
    }, 500)
  }, [lastCartAddEvent, isDrawerOpen, isCheckoutPage, isCartPage])

  const isBusyUpdating = isCheckingOut || (isCheckoutPage && isPending && isDrawerOpen)
  const hasItems = items.length > 0
  const drawerPayableTotal = summary.subtotal

  const handleCheckoutClick = async (e: React.MouseEvent) => {
    e.preventDefault()
    if (isCheckingOut || hasStockIssues) return
    setIsCheckingOut(true)

    let synced = false
    try {
      synced = await flushSync()
    } catch (err) {
      console.error("[CartDropdown] checkout flush error:", err)
    }

    if (!synced) {
      setIsCheckingOut(false)
      return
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
            <span className="absolute -top-1.5 -right-2 font-bold text-[10px] min-w-4 h-4 px-1 rounded-full flex items-center justify-center shadow-sm text-white select-none bg-amber-500">
              {formatSize(String(summary.totalItems))}
            </span>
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
                data-testid="floating-cart-button"
                className="fixed right-0 top-1/2 -translate-y-1/2 z-[9990] w-[74px] md:w-[86px] cursor-pointer select-none group focus:outline-none overflow-visible"
                aria-label="শপিং কার্ট খুলুন"
              >
                {/* Golden Honey Drop Effects (falls from above directly into the floating cart) */}
                {activeDrops.map((drop) => (
                  <React.Fragment key={drop.id}>
                    <span
                      className="honey-drop-fall pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 z-30"
                      aria-hidden="true"
                    >
                      <svg
                        width="18"
                        height="22"
                        viewBox="0 0 24 30"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <defs>
                          <linearGradient
                            id={`honeyDropGrad-${drop.id}`}
                            x1="12"
                            y1="1"
                            x2="12"
                            y2="29"
                            gradientUnits="userSpaceOnUse"
                          >
                            <stop offset="0%" stopColor="#FDE68A" />
                            <stop offset="50%" stopColor="#F59E0B" />
                            <stop offset="100%" stopColor="#D97706" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M12 1.5C12 1.5 21.5 12.2 21.5 19.2C21.5 24.45 17.25 28.5 12 28.5C6.75 28.5 2.5 24.45 2.5 19.2C2.5 12.2 12 1.5 12 1.5Z"
                          fill={`url(#honeyDropGrad-${drop.id})`}
                          stroke="#B45309"
                          strokeWidth="1"
                        />
                        <ellipse
                          cx="8.5"
                          cy="18.2"
                          rx="2"
                          ry="3.6"
                          transform="rotate(-18 8.5 18.2)"
                          fill="#FEF3C7"
                          fillOpacity="0.75"
                        />
                      </svg>
                    </span>

                    <span
                      className="honey-splash-ring pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 w-8 h-3 rounded-full border-2 border-amber-400 z-20"
                      aria-hidden="true"
                    />

                    <span
                      className="honey-delta-float pointer-events-none absolute -top-6 right-1.5 px-1.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-black shadow-md z-30 tabular-nums"
                      aria-hidden="true"
                    >
                      +{formatSize(String(drop.delta))}
                    </span>
                  </React.Fragment>
                ))}

                {/* Rock-solid fixed-dimension pill card (0px shift between skeleton & live total) */}
                <div
                  className={`w-full flex flex-col rounded-l-[6px] overflow-hidden border-l border-y border-[#f26522] transition-all duration-200 group-hover:-translate-x-0.5 group-active:scale-95 ${
                    isFloatingGlowing
                      ? "ring-2 ring-amber-400 shadow-[0_0_22px_rgba(245,158,11,0.65)] scale-[1.03]"
                      : "shadow-xl hover:shadow-2xl scale-100"
                  }`}
                >
                  <div className="bg-[#f26522] w-full h-[50px] md:h-[56px] px-1.5 flex flex-col items-center justify-center text-white">
                    <ShoppingBag
                      className={`w-4 h-4 md:w-5 md:h-5 text-white stroke-[2.2] transition-transform duration-200 ${
                        isFloatingGlowing ? "scale-110" : "group-hover:scale-105"
                      }`}
                    />
                    <span className="text-[10px] md:text-[11px] font-bold leading-none mt-1 whitespace-nowrap tabular-nums">
                      {formatSize(String(summary.totalItems))} টি পণ্য
                    </span>
                  </div>
                  <div className="bg-white dark:bg-zinc-900 w-full h-[24px] md:h-[28px] px-1.5 flex items-center justify-center border-t border-orange-200 dark:border-zinc-800">
                    {isSummarySkeleton ? (
                      <InlineSkeleton className="block h-3 w-12 rounded-sm" />
                    ) : (
                      <span
                        className={`block text-[10px] md:text-[11px] font-black text-[#f26522] tracking-tight leading-none whitespace-nowrap tabular-nums transition-opacity duration-150 ${
                          isSummaryDimmed ? "opacity-50" : "opacity-100"
                        }`}
                      >
                        {formatPrice(drawerPayableTotal)}
                      </span>
                    )}
                  </div>
                </div>

                <style jsx>{`
                  @keyframes honeyDropFall {
                    0% {
                      transform: translate(-50%, -44px) scale(0.75);
                      opacity: 0;
                    }
                    20% {
                      transform: translate(-50%, -32px) scale(1.05);
                      opacity: 1;
                    }
                    78% {
                      transform: translate(-50%, 0px) scale(0.95);
                      opacity: 1;
                    }
                    100% {
                      transform: translate(-50%, 10px) scale(0.3);
                      opacity: 0;
                    }
                  }
                  @keyframes honeySplashRing {
                    0% {
                      transform: translate(-50%, 0px) scale(0.55);
                      opacity: 0;
                    }
                    65% {
                      transform: translate(-50%, 0px) scale(0.75);
                      opacity: 0;
                    }
                    78% {
                      transform: translate(-50%, 0px) scale(0.95);
                      opacity: 0.9;
                    }
                    100% {
                      transform: translate(-50%, 0px) scale(1.55);
                      opacity: 0;
                    }
                  }
                  @keyframes honeyDeltaFloat {
                    0% {
                      transform: translateY(6px) scale(0.8);
                      opacity: 0;
                    }
                    25% {
                      transform: translateY(-2px) scale(1.05);
                      opacity: 1;
                    }
                    100% {
                      transform: translateY(-20px) scale(0.95);
                      opacity: 0;
                    }
                  }
                  .honey-drop-fall {
                    animation: honeyDropFall 430ms cubic-bezier(0.55, 0.05, 0.85, 0.35) forwards;
                  }
                  .honey-splash-ring {
                    animation: honeySplashRing 480ms ease-out forwards;
                  }
                  .honey-delta-float {
                    animation: honeyDeltaFloat 500ms ease-out forwards;
                  }
                `}</style>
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
                  {/* Scrollable 3-Line Item Cards (Local Zustand + Cloudflare Sync, No Promos) */}
                  <div className="flex-1 overflow-y-auto min-h-0 px-4 py-1 flex flex-col divide-y divide-zinc-100 dark:divide-zinc-800">
                    {items.map((item) => {
                      const itemKey = item.variantId || item.id
                      const isItemSkeleton =
                        item.isOptimistic || skeletonVariantIds.has(itemKey)
                      const isItemDimmed = !isItemSkeleton && dimmedVariantIds.has(itemKey)
                      const isOutOfStock = item.inStock === false
                      const maxStockAllowed =
                        item.manageInventory &&
                        !item.allowBackorder &&
                        typeof item.inventoryQuantity === "number"
                          ? Math.min(MAX_ITEM_QUANTITY, item.inventoryQuantity)
                          : MAX_ITEM_QUANTITY
                      const exceedsStock =
                        item.manageInventory &&
                        !item.allowBackorder &&
                        typeof item.inventoryQuantity === "number" &&
                        item.inventoryQuantity > 0 &&
                        item.quantity > item.inventoryQuantity

                      return (
                        <div
                          key={itemKey}
                          className="relative py-3 sm:py-3.5 flex items-center gap-3 transition-colors"
                          data-testid="cart-item"
                        >
                          {/* Square Product Image Card (small padding, soft contrast on both light & dark modes) */}
                          <LocalizedClientLink
                            href={`/products/${item.productHandle || ""}`}
                            onClick={closeDrawer}
                            className="w-16 h-16 sm:w-20 sm:h-20 p-1.5 shrink-0 rounded-xl overflow-hidden bg-stone-100 dark:bg-zinc-800/90 flex items-center justify-center relative group"
                          >
                            {item.thumbnail ? (
                              <img
                                src={optimizeCloudinaryUrl(item.thumbnail, 180)}
                                alt={item.title}
                                className="w-full h-full object-cover rounded-lg group-hover:scale-105 transition-transform duration-200"
                              />
                            ) : (
                              <div className="w-full h-full rounded-lg flex flex-col items-center justify-center bg-amber-50 dark:bg-zinc-900 text-amber-700 dark:text-amber-400">
                                <span className="text-xl">🍯</span>
                                <span className="text-[9px]">মধু</span>
                              </div>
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
                                  disabled={
                                    isOutOfStock ||
                                    item.quantity >= maxStockAllowed ||
                                    isCheckingOut
                                  }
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

                            {/* Line 3: Stock Warning (if out of stock) or Product Savings */}
                            {!isItemSkeleton && (isOutOfStock || exceedsStock) ? (
                              <div className="mt-1 min-h-[18px] flex items-center justify-between gap-2 text-[11px] font-semibold">
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-red-600 dark:text-red-400">
                                  {isOutOfStock
                                    ? "স্টক শেষ — কার্ট থেকে সরান"
                                    : `সর্বোচ্চ স্টক: ${formatSize(String(item.inventoryQuantity ?? 0))} টি`}
                                </span>
                              </div>
                            ) : (
                              <ItemSavingsLine
                                savingsAmount={item.savingsAmount}
                                isFreeItem={item.isFreeItem}
                                itemPromotions={[]}
                                isSkeleton={
                                  isItemSkeleton &&
                                  (item.isOptimistic || item.savingsAmount > 0)
                                }
                                isDimmed={isItemDimmed}
                              />
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {/* Compact Bottom Section (No Promotions in Cart Drawer; Promos run exclusively on Checkout) */}
                  <div className="p-3.5 sm:p-4 border-t border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col gap-y-2 shrink-0">
                    {hasStockIssues && (
                      <div className="px-2.5 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-[11px] font-semibold text-red-700 dark:text-red-300">
                        কার্টে স্টক শেষ বা অতিরিক্ত পরিমাণ রয়েছে। চেকআউট করতে অনুগ্রহ করে ঠিক করুন।
                      </div>
                    )}

                    {/* Product Discount Savings Strip */}
                    {summary.compareAtSavings > 0 && (
                      <div className="flex items-center justify-between gap-2 text-xs min-h-[18px]">
                        <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                          সাশ্রয় হয়েছে:
                        </span>
                        {isSummarySkeleton ? (
                          <InlineSkeleton className="h-3.5 w-16 bg-emerald-100/90 dark:bg-emerald-900/50" />
                        ) : (
                          <span
                            className={`font-bold text-emerald-700 dark:text-emerald-400 tabular-nums whitespace-nowrap transition-opacity duration-150 ${
                              isSummaryDimmed ? "opacity-50" : "opacity-100"
                            }`}
                          >
                            {formatPrice(summary.compareAtSavings)}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Total Price Row */}
                    <div className="flex items-center justify-between text-base pt-0.5">
                      <span className="font-semibold text-zinc-800 dark:text-zinc-200">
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
                          {formatPrice(drawerPayableTotal)}
                        </span>
                      )}
                    </div>

                    {/* Highlighted Orange CHECKOUT Button */}
                    <button
                      type="button"
                      onClick={handleCheckoutClick}
                      disabled={isBusyUpdating || hasStockIssues}
                      className="w-full h-11 rounded-xl bg-[#f26522] hover:bg-[#e05514] active:scale-[0.99] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-all shadow-md shadow-orange-500/25 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed tracking-wide"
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
