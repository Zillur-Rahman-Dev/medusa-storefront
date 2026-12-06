"use client"

import { Heading } from "@medusajs/ui"
import { ConsolidatedCartItem } from "@lib/util/cart-helpers"
import { formatSize } from "@lib/util/money"
import Item from "@modules/cart/components/item"

type ItemsTemplateProps = {
  items: ConsolidatedCartItem[]
}

const ItemsTemplate = ({ items }: ItemsTemplateProps) => {
  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <div className="w-full">
      <div className="pb-3 sm:pb-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-2">
        <Heading className="text-lg sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          শপিং কার্ট
        </Heading>
        <span className="text-xs sm:text-sm font-medium text-zinc-500 dark:text-zinc-400">
          {formatSize(String(totalCount))} টি পণ্য
        </span>
      </div>

      {/* Desktop 4-Column Header */}
      <div className="hidden md:grid md:grid-cols-[1fr_96px_124px_132px] lg:grid-cols-[1fr_104px_128px_140px] items-center gap-4 lg:gap-5 py-2.5 border-b border-zinc-100 dark:border-zinc-800 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
        <span>পণ্য</span>
        <span className="text-center">একক মূল্য</span>
        <span className="text-center">পরিমাণ</span>
        <span className="text-right">মোট মূল্য</span>
      </div>

      <div className="flex flex-col divide-y divide-zinc-100 dark:divide-zinc-800">
        {items.map((item) => (
          <Item key={item.variantId || item.id} item={item} />
        ))}
      </div>
    </div>
  )
}

export default ItemsTemplate
