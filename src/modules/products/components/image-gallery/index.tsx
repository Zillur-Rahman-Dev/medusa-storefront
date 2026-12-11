"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { HttpTypes } from "@medusajs/types"
import Image from "next/image"
import { ChevronLeft, ChevronRight, Check } from "lucide-react"
import { optimizeCloudinaryUrl } from "@lib/util/media-helpers"

type ImageGalleryProps = {
  images?: HttpTypes.StoreProductImage[] | null
  variants?: HttpTypes.StoreProductVariant[] | null
}

type GalleryImage = {
  id: string
  url: string
}

export default function ImageGallery({ images, variants }: ImageGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const touchStartX = useRef<number | null>(null)
  const searchParams = useSearchParams()
  const selectedVariantId = searchParams?.get("v_id")

  const imageList = useMemo<GalleryImage[]>(() => {
    const allImages: GalleryImage[] = []
    const addImage = (id: string, url?: string | null) => {
      if (!url) return

      const alreadyIncluded = allImages.some(
        (image) => image.id === id || image.url === url
      )

      if (!alreadyIncluded) {
        allImages.push({ id, url })
      }
    }

    images?.forEach((image) => addImage(image.id, image.url))

    variants?.forEach((variant) => {
      if (variant.thumbnail) {
        addImage(`variant-thumbnail-${variant.id}`, variant.thumbnail)
      }

      variant.images?.forEach((variantImage) => {
        addImage(variantImage.id, variantImage.url)
      })
    })

    return allImages
  }, [images, variants])

  const hasImages = imageList.length > 0
  const safeIndex = selectedIndex < imageList.length ? selectedIndex : 0
  const activeImage = hasImages ? imageList[safeIndex] : null

  useEffect(() => {
    const selectedVariant = variants?.find(
      (variant) => variant.id === selectedVariantId
    )
    const variantImage = selectedVariant?.thumbnail
      ? {
          id: `variant-thumbnail-${selectedVariant.id}`,
          url: selectedVariant.thumbnail,
        }
      : selectedVariant?.images?.find((image) => image.url)

    if (!variantImage) {
      return
    }

    const variantImageIndex = imageList.findIndex(
      (image) =>
        (variantImage.id && image.id === variantImage.id) ||
        (variantImage.url && image.url === variantImage.url)
    )

    if (variantImageIndex >= 0) {
      setSelectedIndex(variantImageIndex)
    }
  }, [imageList, selectedVariantId, variants])

  const handlePrev = () => {
    if (!hasImages) return
    setSelectedIndex((prev) => (prev === 0 ? imageList.length - 1 : prev - 1))
  }

  const handleNext = () => {
    if (!hasImages) return
    setSelectedIndex((prev) => (prev === imageList.length - 1 ? 0 : prev + 1))
  }

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    const startX = touchStartX.current
    touchStartX.current = null

    if (startX === null) return

    const distance = event.changedTouches[0].clientX - startX
    if (Math.abs(distance) < 40) return

    if (distance < 0) {
      handleNext()
    } else {
      handlePrev()
    }
  }

  return (
    <div className="mx-auto flex w-full flex-row items-start gap-2.5 sm:gap-4 lg:max-w-[560px] lg:items-stretch">
      {/* Left Side: Vertical Small Thumbnails on both mobile & desktop */}
      {hasImages && (
        <div
          className="flex min-h-0 max-h-[204px] shrink-0 flex-col gap-1 self-start overflow-y-auto scrollbar-none no-scrollbar w-12 sm:max-h-[280px] sm:w-16 sm:gap-2 lg:max-h-[520px] lg:w-20 lg:self-stretch"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
        >
          {imageList.map((img, idx) => {
            const isSelected = idx === safeIndex
            return (
              <button
                key={img.id || idx}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`relative aspect-square w-12 shrink-0 overflow-hidden rounded border bg-white transition-all duration-200 dark:bg-zinc-800 sm:w-16 lg:w-20 ${
                  isSelected
                    ? "border-amber-500 dark:border-amber-400 ring-1 ring-amber-400/40 shadow-xs"
                    : "border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600 opacity-80 hover:opacity-100"
                }`}
              >
                {img.url ? (
                  <Image
                    src={optimizeCloudinaryUrl(img.url, 160)}
                    alt={`Product thumbnail ${idx + 1}`}
                    fill
                    sizes="80px"
                    className="object-cover object-center p-0.5"
                    unoptimized
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-zinc-400">
                    ছবি {idx + 1}
                  </div>
                )}

                {isSelected && (
                  <div className="absolute top-1 right-1 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-sm">
                    <Check className="w-2 h-2 sm:w-2.5 sm:h-2.5 stroke-[3]" />
                  </div>
                )}
              </button>
            )
          })}
        </div>
      )}

      {/* Right Side: Large Main Display Image with very small round corners */}
      <div
        className="group relative flex aspect-square min-w-0 flex-1 items-center justify-center touch-pan-y overflow-hidden rounded border border-zinc-200/80 bg-white dark:border-zinc-800 dark:bg-zinc-900"
        onTouchStart={(event) => {
          touchStartX.current = event.touches[0]?.clientX ?? null
        }}
        onTouchEnd={handleTouchEnd}
      >
        {activeImage?.url ? (
          <Image
            src={optimizeCloudinaryUrl(activeImage.url, 720)}
            alt="Product main image"
            fill
            priority
            sizes="(max-width: 768px) 80vw, 600px"
            className="object-contain p-2 sm:p-4 transition-transform duration-300 group-hover:scale-105"
            unoptimized
          />
        ) : (
          <div className="text-center p-8 text-zinc-400">
            <span className="text-6xl mb-2 block">🍯</span>
            <span className="text-sm">খাঁটি প্রাকৃতিক মধুর ছবি</span>
          </div>
        )}

        {/* Left Arrow Button */}
        {hasImages && imageList.length > 1 && (
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous Image"
            className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 dark:bg-zinc-800/90 hover:bg-white dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 shadow-md flex items-center justify-center transition-all opacity-80 hover:opacity-100 hover:scale-110"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        {/* Right Arrow Button */}
        {hasImages && imageList.length > 1 && (
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next Image"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 dark:bg-zinc-800/90 hover:bg-white dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 shadow-md flex items-center justify-center transition-all opacity-80 hover:opacity-100 hover:scale-110"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}

        {/* Image Counter indicator */}
        {hasImages && imageList.length > 1 && (
          <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold bg-black/50 text-white backdrop-blur-sm">
            {safeIndex + 1} / {imageList.length}
          </div>
        )}
      </div>
    </div>
  )
}
