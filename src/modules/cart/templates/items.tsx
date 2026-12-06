"use client"

import { Heading, Table } from "@medusajs/ui"
import { ConsolidatedCartItem } from "@lib/util/cart-helpers"
import Item from "@modules/cart/components/item"

type ItemsTemplateProps = {
  items: ConsolidatedCartItem[]
}

const ItemsTemplate = ({ items }: ItemsTemplateProps) => {
  return (
    <div>
      <div className="pb-3 flex items-center">
        <Heading className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          শপিং কার্ট
        </Heading>
      </div>
      <Table>
        <Table.Header className="border-t-0">
          <Table.Row className="text-ui-fg-subtle txt-medium-plus">
            <Table.HeaderCell className="!pl-0">পণ্য</Table.HeaderCell>
            <Table.HeaderCell></Table.HeaderCell>
            <Table.HeaderCell>পরিমাণ</Table.HeaderCell>
            <Table.HeaderCell className="hidden small:table-cell">
              একক মূল্য
            </Table.HeaderCell>
            <Table.HeaderCell className="!pr-0 text-right">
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
