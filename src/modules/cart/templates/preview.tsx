"use client"

import repeat from "@lib/util/repeat"
import { HttpTypes } from "@medusajs/types"
import { clx } from "@medusajs/ui"
import { consolidateCartItems } from "@lib/util/cart-helpers"
import Item from "@modules/cart/components/item"
import SkeletonLineItem from "@modules/skeletons/components/skeleton-line-item"

type ItemsTemplateProps = {
  cart: HttpTypes.StoreCart
}

const ItemsPreviewTemplate = ({ cart }: ItemsTemplateProps) => {
  const items = consolidateCartItems(cart)
  const hasOverflow = items.length > 4

  return (
    <div
      className={clx("divide-y divide-zinc-100 dark:divide-zinc-800", {
        "overflow-y-scroll overflow-x-hidden no-scrollbar max-h-[420px]":
          hasOverflow,
      })}
      data-testid="items-table"
    >
      {cart?.items
        ? items.map((item) => (
            <Item key={item.variantId || item.id} item={item} type="preview" />
          ))
        : repeat(5).map((i) => <SkeletonLineItem key={i} />)}
    </div>
  )
}

export default ItemsPreviewTemplate
