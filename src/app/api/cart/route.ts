import { NextResponse } from "next/server"
import { retrieveCart } from "@lib/data/cart"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const cart = await retrieveCart()
    return NextResponse.json({ cart: cart ?? null })
  } catch (err: any) {
    return NextResponse.json(
      { cart: null, error: err?.message || String(err) },
      { status: 500 }
    )
  }
}
