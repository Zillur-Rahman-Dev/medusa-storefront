"use client"

import React, { useState } from "react"
import { Tag, Truck, Gift, X, Loader2, CheckCircle2, ChevronDown, ChevronUp } from "lucide-react"
import { formatPrice } from "@lib/util/money"
import {
  AppliedPromoDisplay,
  FreeShippingProgressData,
  PromoCategory,
} from "@lib/util/cart-helpers"

/** Exact-size inline skeleton blocks to prevent layout shift (CLS). */
export function InlineSkeleton({ className = "h-4 w-16" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block rounded bg-zinc-200/90 dark:bg-zinc-700/80 animate-pulse align-middle ${className}`}
    />
  )
}

function PromoCategoryIcon({
  category,
  className = "w-3 h-3 shrink-0",
}: {
  category: PromoCategory
  className?: string
}) {
  if (category === "shipping") return <Truck className={className} />
  if (category === "gift") return <Gift className={className} />
  return <Tag className={className} />
}

function getPromoToneClasses(category: PromoCategory): string {
  if (category === "shipping") {
    return "bg-sky-50 text-sky-700 border-sky-200/90 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/70"
  }
  if (category === "gift") {
    return "bg-amber-50 text-amber-800 border-amber-200/90 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/70"
  }
  return "bg-emerald-50 text-emerald-700 border-emerald-200/90 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/70"
}

/**
 * Renders promo tag/logo badges matching text color.
 */
export function PromoTagBadges({
  itemPromotions,
}: {
  itemPromotions: AppliedPromoDisplay[]
}) {
  if (!itemPromotions || itemPromotions.length === 0) return null

  return (
    <div className="flex items-center flex-wrap gap-1">
      {itemPromotions.map((promo) => {
        const promoTone = getPromoToneClasses(promo.category)
        return (
          <span
            key={promo.id}
            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full border text-[10px] font-semibold leading-none ${promoTone}`}
          >
            <PromoCategoryIcon category={promo.category} className="w-2.5 h-2.5 shrink-0" />
            <span className="truncate max-w-[110px]">{promo.label}</span>
          </span>
        )
      })}
    </div>
  )
}

/**
 * 3rd-line item savings display: Promo tag(s) on LEFT, Savings amount on RIGHT.
 * Shows exact-size skeleton only on brand-new optimistic item sync.
 */
export function ItemSavingsLine({
  savingsAmount,
  isFreeItem,
  itemPromotions,
  isSkeleton,
  isDimmed,
}: {
  savingsAmount: number
  isFreeItem: boolean
  itemPromotions: AppliedPromoDisplay[]
  isSkeleton?: boolean
  isDimmed?: boolean
}) {
  if (isSkeleton) {
    return (
      <div className="mt-1 min-h-[18px] flex items-center justify-between gap-2 w-full">
        <InlineSkeleton className="h-4 w-16 rounded-full bg-emerald-100/80 dark:bg-emerald-900/40" />
        <InlineSkeleton className="h-3.5 w-20 bg-emerald-100/90 dark:bg-emerald-900/50" />
      </div>
    )
  }

  if (savingsAmount <= 0 && !isFreeItem && itemPromotions.length === 0) {
    return null
  }

  const primaryPromo = itemPromotions[0]
  const textColorClass =
    primaryPromo?.category === "shipping"
      ? "text-sky-700 dark:text-sky-300"
      : primaryPromo?.category === "gift"
      ? "text-amber-800 dark:text-amber-300"
      : "text-emerald-700 dark:text-emerald-400"

  return (
    <div
      className={`mt-1 min-h-[18px] flex items-center justify-between gap-2 w-full text-[11px] sm:text-xs transition-opacity duration-150 ${
        isDimmed ? "opacity-50" : "opacity-100"
      }`}
    >
      <div className="min-w-0">
        <PromoTagBadges itemPromotions={itemPromotions} />
      </div>

      <span className={`font-medium tabular-nums whitespace-nowrap shrink-0 ml-auto ${textColorClass}`}>
        {isFreeItem
          ? savingsAmount > 0
            ? `ফ্রি (সাশ্রয় ${formatPrice(savingsAmount)})`
            : "ফ্রি উপহার"
          : `সাশ্রয় ${formatPrice(savingsAmount)}`}
      </span>
    </div>
  )
}

/**
 * Applied promotions pill list for Cart Bottom & Cart Page Summary.
 * Manual codes get a remove (×) button; automatic offers do not.
 */
