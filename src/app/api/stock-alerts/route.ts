import { NextRequest, NextResponse } from "next/server"
import {
  insertStockAlert,
  isValidBdMobileNumber,
  normalizeBdMobileNumber,
} from "@lib/neon-db"

export const dynamic = "force-dynamic"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      productId,
      productTitle,
      productHandle,
      variantId,
      variantTitle,
      phone,
    } = body || {}

    if (
      !productId ||
      typeof productId !== "string" ||
      !productTitle ||
      typeof productTitle !== "string"
    ) {
      return NextResponse.json(
        { success: false, error: "পণ্যের তথ্য পাওয়া যায়নি।" },
        { status: 400 }
      )
    }

    const rawPhone = typeof phone === "string" ? phone.trim() : ""
    const normalizedPhone = normalizeBdMobileNumber(rawPhone)

    if (!isValidBdMobileNumber(normalizedPhone)) {
      return NextResponse.json(
        {
          success: false,
          error: "অনুগ্রহ করে সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন (যেমন: 017xxxxxxxx)।",
        },
        { status: 400 }
      )
    }

    const result = await insertStockAlert({
      productId: productId.trim(),
      productTitle: productTitle.trim(),
      productHandle:
        typeof productHandle === "string" ? productHandle.trim() : undefined,
      variantId: typeof variantId === "string" ? variantId.trim() : undefined,
      variantTitle:
        typeof variantTitle === "string" ? variantTitle.trim() : undefined,
      phone: normalizedPhone,
    })

    return NextResponse.json({
      success: true,
      alertId: result.id,
      phone: result.phone,
      alreadySubscribed: result.alreadySubscribed,
    })
  } catch (error) {
    console.error("POST /api/stock-alerts error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "রিকোয়েস্টটি সেভ করতে সমস্যা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।",
      },
      { status: 500 }
    )
  }
}
