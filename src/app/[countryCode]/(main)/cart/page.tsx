import CartTemplate from "@modules/cart/templates"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "শপিং কার্ট | PURE HONEY",
  description: "আপনার শপিং কার্ট দেখুন ও পরিচালনা করুন",
}

export async function generateStaticParams() {
  return [{ countryCode: "bd" }]
}

export default function Cart() {
  return <CartTemplate />
}
