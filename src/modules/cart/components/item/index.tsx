"use client"

import React from "react"
import { Table, Text, clx } from "@medusajs/ui"
import { Minus, Plus, Trash2 } from "lucide-react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useCart } from "@lib/hooks/use-cart"
import { ConsolidatedCartItem, MAX_ITEM_QUANTITY } from "@lib/util/cart-helpers"
import { formatPrice, formatSize } from "@lib/util/money"
import { InlineSkeleton, PromoTagBadges } from "@modules/cart/components/shared"

type ItemProps = {
  item: ConsolidatedCartItem
  type?: "full" | "preview"
}

const Item = ({ item, type = "full" }: ItemProps) => {
  const {
    skeletonVariantIds,
    updateItemQuantity,
    deleteItem,
  } = useCart()

  const itemKey = item.variantId || item.id
  const isItemSkeleton = item.isOptimistic || skeletonVariantIds.has(itemKey)

  const primaryPromo = item.itemPromotions[0]
  const savingsTextColor =
    primaryPromo?.category === "shipping"
      ? "text-sky-700 dark:text-sky-300"
      : primaryPromo?.category === "gift"
      ? "text-amber-800 dark:text-amber-300"
      : "text-emerald-700 dark:text-emerald-400"

  return (
    <Table.Row className="w-full" data-testid="product-row">
      {/* Square Product Image (no border) */}
      <Table.Cell className="!pl-0 py-4 pr-3 w-[76px] sm:w-[92px] align-middle">
        <LocalizedClientLink
          href={`/products/${item.productHandle || ""}`}
          className={clx(
            "relative block rounded-xl overflow-hidden bg-white dark:bg-zinc-800",
            {
              "w-16 h-16": type === "preview",
              "w-16 h-16 sm:w-20 sm:h-20": type === "full",
            }
          )}
        >
          {item.thumbnail ? (
            <img
              src={item.thumbnail}
              alt={item.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-amber-50 dark:bg-zinc-800 text-xl">
              🍯
            </div>
          )}
          {item.isFreeItem && (
            <span className="absolute top-0 right-0 bg-emerald-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-bl-md leading-none">
              ফ্রি
            </span>
          )}
        </LocalizedClientLink>
      </Table.Cell>

      {/* Title, Variant & Promo Tag (Left side) */}
      <Table.Cell className="text-left py-4 pr-2 align-middle min-w-0">
        <Text
          className="txt-medium-plus text-zinc-900 dark:text-zinc-100 font-medium truncate"
          data-testid="product-title"
        >
          <LocalizedClientLink
            href={`/products/${item.productHandle || ""}`}
            className="hover:text-[#f26522] transition-colors"
            title={item.title}
          >
            {item.title}
          </LocalizedClientLink>
        </Text>
        {item.variantTitle && (
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 truncate" data-testid="product-variant">
            ভ্যারিয়েন্ট: {formatSize(item.variantTitle)}
          </p>
        )}

        {isItemSkeleton ? (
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
      </Table.Cell>

      {/* Quantity Stepper [- qty +] & Delete (same as Cart Drawer, no dropdown list) */}
      {type === "full" && (
        <Table.Cell className="py-4 w-[126px] sm:w-[144px] align-middle">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => deleteItem(itemKey)}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer shrink-0"
              aria-label="মুছে ফেলুন"
              data-testid="product-delete-button"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            <div className="inline-flex items-center rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 overflow-hidden shrink-0">
              <button
                type="button"
                onClick={() => updateItemQuantity(itemKey, item.quantity - 1)}
                disabled={item.quantity <= 1}
                className="w-7 h-7 flex items-center justify-center text-[#f26522] hover:bg-zinc-100 dark:hover:bg-zinc-700 active:scale-95 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer select-none"
                title="পরিমাণ ১ কমান"
                aria-label="পরিমাণ ১ কমান"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="px-1.5 h-7 flex items-center justify-center bg-white dark:bg-zinc-900 border-x border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-800 dark:text-zinc-200 min-w-[28px] tabular-nums select-none">
                {formatSize(String(item.quantity))}
              </span>
              <button
                type="button"
                onClick={() => updateItemQuantity(itemKey, item.quantity + 1)}
                disabled={item.quantity >= MAX_ITEM_QUANTITY}
                className="w-7 h-7 flex items-center justify-center text-[#f26522] hover:bg-zinc-100 dark:hover:bg-zinc-700 active:scale-95 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer select-none"
                title="পরিমাণ ১ বাড়ান"
                aria-label="পরিমাণ ১ বাড়ান"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>
        </Table.Cell>
      )}

      {/* Unit Price (Fixed width, tabular-nums) */}
      {type === "full" && (
        <Table.Cell className="hidden small:table-cell py-4 w-[96px] sm:w-[112px] text-right align-middle tabular-nums whitespace-nowrap">
          {isItemSkeleton ? (
            <InlineSkeleton className="h-4 w-14 ml-auto" />
          ) : (
            <div className="flex flex-col items-end">
              {item.originalUnitPrice > item.unitPrice && (
                <span className="line-through text-xs text-zinc-400">
                  {formatPrice(item.originalUnitPrice)}
                </span>
              )}
              <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                {item.isFreeItem ? "ফ্রি" : formatPrice(item.unitPrice)}
              </span>
            </div>
          )}
        </Table.Cell>
      )}

      {/* Line Total Price & Right-aligned Savings (Fixed width, tabular-nums) */}
      <Table.Cell className="!pr-2 py-4 w-[112px] sm:w-[140px] text-right align-middle tabular-nums whitespace-nowrap">
        {isItemSkeleton ? (
          <div className="flex flex-col items-end gap-1">
            <InlineSkeleton className="h-5 w-16" />
            <InlineSkeleton className="h-3.5 w-20 bg-emerald-100/90 dark:bg-emerald-900/50" />
          </div>
        ) : (
          <div className="flex flex-col items-end">
            <div className="flex items-baseline justify-end gap-1.5 flex-wrap">
              {item.savingsAmount > 0 && item.originalTotal > item.currentTotal && (
                <span className="line-through text-xs text-zinc-400" data-testid="product-original-price">
                  {formatPrice(item.originalTotal)}
                </span>
              )}
              <span
                className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100"
                data-testid="product-price"
              >
                {item.isFreeItem ? (
                  <span className="text-emerald-600 dark:text-emerald-400">ফ্রি</span>
                ) : (
                  formatPrice(item.currentTotal)
                )}
              </span>
            </div>

            {(item.savingsAmount > 0 || item.isFreeItem) && (
              <span className={`mt-1 text-[11px] sm:text-xs font-medium ${savingsTextColor}`}>
                {item.isFreeItem
                  ? item.savingsAmount > 0
                    ? `ফ্রি (সাশ্রয় ${formatPrice(item.savingsAmount)})`
                    : "ফ্রি উপহার"
                  : `সাশ্রয় ${formatPrice(item.savingsAmount)}`}
              </span>
            )}
          </div>
        )}
      </Table.Cell>
    </Table.Row>
  )
}

export default Item
