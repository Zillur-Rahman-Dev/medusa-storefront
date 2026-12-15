"use client"

import React from "react"
import { Minus, Plus, Trash2 } from "lucide-react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useCart } from "@lib/hooks/use-cart"
import { ConsolidatedCartItem, MAX_ITEM_QUANTITY } from "@lib/util/cart-helpers"
import { formatPrice, formatSize } from "@lib/util/money"
import { optimizeCloudinaryUrl } from "@lib/util/media-helpers"
import {
  InlineSkeleton,
  ItemSavingsLine,
  PromoTagBadges,
} from "@modules/cart/components/shared"

type ItemProps = {
  item: ConsolidatedCartItem
  type?: "full" | "preview"
}

const Item = ({ item, type = "full" }: ItemProps) => {
  const { skeletonVariantIds, updateItemQuantity, deleteItem } = useCart()

  const itemKey = item.variantId || item.id
  const isItemSkeleton = item.isOptimistic || skeletonVariantIds.has(itemKey)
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
  const showSavingsSkeleton =
    isItemSkeleton &&
    (item.isOptimistic ||
      item.savingsAmount > 0 ||
      item.isFreeItem ||
      item.itemPromotions.length > 0)

  const stepperControl = (
    <div className="inline-flex items-center rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 overflow-hidden shrink-0">
      <button
        type="button"
        onClick={() => updateItemQuantity(itemKey, item.quantity - 1)}
        disabled={item.quantity <= 1}
        className="w-6 h-6 flex items-center justify-center text-[#f26522] hover:bg-zinc-100 dark:hover:bg-zinc-700 active:scale-95 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer select-none"
        title="পরিমাণ ১ কমান"
        aria-label="পরিমাণ ১ কমান"
      >
        <Minus className="w-3 h-3" />
      </button>
      <span className="px-2 h-6 flex items-center justify-center bg-white dark:bg-zinc-900 border-x border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-800 dark:text-zinc-200 min-w-[24px] tabular-nums select-none">
        {formatSize(String(item.quantity))}
      </span>
      <button
        type="button"
        onClick={() => updateItemQuantity(itemKey, item.quantity + 1)}
        disabled={isOutOfStock || item.quantity >= maxStockAllowed}
        className="w-6 h-6 flex items-center justify-center text-[#f26522] hover:bg-zinc-100 dark:hover:bg-zinc-700 active:scale-95 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer select-none"
        title="পরিমাণ ১ বাড়ান"
        aria-label="পরিমাণ ১ বাড়ান"
      >
        <Plus className="w-3 h-3" />
      </button>
    </div>
  )

  return (
    <div className="py-3 sm:py-3.5 w-full" data-testid="product-row">
      {/* Mobile Layout (< md): Exact match to Cart Drawer 3-line card */}
      <div className="flex items-center gap-3 md:hidden">
        <LocalizedClientLink
          href={`/products/${item.productHandle || ""}`}
          className="w-16 h-16 p-1.5 shrink-0 rounded-xl overflow-hidden bg-stone-100 dark:bg-zinc-800/90 flex items-center justify-center relative group"
        >
          {item.thumbnail ? (
            <img
              src={optimizeCloudinaryUrl(item.thumbnail, 180)}
              alt={item.title}
              className="w-full h-full object-cover rounded-lg group-hover:scale-105 transition-transform duration-200"
            />
          ) : (
            <div className="w-full h-full rounded-lg flex items-center justify-center bg-amber-50 dark:bg-zinc-900 text-xl">
              🍯
            </div>
          )}
        </LocalizedClientLink>

        <div className="flex-1 min-w-0 flex flex-col justify-center">
          {/* Line 1: Title & (Variant) inline + Delete Icon (matching Cart Drawer) */}
          <div className="flex items-start justify-between gap-2 min-w-0">
            <div className="flex items-center gap-1 min-w-0 flex-1 pr-1">
              <h4
                className="text-xs sm:text-sm font-medium truncate text-zinc-900 dark:text-zinc-100"
                data-testid="product-title"
              >
                <LocalizedClientLink
                  href={`/products/${item.productHandle || ""}`}
                  className="hover:text-[#f26522] transition-colors"
                  title={`${item.title} (${formatSize(item.variantTitle)})`}
                >
                  {item.title}
                </LocalizedClientLink>
              </h4>
              {item.variantTitle && (
                <span
                  className="shrink-0 text-[11px] text-zinc-500 dark:text-zinc-400"
                  data-testid="product-variant"
                >
                  ({formatSize(item.variantTitle)})
                </span>
              )}
            </div>

            {type === "full" && (
              <button
                type="button"
                onClick={() => deleteItem(itemKey)}
                className="p-1 -mt-0.5 -mr-1 text-zinc-400 hover:text-red-500 dark:hover:text-red-400 transition-colors cursor-pointer rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 shrink-0"
                aria-label="কার্ট থেকে মুছে ফেলুন"
                data-testid="product-delete-button"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Line 2: Compact Stepper [- qty +] (Left) + Price (Right) */}
          <div className="flex items-center justify-between gap-2 mt-1.5">
            {type === "full" ? stepperControl : <span />}

            <div className="flex items-baseline gap-1.5 shrink-0 min-h-[20px] tabular-nums whitespace-nowrap">
              {isItemSkeleton ? (
                <InlineSkeleton className="h-4 w-16" />
              ) : (
                <>
                  {item.savingsAmount > 0 && item.originalTotal > item.currentTotal && (
                    <span
                      className="line-through text-[11px] text-zinc-400 dark:text-zinc-500"
                      data-testid="product-original-price"
                    >
                      {formatPrice(item.originalTotal)}
                    </span>
                  )}
                  <span
                    className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100"
                    data-testid="product-price"
                  >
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

          {/* Line 3: Stock Warning OR Savings */}
          {!isItemSkeleton && (isOutOfStock || exceedsStock) ? (
            <div className="mt-1 min-h-[18px] flex items-center text-[11px] font-semibold">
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
              itemPromotions={item.itemPromotions}
              isSkeleton={showSavingsSkeleton}
            />
          )}
        </div>
      </div>

      {/* Desktop Layout (>= md): Fixed 4-column grid (Product | Unit Price | Quantity | Total Price) */}
      <div className="hidden md:grid md:grid-cols-[1fr_96px_124px_132px] lg:grid-cols-[1fr_104px_128px_140px] items-center gap-4 lg:gap-5">
        {/* Column 1: Image Card + Title, Variant & Promo Tags */}
        <div className="flex items-center gap-3.5 min-w-0">
          <LocalizedClientLink
            href={`/products/${item.productHandle || ""}`}
            className="w-20 h-20 p-1.5 shrink-0 rounded-xl overflow-hidden bg-stone-100 dark:bg-zinc-800/90 flex items-center justify-center group"
          >
            {item.thumbnail ? (
              <img
                src={optimizeCloudinaryUrl(item.thumbnail, 180)}
                alt={item.title}
                className="w-full h-full object-cover rounded-lg group-hover:scale-105 transition-transform duration-200"
              />
            ) : (
              <div className="w-full h-full rounded-lg flex items-center justify-center bg-amber-50 dark:bg-zinc-900 text-xl">
                🍯
              </div>
            )}
          </LocalizedClientLink>

          <div className="min-w-0 flex-1 flex flex-col justify-center">
            <h4 className="text-sm sm:text-base font-medium text-zinc-900 dark:text-zinc-100 truncate">
              <LocalizedClientLink
                href={`/products/${item.productHandle || ""}`}
                className="hover:text-[#f26522] transition-colors"
                title={item.title}
              >
                {item.title}
              </LocalizedClientLink>
            </h4>

            {item.variantTitle && (
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">
                {formatSize(item.variantTitle)}
              </p>
            )}

            {!isItemSkeleton && (isOutOfStock || exceedsStock) && (
              <div className="mt-1.5 min-h-[18px]">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-[11px] font-semibold text-red-600 dark:text-red-400">
                  {isOutOfStock
                    ? "স্টক শেষ — কার্ট থেকে সরান"
                    : `সর্বোচ্চ স্টক: ${formatSize(String(item.inventoryQuantity ?? 0))} টি`}
                </span>
              </div>
            )}

            {isItemSkeleton && item.itemPromotions.length > 0 ? (
              <div className="mt-1.5 min-h-[18px]">
                <InlineSkeleton className="h-4 w-20 rounded-full bg-emerald-100/80 dark:bg-emerald-900/40" />
              </div>
            ) : (
              item.itemPromotions.length > 0 && (
                <div className="mt-1.5 min-h-[18px]">
                  <PromoTagBadges itemPromotions={item.itemPromotions} />
                </div>
              )
            )}
          </div>
        </div>

        {/* Column 2: Single / Unit Price (Centered with breathing room from delete button) */}
        <div className="text-center tabular-nums whitespace-nowrap">
          {isItemSkeleton ? (
            <InlineSkeleton className="h-4 w-14 mx-auto" />
          ) : (
            <div className="flex flex-col items-center">
              {item.originalUnitPrice > item.unitPrice && (
                <span className="line-through text-[11px] text-zinc-400 dark:text-zinc-500">
                  {formatPrice(item.originalUnitPrice)}
                </span>
              )}
              <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                {item.isFreeItem ? "ফ্রি" : formatPrice(item.unitPrice)}
              </span>
            </div>
          )}
        </div>

        {/* Column 3: Delete & Compact Stepper */}
        {type === "full" ? (
          <div className="flex items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={() => deleteItem(itemKey)}
              className="p-1 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer shrink-0"
              aria-label="মুছে ফেলুন"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            {stepperControl}
          </div>
        ) : (
          <div className="text-center text-sm text-zinc-600 dark:text-zinc-400">
            {formatSize(String(item.quantity))} টি
          </div>
        )}

        {/* Column 4: Total Price & Right-aligned Savings (Fixed width, tabular-nums) */}
        <div className="text-right tabular-nums whitespace-nowrap">
          {isItemSkeleton ? (
            <div className="flex flex-col items-end gap-1">
              <InlineSkeleton className="h-5 w-16" />
              {(item.isOptimistic || item.savingsAmount > 0 || item.isFreeItem) && (
                <InlineSkeleton className="h-3.5 w-20 bg-emerald-100/90 dark:bg-emerald-900/50" />
              )}
            </div>
          ) : (
            <div className="flex flex-col items-end">
              <div className="flex items-baseline justify-end gap-1.5">
                {item.savingsAmount > 0 && item.originalTotal > item.currentTotal && (
                  <span className="line-through text-xs text-zinc-400 dark:text-zinc-500">
                    {formatPrice(item.originalTotal)}
                  </span>
                )}
                <span className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100">
                  {item.isFreeItem ? (
                    <span className="text-emerald-600 dark:text-emerald-400">ফ্রি</span>
                  ) : (
                    formatPrice(item.currentTotal)
                  )}
                </span>
              </div>

              {(item.savingsAmount > 0 || item.isFreeItem) && (
                <span className="mt-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  {item.isFreeItem
                    ? item.savingsAmount > 0
                      ? `সাশ্রয় ${formatPrice(item.savingsAmount)}`
                      : "ফ্রি উপহার"
                    : `সাশ্রয় ${formatPrice(item.savingsAmount)}`}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Item
