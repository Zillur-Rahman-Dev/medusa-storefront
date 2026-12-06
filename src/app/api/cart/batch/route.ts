import { NextRequest, NextResponse } from "next/server"
import { batchSyncCart, BatchSyncPayload } from "@lib/data/cart"

export async function POST(req: NextRequest) {
  try {
    const body: BatchSyncPayload = await req.json()
    const result = (await batchSyncCart(body)) as any
    const response = NextResponse.json(result)
    if (body.clearAll || result.cartDeleted) {
      response.cookies.set("_medusa_cart_id", "", { maxAge: -1, path: "/" })
    } else if (result.cartId) {
      response.cookies.set("_medusa_cart_id", result.cartId, {
        maxAge: 60 * 60 * 24 * 7,
        httpOnly: true,
        sameSite: "strict",
        secure: process.env.NODE_ENV === "production",
        path: "/",
      })
    }
    return response
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || String(err) },
      { status: 500 }
    )
  }
}
