"use client"

import React, { useRef, useState, useEffect } from "react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface FeaturedCategoriesProps {
  categories?: HttpTypes.StoreProductCategory[]
  title?: string
  storeMetadata?: Record<string, any>
}

type CategoryItem = {
  id: string
  name: string
  handle: string
  image: string
  rank: number
}

export default function FeaturedCategories({
  categories = [],
  title,
  storeMetadata,
}: FeaturedCategoriesProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  // Ignored demo handles (apparel, merch, etc.)
  const ignoredHandles = ["shirts", "sweatshirts", "pants", "merch"]

  // Determine section title: prop -> store metadata -> category metadata -> fallback
  const metaCategoryWithTitle = categories.find(
    (c) =>
      c.metadata?.category_section_title &&
      String(c.metadata.category_section_title).trim().length > 0
  )
  const resolvedTitle =
    (title && title.trim().length > 0 && title.trim()) ||
    (storeMetadata?.category_section_title &&
      String(storeMetadata.category_section_title).trim()) ||
    (metaCategoryWithTitle?.metadata?.category_section_title &&
      String(metaCategoryWithTitle.metadata.category_section_title).trim()) ||
    "জনপ্রিয় ক্যাটাগরি"

  // Filter categories strictly:
  // Each category only needs `image_url` in metadata (no need to write layout on every single category!)
  // If layout is specified on store or category, it is respected.
  const displayList: CategoryItem[] = categories
    .filter((cat) => {
      if (!cat || !cat.handle) return false
      if (ignoredHandles.includes(cat.handle.toLowerCase())) return false

      const meta = (cat.metadata || {}) as Record<string, any>

      // Skip if explicitly marked inactive
      if (meta.active === false || meta.active === "false") {
        return false
      }

      // If category has a specific layout assigned that is NOT categories, skip
      if (
        meta.layout &&
        String(meta.layout).trim().toLowerCase() !== "categories" &&
        String(meta.layout).trim().toLowerCase() !== "category_section"
      ) {
        return false
      }

      // Strict metadata requirement: image_url MUST be provided in metadata (No default dummy data)
      const imageUrl = meta.image_url || meta.image
      if (!imageUrl || String(imageUrl).trim().length === 0) {
        return false
      }

      return true
    })
    .map((cat) => {
      const meta = (cat.metadata || {}) as Record<string, any>
      const name = cat.name ? cat.name.trim() : (meta.title || meta.name || "").trim()
      const imageUrl = String(meta.image_url || meta.image).trim()
      const rank = typeof cat.rank === "number" ? cat.rank : 99

      return {
        id: cat.id,
        name,
        handle: cat.handle,
        image: imageUrl,
        rank,
      }
    })
    // Sort strictly by Medusa Admin "Edit ranking" drag & drop rank
    .sort((a, b) => a.rank - b.rank)

  // Update scroll buttons visibility
  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current
      setCanScrollLeft(scrollLeft > 10)
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10)
    }
  }

  useEffect(() => {
    checkScroll()
    const el = scrollRef.current
    if (el) {
      el.addEventListener("scroll", checkScroll, { passive: true })
      window.addEventListener("resize", checkScroll)
      return () => {
        el.removeEventListener("scroll", checkScroll)
        window.removeEventListener("resize", checkScroll)
      }
    }
  }, [displayList.length])

  const handleScroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const offset = direction === "left" ? -260 : 260
      scrollRef.current.scrollBy({ left: offset, behavior: "smooth" })
    }
  }

  // If no category has been configured with image_url in backend metadata, hide section completely
  if (displayList.length === 0) {
    return null
  }

  return (
    <section className="py-3 sm:py-4.5 bg-[#FCFBF8] dark:bg-zinc-950/40 border-b border-stone-200/60 dark:border-zinc-800 transition-colors">
      <div className="content-container">
        {/* Header Row: ONLY Section Title & Navigation Arrows (No subtitle, no description, vertically small) */}
        <div className="flex items-center justify-between mb-2.5 sm:mb-3.5">
          <h2 className="text-base sm:text-lg md:text-xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
            {resolvedTitle}
          </h2>

          {/* Desktop Navigation Arrows */}
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleScroll("left")}
              disabled={!canScrollLeft}
              aria-label="Previous categories"
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                canScrollLeft
                  ? "bg-amber-500 hover:bg-amber-600 text-white shadow-xs active:scale-95 cursor-pointer"
                  : "bg-zinc-200 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-600 cursor-not-allowed opacity-40"
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleScroll("right")}
              disabled={!canScrollRight}
              aria-label="Next categories"
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                canScrollRight
                  ? "bg-amber-500 hover:bg-amber-600 text-white shadow-xs active:scale-95 cursor-pointer"
                  : "bg-zinc-200 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-600 cursor-not-allowed opacity-40"
              }`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Categories Carousel Slider (Squircle Card Container + Outside Below Title) */}
        <div className="relative group/carousel">
          {/* Mobile floating left arrow */}
          {canScrollLeft && (
            <button
              type="button"
              onClick={() => handleScroll("left")}
              aria-label="Scroll left"
              className="sm:hidden absolute left-0 top-[36px] -translate-y-1/2 -translate-x-1 z-10 w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-md active:scale-90"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Mobile floating right arrow */}
          {canScrollRight && (
            <button
              type="button"
              onClick={() => handleScroll("right")}
              aria-label="Scroll right"
              className="sm:hidden absolute right-0 top-[36px] -translate-y-1/2 translate-x-1 z-10 w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-md active:scale-90"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}

          <div
            ref={scrollRef}
            className="flex items-start gap-3 sm:gap-4 overflow-x-auto scrollbar-none no-scrollbar pb-1 pt-0.5 scroll-smooth -mx-2 px-2 sm:mx-0 sm:px-0"
            style={{
              WebkitOverflowScrolling: "touch",
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            {displayList.map((cat) => (
              <LocalizedClientLink
                key={cat.id}
                href={`/categories/${cat.handle}`}
                className="group flex flex-col items-center shrink-0 w-[78px] sm:w-[92px] md:w-[104px] text-center transition-all"
              >
                {/* Squircle Card Container (Image ONLY inside the card) */}
                <div className="w-[70px] h-[70px] sm:w-[82px] sm:h-[82px] md:w-[92px] md:h-[92px] rounded-2xl bg-white dark:bg-zinc-900 border border-stone-200/90 dark:border-zinc-800 shadow-2xs group-hover:shadow-md group-hover:border-amber-400 dark:group-hover:border-amber-500/80 transition-all duration-200 flex items-center justify-center p-2.5 group-hover:-translate-y-1">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-11 h-11 sm:w-13 sm:h-13 md:w-15 md:h-15 object-contain transition-transform duration-300 group-hover:scale-110 drop-shadow-2xs"
                    loading="lazy"
                  />
                </div>

                {/* Category Title OUTSIDE & BELOW the card */}
                <span className="mt-2 text-xs sm:text-[13px] font-semibold text-zinc-800 dark:text-zinc-200 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors line-clamp-1 max-w-full px-0.5">
                  {cat.name}
                </span>
              </LocalizedClientLink>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
