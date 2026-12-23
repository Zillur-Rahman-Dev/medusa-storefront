"use client"

import React, { useMemo, useState, useRef, useEffect } from "react"
import Image from "next/image"
import { useParams } from "next/navigation"
import { HttpTypes } from "@medusajs/types"
import {
  Gift,
  Loader2,
  MessageCircle,
  PhoneCall,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Truck,
} from "lucide-react"
import { useCart } from "@lib/hooks/use-cart"
import { useCartItem } from "@lib/hooks/use-cart-item"
import { t } from "@lib/locales"
import { optimizeCloudinaryUrl } from "@lib/util/media-helpers"
import { formatPrice, formatSize, toBengaliDigits } from "@lib/util/money"
import StockNotifyBox from "@modules/products/components/stock-notify-box"
import {
  ComboShowcaseLocation,
  ResolvedProductCombo,
  resolveProductComboShowcase,
} from "./combo-config"

type ProductComboShowcaseProps = {
  product?: HttpTypes.StoreProduct | null
  products?: HttpTypes.StoreProduct[]
  variant?: ComboShowcaseLocation
}

const MAX_ITEM_QUANTITY = 20

function ConnectorBadge({
  index,
  isFreeConnector,
}: {
  index: number
  isFreeConnector?: boolean
}) {
  if (index === 0) return null

  const Icon = isFreeConnector ? Gift : Plus
  const bgClass = isFreeConnector ? "bg-emerald-600" : "bg-amber-500"
  const sizeClass = isFreeConnector ? "w-6 h-6" : "w-5 h-5 sm:w-6 sm:h-6"
  const iconClass = isFreeConnector ? "w-3 h-3" : "w-3 h-3 stroke-[3]"

  // Grid mapping: mobile 1-col (top center), sm/md 2-col (odd connects left, even connects top), lg 4-col (all connect left)
  const positionClasses =
    index % 2 === 1
      ? "-top-2 -translate-y-1/2 left-1/2 -translate-x-1/2 sm:top-1/2 sm:-left-2"
      : "-top-2 -translate-y-1/2 left-1/2 -translate-x-1/2 lg:top-1/2 lg:-left-2"

  return (
    <div
      aria-hidden="true"
      className={`flex absolute z-20 rounded-full text-white items-center justify-center shadow-sm border-2 border-white dark:border-zinc-900 pointer-events-none ${sizeClass} ${bgClass} ${positionClasses}`}
    >
      <Icon className={iconClass} />
    </div>
  )
}