export function AppliedPromotionsList({
  promotions,
  isSkeleton,
  isDimmed,
  isMutating,
  onRemovePromo,
}: {
  promotions: AppliedPromoDisplay[]
  isSkeleton?: boolean
  isDimmed?: boolean
  isMutating?: boolean
  onRemovePromo?: (code: string) => void
}) {
  if (isSkeleton) {
    const count = Math.max(1, promotions.length)
    return (
      <div className="flex flex-wrap items-center gap-1.5 min-h-[26px]">
        {Array.from({ length: count }).map((_, idx) => (
          <InlineSkeleton
            key={idx}
            className="h-6 w-28 rounded-full bg-emerald-100/80 dark:bg-emerald-900/40"
          />
        ))}
      </div>
    )
  }

  if (!promotions || promotions.length === 0) return null

  return (
    <div
      className={`flex flex-wrap items-center gap-1.5 transition-opacity duration-150 ${
        isDimmed ? "opacity-50" : "opacity-100"
      }`}
    >
      {promotions.map((promo) => {
        const toneClasses = getPromoToneClasses(promo.category)
        const canRemove = !promo.isAutomatic && Boolean(onRemovePromo) && Boolean(promo.code)
        return (
          <span
            key={promo.id}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-[11px] font-semibold leading-none ${toneClasses}`}
            data-testid={`applied-promo-${promo.code}`}
          >
            <PromoCategoryIcon category={promo.category} className="w-3 h-3 shrink-0" />
            <span>{promo.label}</span>
            {promo.amount > 0 && (
              <span className="font-bold">(-{formatPrice(promo.amount)})</span>
            )}
            {canRemove && (
              <button
                type="button"
                disabled={isMutating}
                onClick={() => onRemovePromo?.(promo.code)}
                className="ml-0.5 p-0.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-40"
                aria-label={`${promo.label} মুছে ফেলুন`}
                title="প্রোমো কোড মুছুন"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </span>
        )
      })}
    </div>
  )
}

/**
 * Collapsible Promo Code input box ("প্রোমো কোড আছে? যোগ করুন").
 */
export function CollapsiblePromoInput({
  onApply,
  isLoading,
  error,
  onClearError,
}: {
  onApply: (code: string) => Promise<{ success: boolean; error?: string }>
  isLoading: boolean
  error: string | null
  onClearError: () => void
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [code, setCode] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!code.trim() || isLoading) return
    const res = await onApply(code)
    if (res.success) {
      setCode("")
      setIsOpen(false)
    }
  }

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={() => {
          setIsOpen((prev) => !prev)
          onClearError()
        }}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 transition-colors cursor-pointer select-none"
        data-testid="toggle-promo-input"
      >
        <Tag className="w-3.5 h-3.5 shrink-0" />
        <span>প্রোমো কোড আছে? যোগ করুন</span>
        {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
      </button>

      {isOpen && (
        <form onSubmit={handleSubmit} className="mt-2 space-y-1.5">
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={code}
              onChange={(e) => {
                setCode(e.target.value)
                if (error) onClearError()
              }}
              placeholder="প্রোমো কোড লিখুন (যেমন: EID20)"
              disabled={isLoading}
              className="flex-1 h-9 px-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500"
              data-testid="promo-code-input"
            />
            <button
              type="submit"
              disabled={isLoading || !code.trim()}
              className="h-9 px-3.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 shrink-0"
              data-testid="apply-promo-button"
            >
              {isLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <span>প্রয়োগ করুন</span>
              )}
            </button>
          </div>
          {error && (
            <p className="text-[11px] text-red-600 dark:text-red-400 font-medium" role="alert">
              {error}
            </p>
          )}
        </form>
      )}
    </div>
  )
}

/**
 * Compact Free Delivery Progress Bar (only shown when store has a configured threshold).
 */
export function FreeDeliveryBar({
  progress,
}: {
  progress: FreeShippingProgressData | null
}) {
  if (!progress) return null

  return (
    <div className="px-3 py-2 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 text-xs">
      <div className="flex items-center justify-between gap-2 text-emerald-800 dark:text-emerald-200 font-medium">
        {progress.reached ? (
          <span className="flex items-center gap-1.5 font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            ফ্রি ডেলিভারি আনলক হয়েছে!
          </span>
        ) : (
          <span className="flex items-center gap-1.5">
            <Truck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            আর মাত্র <strong>{formatPrice(progress.remainingAmount)}</strong> যোগ করলে ফ্রি ডেলিভারি!
          </span>
        )}
      </div>
      <div className="mt-1.5 h-1.5 w-full rounded-full bg-emerald-200/70 dark:bg-emerald-900/60 overflow-hidden">
        <div
          className="h-full rounded-full bg-emerald-600 dark:bg-emerald-400 transition-all duration-300"
          style={{ width: `${progress.percentage}%` }}
        />
      </div>
    </div>
  )
}
