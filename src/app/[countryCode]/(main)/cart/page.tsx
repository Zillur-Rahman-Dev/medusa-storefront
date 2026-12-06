import { retrieveCart } from "@lib/data/cart"
import { retrieveCustomer } from "@lib/data/customer"
import CartTemplate from "@modules/cart/templates"
import { Metadata } from "next"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "শপিং কার্ট | PURE HONEY",
  description: "আপনার শপিং কার্ট দেখুন ও পরিচালনা করুন",
}

export default async function Cart() {
  const [cart, customer] = await Promise.all([
    retrieveCart().catch((error) => {
      console.error(error)
      return null
    }),
    retrieveCustomer().catch(() => null),
  ])

  return <CartTemplate initialCart={cart} customer={customer} />
}
