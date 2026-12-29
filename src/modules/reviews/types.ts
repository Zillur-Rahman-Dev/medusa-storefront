export type ReviewItem = {
  id: string
  name: string
  avatarUrl?: string
  rating: number
  productTitle?: string
  title?: string | null
  comment: string
  images?: string[] | null
  isVerifiedPurchase?: boolean
  createdAt?: string
  adminReply?: {
    author: string
    avatarUrl?: string
    comment: string
  }
}

export type ProductReviewSubmitPayload = {
  customer_name: string
  customer_email?: string
  rating: number
  title?: string
  comment: string
  website?: string
}

export type ProductReviewStats = {
  average_rating: number
  total_count: number
  rating_counts: Record<1 | 2 | 3 | 4 | 5, number>
}
