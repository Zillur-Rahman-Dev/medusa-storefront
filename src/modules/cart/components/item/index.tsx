"use client"

import React, { useMemo } from "react"
import { Table, Text, clx } from "@medusajs/ui"
import { Minus, Plus, Trash2 } from "lucide-react"
import CartItemSelect from "@modules/cart/components/cart-item-select"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useCart } from "@lib/hooks/use-cart"
import { ConsolidatedCartItem, MAX_ITEM_QUANTITY } from "@lib/util/cart-helpers"
import { formatPrice, formatSize } from "@lib/util/money"
import { InlineSkeleton, ItemSavingsLine } from "@modules/cart/components/shared"

type ItemProps = {
  item: ConsolidatedCartItem
  type?: "full" | "preview"
}

const Item = ({ item, type = "full" }: ItemProps) => {
  const {
    skeletonVariantIds,
    dimmedVariantIds,
    updateItemQuantity,
    deleteItem,
  } = useCart()

  const itemKey = item.variantId || item.id
  const isItemSkeleton = item.isOptimistic || skeletonVariantIds.has(itemKey)
  const isItemDimmed = !isItemSkeleton && dimmedVariantIds.has(itemKey)

  const quantityOptions = useMemo(() => {
    const optionsSet = new Set<number>()
    for (let i = 1; i <= 10; i++) {
      optionsSet.add(i)
    }
    if (item.quantity > 10) {
      for (let i = 11; i <= Math.min(MAX_ITEM_QUANTITY, item.quantity + 2); i++) {
        optionsSet.add(i)
      }
    }
    return Array.from(optionsSet).sort((a, b) => a - b)
  }, [item.quantity])

  return (
    <Table.Row className="w-full" data-testid="product-row">
      {/* Square Product Image */}
      <Table.Cell className="!pl-0 py-4 pr-3 w-20 sm:w-24">
        <LocalizedClientLink
          href={`/products/${item.productHandle || ""}`}
          className={clx(
            "relative block rounded-xl overflow-hidden border border-zinc-200/80 dark:border-zinc-700 bg-white dark:bg-zinc-800",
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

      {/* Title, Variant & 3rd-Line Savings + Promo Tag */}
      <Table.Cell className="text-left py-4">
        <Text
          className="txt-medium-plus text-zinc-900 dark:text-zinc-100 font-medium"
          data-testid="product-title"
        >
          <LocalizedClientLink
            href={`/products/${item.productHandle || ""}`}
            className="hover:text-[#f26522] transition-colors"
          >
            {item.title}
          </LocalizedClientLink>
        </Text>
        {item.variantTitle && (
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5" data-testid="product-variant">
            ভ্যারিয়েন্ট: {formatSize(item.variantTitle)}
          </p>
        )}

        <ItemSavingsLine
          savingsAmount={item.savingsAmount}
          isFreeItem={item.isFreeItem}
          itemPromotions={item.itemPromotions}
          isSkeleton={isItemSkeleton}
          isDimmed={isItemDimmed}
        />
      </Table.Cell>

      {/* Quantity & Delete */}
      {type === "full" && (
        <Table.Cell className="py-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => deleteItem(itemKey)}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
              aria-label="মুছে ফেলুন"
              data-testid="product-delete-button"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => updateItemQuantity(itemKey, item.quantity - 1)}
                disabled={item.quantity <= 1}
                className="w-7 h-8 flex items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-[#f26522] hover:bg-zinc-100 dark:hover:bg-zinc-700 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                title="পরিমাণ ১ কমান"
                aria-label="পরিমাণ ১ কমান"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <CartItemSelect
                value={item.quantity}
                onChange={(value) =>
                  updateItemQuantity(itemKey, parseInt(value.target.value, 10))
                }
                className="w-14 h-9 p-2"
                data-testid="product-select-button"
              >
                {quantityOptions.map((qty) => (
                  <option value={qty} key={qty}>
                    {formatSize(String(qty))}
                  </option>
                ))}
              </CartItemSelect>
              <button
                type="button"
                onClick={() => updateItemQuantity(itemKey, item.quantity + 1)}
                disabled={item.quantity >= MAX_ITEM_QUANTITY}
                className="w-7 h-8 flex items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-[#f26522] hover:bg-zinc-100 dark:hover:bg-zinc-700 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                title="পরিমাণ ১ বাড়ান"
                aria-label="পরিমাণ ১ বাড়ান"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </Table.Cell>
      )}

      {/* Unit Price */}
      {type === "full" && (
        <Table.Cell className="hidden small:table-cell py-4">
          {isItemSkeleton ? (
            <InlineSkeleton className="h-4 w-14" />
          ) : (
            <div
              className={`flex flex-col transition-opacity duration-150 ${
                isItemDimmed ? "opacity-50" : "opacity-100"
              }`}
            >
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

      {/* Line Total Price */}
      <Table.Cell className="!pr-0 py-4 text-right">
        {isItemSkeleton ? (
          <InlineSkeleton className="h-5 w-16 ml-auto" />
        ) : (
          <div
            className={`flex flex-col items-end transition-opacity duration-150 ${
              isItemDimmed ? "opacity-50" : "opacity-100"
            }`}
          >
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
        )}
      </Table.Cell>
    </Table.Row>
  )
}

export default Item
