import { NextRequest, NextResponse } from "next/server"
import { MEDUSA_BACKEND_URL, PUBLISHABLE_KEY } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { fetchProductReviews, mapBackendReview } from "@lib/data/reviews"

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  const data = await fetchProductReviews(id)

  return NextResponse.json({
    success: true,
    reviews: data.reviews,
    stats: data.stats,
  })
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params

  try {
    const body = await req.json()
    const authHeaders = await getAuthHeaders()

    const forwardedHeaders: Record<string, string> = {
      "Content-Type": "application/json",
      "x-publishable-api-key": PUBLISHABLE_KEY,
      ...authHeaders,
    }

    const cfIp = req.headers.get("cf-connecting-ip")
    const forwardedFor = req.headers.get("x-forwarded-for")
    const realIp = req.headers.get("x-real-ip")

    if (cfIp) forwardedHeaders["cf-connecting-ip"] = cfIp
    if (forwardedFor) forwardedHeaders["x-forwarded-for"] = forwardedFor
    if (realIp) forwardedHeaders["x-real-ip"] = realIp

    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/store/products/${encodeURIComponent(id)}/reviews`,
      {
        method: "POST",
        headers: forwardedHeaders,
        body: JSON.stringify(body),
      }
    )

    const data = await res.json().catch(() => ({}))

    if (!res.ok) {
      return NextResponse.json(
        {
          success: false,
          code: res.status === 409 ? "DUPLICATE_REVIEW" : undefined,
          message:
            data?.message || "রিভিউ জমা দিতে সমস্যা হয়েছে, আবার চেষ্টা করুন।",
        },
        { status: res.status }
      )
    }

    return NextResponse.json(
      {
        success: true,
        review: data?.review ? mapBackendReview(data.review) : null,
        message:
          data?.message ||
          "ধন্যবাদ! আপনার রিভিউ সফলভাবে জমা হয়েছে এবং অ্যাডমিন অনুমোদনের পর প্রকাশিত হবে।",
      },
      { status: 201 }
    )
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে, কিছুক্ষণ পর চেষ্টা করুন।",
      },
      { status: 500 }
    )
  }
}
