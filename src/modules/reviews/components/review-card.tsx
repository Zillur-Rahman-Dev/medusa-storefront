import React from "react"
import { BadgeCheck, Star } from "lucide-react"
import { optimizeCloudinaryUrl } from "@lib/util/media-helpers"
import { ReviewItem } from "../types"

type ReviewCardProps = {
  review: ReviewItem
}

const AVATAR_PALETTES = [
  "bg-amber-100 text-amber-900 border-amber-300/80 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800",
  "bg-orange-100 text-orange-900 border-orange-300/80 dark:bg-orange-950/70 dark:text-orange-300 dark:border-orange-800",
  "bg-emerald-100 text-emerald-900 border-emerald-300/80 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800",
  "bg-teal-100 text-teal-900 border-teal-300/80 dark:bg-teal-950/70 dark:text-teal-300 dark:border-teal-800",
  "bg-rose-100 text-rose-900 border-rose-300/80 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800",
]

function getAvatarPalette(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return AVATAR_PALETTES[Math.abs(hash) % AVATAR_PALETTES.length]
}

function getInitialChar(name: string): string {
  if (!name) return "গ"
  const clean = name.trim()
  return clean.slice(0, 1)
}

export default function ReviewCard({ review }: ReviewCardProps) {
  const initial = getInitialChar(review.name)
  const palette = getAvatarPalette(review.name)

  return (
    <div className="flex flex-col justify-between h-full p-5 sm:p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs hover:shadow-md transition-all duration-200">
      <div>
        {/* Header: Avatar + Customer Info + Star Rating */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {review.avatarUrl ? (
              <img
                src={optimizeCloudinaryUrl(review.avatarUrl, 120)}
                alt={review.name}
                className="w-10 h-10 rounded-full object-cover border border-amber-300/80 dark:border-amber-700 shadow-xs shrink-0"
              />
            ) : (
              <div
                className={`w-10 h-10 rounded-full border flex items-center justify-center font-bold text-base shadow-xs shrink-0 ${palette}`}
              >
                {initial}
              </div>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <h4 className="font-bold text-sm sm:text-base text-zinc-900 dark:text-zinc-100 leading-tight">
                  {review.name}
                </h4>
                {review.isVerifiedPurchase && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800">
                    <BadgeCheck className="w-3 h-3" />
                    <span>Verified Buyer</span>
                  </span>
                )}
              </div>
              {review.productTitle && (
                <span className="inline-block text-[11px] font-semibold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded-md mt-1 border border-amber-200/50 dark:border-amber-900/40">
                  {review.productTitle}
                </span>
              )}
            </div>
          </div>

          {/* Stars */}
          <div className="flex items-center gap-0.5 shrink-0 pt-0.5">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                  i < review.rating
                    ? "fill-amber-400 text-amber-400"
                    : "text-zinc-200 dark:text-zinc-700"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Review Title */}
        {review.title && (
          <p className="mt-3 text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100">
            {review.title}
          </p>
        )}

        {/* Review Comment */}
        <p
          className={`${
            review.title ? "mt-1" : "mt-3.5"
          } text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed`}
        >
          &ldquo;{review.comment}&rdquo;
        </p>

        {/* Review Images */}
        {Array.isArray(review.images) && review.images.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {review.images.map((url, idx) => (
              <a
                key={`${review.id}-img-${idx}`}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="block h-14 w-14 overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-700"
              >
                <img
                  src={optimizeCloudinaryUrl(url, 160)}
                  alt={`গ্রাহকের ছবি ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
              </a>
            ))}
          </div>
        )}
      </div>

      {/* Admin Reply (If Present - neatly aligned at the bottom) */}
      {review.adminReply && (
        <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800">
          <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-800/50">
            <div className="flex items-center gap-2 mb-1">
              {review.adminReply.avatarUrl ? (
                <img
                  src={optimizeCloudinaryUrl(review.adminReply.avatarUrl, 80)}
                  alt={review.adminReply.author}
                  className="w-5 h-5 rounded-full object-cover border border-amber-400 shrink-0"
                />
              ) : (
                <div className="w-5 h-5 rounded-full bg-gradient-to-br from-amber-500 to-amber-600 text-white flex items-center justify-center font-bold text-[10px] shrink-0 shadow-xs">
                  🍯
                </div>
              )}
              <span className="font-bold text-xs text-amber-900 dark:text-amber-300">
                {review.adminReply.author} (অফিশিয়াল উত্তর)
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-amber-950/90 dark:text-amber-200/90 leading-relaxed pl-7">
              {review.adminReply.comment}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