function ComboShowcaseCard({
  product,
  combo,
  variant,
  isPrimaryHeading,
}: {
  product: HttpTypes.StoreProduct
  combo: ResolvedProductCombo
  variant: ComboShowcaseLocation
  isPrimaryHeading: boolean
}) {
  const isProductPage = variant === "product"
  const countryCode = (useParams()?.countryCode as string) || "bd"

  const {
    addItem,
    updateItemQuantity,
    deleteItem,
    flushSync,
    toastMessage,
    dismissToast,
  } = useCart()
  const { quantity } = useCartItem(combo.defaultVariant?.id, product.handle)

  const [isOrdering, setIsOrdering] = useState(false)
  const isMountedRef = useRef(true)

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  const {
    badgeText,
    title,
    subtitle,
    noteText,
    paidItems,
    freeItem,
    defaultVariant,
    price,
    regularPrice,
    inStock,
  } = combo

  const savings =
    regularPrice && regularPrice > price ? regularPrice - price : 0

  const buildCartPayload = () => ({
    variantId: defaultVariant!.id,
    productId: product.id,
    quantity: 1,
    title: product.title,
    variantTitle: defaultVariant?.title || undefined,
    price,
    originalPrice: regularPrice,
    thumbnail:
      defaultVariant?.thumbnail ||
      product.thumbnail ||
      product.images?.[0]?.url,
    handle: product.handle,
    openDrawer: false,
  })

  const handleAddToCart = () => {
    if (!defaultVariant?.id || !inStock || isOrdering) return
    if (quantity >= MAX_ITEM_QUANTITY) return
    addItem(buildCartPayload())
  }

  const handleIncrement = () => {
    if (!defaultVariant?.id || !inStock || isOrdering) return
    if (quantity >= MAX_ITEM_QUANTITY) return
    updateItemQuantity(
      defaultVariant.id,
      Math.min(MAX_ITEM_QUANTITY, quantity + 1)
    )
  }

  const handleDecrement = () => {
    if (!defaultVariant?.id || isOrdering) return
    if (quantity > 1) {
      updateItemQuantity(defaultVariant.id, quantity - 1)
    } else {
      deleteItem(defaultVariant.id)
    }
  }

  const handleDirectCheckout = async () => {
    if (!defaultVariant?.id || !inStock || isOrdering) return
    setIsOrdering(true)

    if (quantity === 0) {
      addItem(buildCartPayload())
    }

    let synced = false
    try {
      synced = await flushSync()
    } catch (err) {
      console.warn("Combo direct checkout flush error:", err)
    }

    if (!synced) {
      if (isMountedRef.current) setIsOrdering(false)
      return
    }

    window.location.href = `/${countryCode}/checkout`
    if (isMountedRef.current) setIsOrdering(false)
  }

  const HeadingTag = isPrimaryHeading ? "h1" : "h2"
  const meta = (product.metadata as Record<string, any>) || {}
  const hotline = meta.call_phone || t.globalPolicies.hotline

  return (
    <div className="max-w-5xl mx-auto rounded-2xl sm:rounded-3xl bg-white dark:bg-zinc-900 border border-emerald-200/80 dark:border-zinc-800 p-4 sm:p-6 shadow-lg shadow-emerald-500/5 dark:shadow-black/30">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3.5 mb-4 sm:mb-5 border-b border-emerald-100/80 dark:border-zinc-800/80">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black text-white bg-[#0D7A53] shadow-xs">
            <Gift className="w-3 h-3 shrink-0" />
            <span>{badgeText}</span>
          </span>

          <HeadingTag className="text-base sm:text-xl md:text-2xl font-black text-zinc-900 dark:text-white tracking-tight pt-0.5">
            {title}
          </HeadingTag>
          <p className="text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400 font-medium">
            {subtitle}
          </p>
        </div>

        {noteText && (
          <span className="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 dark:bg-zinc-800 text-emerald-900 dark:text-emerald-300 border border-emerald-200/70 dark:border-zinc-700 text-[11px] font-bold shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{noteText}</span>
          </span>
        )}
      </div>

      {/* 3 Paid Cards (+ connectors) + 1 Free Gift Card (Gift connector, NO price on free card) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative">
        {paidItems.map((item, idx) => (
          <div
            key={`combo-paid-${product.id}-${idx}`}
            className="relative flex flex-row sm:flex-col items-center sm:items-stretch gap-3 sm:gap-0 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-[#FBFBFA] dark:bg-zinc-800/70 border border-zinc-200/90 dark:border-zinc-700/80 hover:border-amber-400 dark:hover:border-amber-500/60 transition-all"
          >
            <ConnectorBadge index={idx} />

            <div className="relative w-20 h-20 sm:w-full sm:h-36 shrink-0 rounded-xl bg-white dark:bg-[#f4f4f5] p-1.5 sm:pt-7 sm:pb-2.5 sm:px-3 flex items-center justify-center border border-zinc-100 dark:border-zinc-700/50 sm:mb-2.5 overflow-hidden">
              <span className="hidden sm:inline-flex items-center absolute top-2 left-2 z-10 text-[10px] font-bold text-amber-900 bg-amber-100/95 border border-amber-200/80 dark:text-amber-300 dark:bg-zinc-900/90 dark:border-amber-500/40 px-2 py-0.5 rounded-md shadow-2xs">
                পণ্য #{toBengaliDigits(idx + 1)}
              </span>
              <Image
                src={optimizeCloudinaryUrl(item.image, 360)}
                alt={item.title}
                width={280}
                height={280}
                unoptimized
                className="w-full h-full object-contain mix-blend-multiply"
              />
            </div>

            <div className="min-w-0 flex-1 flex flex-col justify-center sm:justify-start">
              <div className="flex sm:hidden items-center gap-1.5 mb-1 flex-wrap">
                <span className="inline-flex items-center text-[10px] font-bold text-amber-800 bg-amber-100/90 border border-amber-200/70 dark:text-amber-300 dark:bg-amber-500/15 dark:border-amber-500/30 px-2 py-0.5 rounded-md">
                  পণ্য #{toBengaliDigits(idx + 1)}
                </span>
              </div>
              <h3 className="text-[13px] font-extrabold text-zinc-900 dark:text-zinc-100 line-clamp-2 leading-snug">
                {item.title}
              </h3>
              <div className="flex items-center justify-between gap-2 mt-1.5 sm:mt-auto sm:pt-2">
                <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/20 px-2 py-0.5 rounded-md whitespace-nowrap">
                  {item.weight}
                </span>
                <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                  প্যাকে অন্তর্ভুক্ত
                </span>
              </div>
            </div>
          </div>
        ))}

        {/* 4th Free Product Card (No Price Mentioned) */}
        <div className="relative flex flex-row sm:flex-col items-center sm:items-stretch gap-3 sm:gap-0 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-gradient-to-b from-emerald-50/90 via-white to-emerald-50/40 dark:from-emerald-950/40 dark:via-zinc-900/95 dark:to-zinc-900 border-2 border-emerald-500 dark:border-emerald-500/90 shadow-sm transition-all">
          <ConnectorBadge index={3} isFreeConnector />

          <div className="relative w-20 h-20 sm:w-full sm:h-36 shrink-0 rounded-xl bg-white dark:bg-[#f4f4f5] p-1.5 sm:pt-7 sm:pb-2.5 sm:px-3 flex items-center justify-center border border-emerald-100 dark:border-zinc-700/50 sm:mb-2.5 overflow-hidden">
            <span className="hidden sm:inline-flex items-center absolute top-2 left-2 z-10 text-[10px] font-bold px-2 py-0.5 rounded-md border text-emerald-900 bg-emerald-100/95 border-emerald-200/80 dark:text-emerald-300 dark:bg-zinc-900/90 dark:border-emerald-500/40 shadow-2xs">
              পণ্য #{toBengaliDigits(4)}
            </span>
            <span className="hidden sm:inline-flex items-center absolute top-2 right-2 z-10 text-[10px] font-black text-white bg-emerald-600 px-2 py-0.5 rounded-full shadow-2xs">
              সম্পূর্ণ ফ্রি!
            </span>
            <Image
              src={optimizeCloudinaryUrl(freeItem.image, 360)}
              alt={freeItem.title}
              width={280}
              height={280}
              unoptimized
              className="w-full h-full object-contain mix-blend-multiply"
            />
          </div>

          <div className="min-w-0 flex-1 flex flex-col justify-center sm:justify-start">
            <div className="flex sm:hidden items-center gap-1.5 mb-1 flex-wrap">
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md border text-emerald-800 bg-emerald-100/90 border-emerald-200/70 dark:text-emerald-300 dark:bg-emerald-500/15 dark:border-emerald-500/30">
                পণ্য #{toBengaliDigits(4)}
              </span>
              <span className="text-[10px] font-black text-white bg-emerald-600 px-2 py-0.5 rounded-full shadow-2xs">
                সম্পূর্ণ ফ্রি!
              </span>
            </div>

            <h3 className="text-[13px] font-extrabold text-zinc-900 dark:text-zinc-100 line-clamp-2 leading-snug">
              {freeItem.title}
            </h3>
            <div className="flex items-center justify-between gap-2 mt-1.5 sm:mt-auto sm:pt-2">
              <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-500/30 px-2 py-0.5 rounded-md whitespace-nowrap">
                {freeItem.weight}
              </span>
              <span className="text-xs sm:text-[13px] font-black text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                ফ্রি গিফট 🎁
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing & Primary Actions Bar */}
      <div className="mt-4 pt-4 border-t border-emerald-100/80 dark:border-zinc-800/80 flex flex-col md:flex-row items-center justify-between gap-3.5">
        <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 text-center md:text-left">
          <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            ৩টি পণ্যের মোট মূল্য (১টি ফ্রি সহ):
          </span>
          <div className="flex items-center justify-center md:justify-start gap-2.5 flex-wrap">
            <span className="text-2xl sm:text-3xl font-black text-[#D9531E] dark:text-amber-400 tracking-tight">
              {formatPrice(price)}
            </span>
            {savings > 0 && regularPrice && (
              <>
                <span className="text-xs sm:text-sm text-zinc-400 dark:text-zinc-500 line-through font-bold">
                  {formatPrice(regularPrice)}
                </span>
                <span className="text-[11px] font-black text-[#0A6343] dark:text-emerald-300 bg-[#D1F7E2] dark:bg-emerald-500/20 px-2.5 py-0.5 rounded-md border border-[#A3EBC5] dark:border-emerald-500/30">
                  সাশ্রয়: {formatPrice(savings)}!
                </span>
              </>
            )}
          </div>
        </div>

        <div className="w-full md:w-auto">
          {!inStock && defaultVariant ? (
            isProductPage ? (
              <StockNotifyBox
                productId={product.id}
                productTitle={product.title}
                productHandle={product.handle}
                variantId={defaultVariant.id}
              />
            ) : (
              <div className="w-full md:w-auto px-6 py-2.5 rounded-xl font-black text-xs sm:text-sm bg-zinc-200 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 text-center">
                স্টক শেষ
              </div>
            )
          ) : (
            <div className="grid grid-cols-2 sm:flex sm:items-center gap-2.5">
              {quantity > 0 ? (
                <div className="w-full sm:w-40 h-11 flex items-center rounded-xl overflow-hidden border border-[#0D7A53] bg-white dark:bg-zinc-900 shadow-2xs">
                  <button
                    type="button"
                    onClick={handleDecrement}
                    disabled={isOrdering}
                    className="w-11 h-full flex items-center justify-center bg-[#0D7A53] hover:bg-[#096041] active:scale-95 text-white font-bold text-lg select-none transition-colors cursor-pointer"
                    aria-label="পরিমাণ কমান"
                  >
                    -
                  </button>
                  <span className="flex-1 h-full flex items-center justify-center text-zinc-900 dark:text-zinc-100 font-black text-sm select-none">
                    {formatSize(String(quantity))}
                  </span>
                  <button
                    type="button"
                    onClick={handleIncrement}
                    disabled={isOrdering || quantity >= MAX_ITEM_QUANTITY}
                    className="w-11 h-full flex items-center justify-center bg-[#0D7A53] hover:bg-[#096041] active:scale-95 text-white font-bold text-lg select-none transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="পরিমাণ বাড়ান"
                  >
                    +
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={!defaultVariant || isOrdering}
                  className="w-full sm:w-auto h-11 px-4 sm:px-5 rounded-xl font-bold text-xs sm:text-sm border border-[#0D7A53] bg-white dark:bg-zinc-900 text-[#0D7A53] dark:text-emerald-400 hover:bg-[#0D7A53] hover:text-white transition-colors flex items-center justify-center gap-1.5 sm:gap-2 active:scale-[0.98] disabled:opacity-60 cursor-pointer shadow-2xs"
                >
                  <ShoppingCart className="w-4 h-4 shrink-0" />
                  <span>কার্টে যোগ করুন</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleDirectCheckout}
                disabled={!defaultVariant || isOrdering}
                className="w-full sm:w-auto h-11 px-4 sm:px-6 rounded-xl font-black text-xs sm:text-sm bg-[#f26522] hover:bg-[#d9531e] text-white shadow-sm transition-colors flex items-center justify-center gap-1.5 sm:gap-2 active:scale-[0.98] disabled:opacity-60 cursor-pointer"
              >
                {isOrdering ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white shrink-0" />
                    <span>চেকআউটে...</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 text-white shrink-0" />
                    <span>অর্ডার করুন</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {toastMessage && (
        <div className="mt-3 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-200 text-xs font-semibold flex items-center justify-between gap-2">
          <span>⚠️ {toastMessage}</span>
          <button
            type="button"
            onClick={dismissToast}
            className="text-xs font-bold underline cursor-pointer shrink-0"
          >
            বন্ধ করুন
          </button>
        </div>
      )}

      {/* Product Page Quick-Order (WhatsApp/Call) & Delivery Policy Strip */}
      {isProductPage && (
        <div className="mt-3.5 pt-3.5 border-t border-zinc-100 dark:border-zinc-800/80 space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={`https://wa.me/8801999602203?text=আসসালামু%20আলাইকুম,%20আমি%20${encodeURIComponent(
                product.title
              )}%20অর্ডার%20করতে%20চাই।`}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 sm:h-11 px-3 rounded-xl font-semibold text-xs sm:text-sm bg-[#25D366] hover:bg-[#20ba59] text-white shadow-2xs transition-colors flex items-center justify-center gap-1.5 sm:gap-2"
            >
              <MessageCircle className="w-4 h-4 fill-white shrink-0" />
              <span className="sm:hidden">হোয়াটসঅ্যাপ</span>
              <span className="hidden sm:inline">হোয়াটসঅ্যাপে অর্ডার করুন</span>
            </a>

            <a
              href={`tel:${hotline}`}
              className="h-10 sm:h-11 px-3 rounded-xl font-semibold text-xs sm:text-sm bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 border border-zinc-300 dark:border-zinc-700 hover:border-zinc-900 dark:hover:border-zinc-400 transition-colors flex items-center justify-center gap-1.5 sm:gap-2"
            >
              <PhoneCall className="w-4 h-4 shrink-0" />
              <span className="sm:hidden">কল অর্ডার</span>
              <span className="hidden sm:inline">কল অর্ডার: {hotline}</span>
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 rounded-xl border border-zinc-200/80 bg-zinc-50/80 p-3 text-[11px] sm:text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-800/50 dark:text-zinc-300">
            <div className="flex items-start gap-2">
              <Truck className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>ডেলিভারি চার্জ:</strong>{" "}
                {meta.delivery_charge || t.globalPolicies.deliveryNote}
              </span>
            </div>
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong>১০০% ক্যাশ অন ডেলিভারি:</strong>{" "}
                {meta.cod_note || t.globalPolicies.codNote}
              </span>
            </div>
            <div className="flex items-start gap-2">
              <RefreshCw className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong>রিটার্ন ও রিপ্লেসমেন্ট:</strong>{" "}
                {meta.return_policy || t.globalPolicies.returnPolicy}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function ProductComboShowcase({
  product,
  products,
  variant = "product",
}: ProductComboShowcaseProps) {
  const comboEntries = useMemo(() => {
    const source =
      products && products.length > 0 ? products : product ? [product] : []

    return source
      .map((prod) => {
        const combo = resolveProductComboShowcase(prod, { location: variant })
        return combo ? { product: prod, combo } : null
      })
      .filter(
        (
          entry
        ): entry is {
          product: HttpTypes.StoreProduct
          combo: ResolvedProductCombo
        } => entry !== null
      )
      .sort((a, b) => a.combo.homeOrder - b.combo.homeOrder)
  }, [product, products, variant])

  if (comboEntries.length === 0) {
    return null
  }

  if (variant === "home") {
    return (
      <section
        id="combo-showcase"
        className="w-full py-5 sm:py-7 bg-gradient-to-b from-emerald-50/40 via-[#FCFBF8] to-white dark:from-zinc-950 dark:via-zinc-900/80 dark:to-zinc-950 border-b border-emerald-200/50 dark:border-zinc-800 transition-colors"
        aria-label="স্পেশাল কম্বো অফার"
      >
        <div className="content-container space-y-6">
          {comboEntries.map(({ product: prod, combo }) => (
            <ComboShowcaseCard
              key={prod.id}
              product={prod}
              combo={combo}
              variant="home"
              isPrimaryHeading={false}
            />
          ))}
        </div>
      </section>
    )
  }

  return (
    <section
      id="combo-showcase"
      className="mt-2 sm:mt-4"
      aria-label="কম্বো অফার বিবরণ"
    >
      {comboEntries.map(({ product: prod, combo }, idx) => (
        <ComboShowcaseCard
          key={prod.id}
          product={prod}
          combo={combo}
          variant="product"
          isPrimaryHeading={idx === 0}
        />
      ))}
    </section>
  )
}
