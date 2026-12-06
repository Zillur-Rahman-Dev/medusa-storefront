"use client"

import { Heading, Table } from "@medusajs/ui"
import { ConsolidatedCartItem } from "@lib/util/cart-helpers"
import Item from "@modules/cart/components/item"

type ItemsTemplateProps = {
  items: ConsolidatedCartItem[]
}

const ItemsTemplate = ({ items }: ItemsTemplateProps) => {
  return (
    <div className="w-full overflow-x-auto">
      <div className="pb-3 flex items-center">
        <Heading className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          শপিং কার্ট
        </Heading>
      </div>
      <Table className="table-fixed w-full">
        <Table.Header className="border-t-0">
          <Table.Row className="text-ui-fg-subtle txt-medium-plus">
            <Table.HeaderCell className="!pl-0 w-[76px] sm:w-[92px]">পণ্য</Table.HeaderCell>
            <Table.HeaderCell className="w-auto"></Table.HeaderCell>
            <Table.HeaderCell className="w-[126px] sm:w-[144px]">পরিমাণ</Table.HeaderCell>
            <Table.HeaderCell className="hidden small:table-cell w-[96px] sm:w-[112px] text-right">
              একক মূল্য
            </Table.HeaderCell>
            <Table.HeaderCell className="!pr-2 w-[112px] sm:w-[140px] text-right">
              মোট মূল্য
            </Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {items.map((item) => (
            <Item key={item.variantId || item.id} item={item} />
          ))}
        </Table.Body>
      </Table>
    </div>
  )
}

export default ItemsTemplate
