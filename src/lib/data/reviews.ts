import "server-only"
import { MEDUSA_BACKEND_URL, PUBLISHABLE_KEY } from "@lib/config"
import type { ProductReviewStats, ReviewItem } from "@modules/reviews/types"

export interface ProductReviewsData {
  reviews: ReviewItem[]
  stats: ProductReviewStats
}

const EMPTY_STATS: ProductReviewStats = {
  average_rating: 0,
  total_count: 0,
  rating_counts: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
}

export function mapBackendReview(raw: any): ReviewItem {
  return {
    id: String(raw.id),
    name: String(raw.customer_name || "সম্মানিত গ্রাহক"),
    rating: Number(raw.rating || 5),
    title: raw.title ?? null,
    comment: String(raw.comment || ""),
    images: Array.isArray(raw.images) ? raw.images : null,
    isVerifiedPurchase: Boolean(raw.is_verified_purchase),
    createdAt: raw.created_at ?? undefined,
  }
}

/**
 * Fetches approved reviews for a product with Next.js ISR caching so
 * Render Free is never hit per storefront page view.
 */
export async function fetchProductReviews(
  productId: string
): Promise<ProductReviewsData> {
  if (!productId) {
    return { reviews: [], stats: EMPTY_STATS }
  }

  try {
    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/store/products/${encodeURIComponent(
        productId
      )}/reviews?limit=20&offset=0`,
      {
        headers: {
          "x-publishable-api-key": PUBLISHABLE_KEY,
        },
        next: {
          revalidate: 300,
          tags: ["products", "reviews", `reviews-${productId}`],
        },
      }
    )

    if (!res.ok) {
      return { reviews: [], stats: EMPTY_STATS }
    }

    const json = await res.json()
    const reviews: ReviewItem[] = Array.isArray(json?.reviews)
      ? json.reviews.map(mapBackendReview)
      : []

    return {
      reviews,
      stats: json?.stats ?? EMPTY_STATS,
    }
  } catch {
    return { reviews: [], stats: EMPTY_STATS }
  }
}
