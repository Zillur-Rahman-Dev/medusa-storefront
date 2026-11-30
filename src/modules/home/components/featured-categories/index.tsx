"use client"

import React, { useRef, useState, useEffect } from "react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface FeaturedCategoriesProps {
  categories?: HttpTypes.StoreProductCategory[]
  title?: string
}

type CategoryItem = {
  id: string
  name: string
  handle: string
  image?: string | null
  order: number
}

// Known real product images matching Medusa handles (so each category gets its distinct product shot)
const KNOWN_HONEY_IMAGES: Record<string, string> = {
  "sundarban-kholisha-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1794167286/c5582ba6-d0c3-43b3-afbf-57ead15f9b54_imgi_138_c9eefb3810ff098b0fc9651e2e21f012.jpg.jpg",
  "mustard-flower-honey":
    "https://res.cloudinary.com/dqseoiw8p/raw/upload/v1794166098/e9b3e553-c496-419a-a1ca-e817d73045f1_imgi_176_1751782381-whatsapp-image-2025-07-05-at-9.47.28-pm.jpg",
  "black-seed-flower-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1794167194/2f318c58-a2a2-48bc-80e6-56ccd4b5a553_imgi_176_1751782381-whatsapp-image-2025-07-05-at-9.47.28-pm.jpg.jpg",
  "lychee-flower-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1794167194/2f318c58-a2a2-48bc-80e6-56ccd4b5a553_imgi_176_1751782381-whatsapp-image-2025-07-05-at-9.47.28-pm.jpg.jpg",
  "wild-hill-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1794167286/c5582ba6-d0c3-43b3-afbf-57ead15f9b54_imgi_138_c9eefb3810ff098b0fc9651e2e21f012.jpg.jpg",
  "plum-babool-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1794167194/2f318c58-a2a2-48bc-80e6-56ccd4b5a553_imgi_176_1751782381-whatsapp-image-2025-07-05-at-9.47.28-pm.jpg.jpg",
  "sunflower-flaxseed-honey":
    "https://res.cloudinary.com/dqseoiw8p/raw/upload/v1794166098/e9b3e553-c496-419a-a1ca-e817d73045f1_imgi_176_1751782381-whatsapp-image-2025-07-05-at-9.47.28-pm.jpg",
  "sundarban-wild-forest-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1794167286/c5582ba6-d0c3-43b3-afbf-57ead15f9b54_imgi_138_c9eefb3810ff098b0fc9651e2e21f012.jpg.jpg",
}

const FALLBACK_CATEGORY_IMAGES: Record<string, string> = {
  "natural-honey":
    "https://res.cloudinary.com/dqseoiw8p/raw/upload/v1794166098/e9b3e553-c496-419a-a1ca-e817d73045f1_imgi_176_1751782381-whatsapp-image-2025-07-05-at-9.47.28-pm.jpg",
  "sundarban-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1794167286/c5582ba6-d0c3-43b3-afbf-57ead15f9b54_imgi_138_c9eefb3810ff098b0fc9651e2e21f012.jpg.jpg",
  "flower-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1794167194/2f318c58-a2a2-48bc-80e6-56ccd4b5a553_imgi_176_1751782381-whatsapp-image-2025-07-05-at-9.47.28-pm.jpg.jpg",
  "wild-hill-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1794167286/c5582ba6-d0c3-43b3-afbf-57ead15f9b54_imgi_138_c9eefb3810ff098b0fc9651e2e21f012.jpg.jpg",
}

export default function FeaturedCategories({
  categories = [],
  title,
}: FeaturedCategoriesProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  // Ignored demo handles (apparel, merch, etc.)
  const ignoredHandles = ["shirts", "sweatshirts", "pants", "merch"]

  // Determine section title: prop -> category metadata -> fallback (Only Title, no subtitle)
  const metaSectionTitle = categories.find(
    (c) =>
      c.metadata?.section_title ||
      c.metadata?.categories_title ||
      c.metadata?.category_section_title ||
      c.metadata?.section_heading
  )
  const resolvedTitle =
    (title && title.trim().length > 0 && title.trim()) ||
    (metaSectionTitle?.metadata?.category_section_title &&
      String(metaSectionTitle.metadata.category_section_title).trim()) ||
    (metaSectionTitle?.metadata?.section_title &&
      String(metaSectionTitle.metadata.section_title).trim()) ||
    (metaSectionTitle?.metadata?.categories_title &&
      String(metaSectionTitle.metadata.categories_title).trim()) ||
    "জনপ্রিয় ক্যাটাগরি"

  const displayList: CategoryItem[] = categories
    .filter((cat) => {
      if (!cat || !cat.handle) return false
      if (ignoredHandles.includes(cat.handle.toLowerCase())) return false

      const meta = (cat.metadata || {}) as Record<string, any>

      // Check if explicitly hidden via metadata
      if (
        meta.show_on_home === false ||
        meta.show_on_home === "false" ||
        meta.active === false ||
        meta.active === "false" ||
        meta.hide === true ||
        meta.hide === "true"
      ) {
        return false
      }

      return true
    })
    .map((cat) => {
      const meta = (cat.metadata || {}) as Record<string, any>
      // Name is strictly the category name
      const name = cat.name ? cat.name.trim() : (meta.title || meta.name || "").trim()

      // 1. First priority: metadata image_url / image
      // 2. Second priority: Category's FIRST PRODUCT image (if not set in metadata)
      // 3. Fallback: Category-specific distinct image
      const firstProduct = cat.products && cat.products.length > 0 ? cat.products[0] : null
      const firstProductImg =
        firstProduct?.thumbnail ||
        (firstProduct?.images && firstProduct.images.length > 0 ? firstProduct.images[0].url : null) ||
        (firstProduct?.handle ? KNOWN_HONEY_IMAGES[firstProduct.handle] : null)

      const image =
        meta.image_url ||
        meta.image ||
        meta.thumbnail ||
        firstProductImg ||
        FALLBACK_CATEGORY_IMAGES[cat.handle] ||
        "https://res.cloudinary.com/dqseoiw8p/image/upload/v1794167286/c5582ba6-d0c3-43b3-afbf-57ead15f9b54_imgi_138_c9eefb3810ff098b0fc9651e2e21f012.jpg.jpg"

      const order = Number(meta.order ?? meta.rank ?? cat.rank ?? 99)

      return {
        id: cat.id,
        name,
        handle: cat.handle,
        image,
        order,
      }
    })
    .sort((a, b) => a.order - b.order)

  // Check if categories count is small (e.g. 4-6 categories for a new store)
  const isFewCategories = displayList.length <= 6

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

  if (displayList.length === 0) {
    return null
  }

  return (
    <section className="py-3 sm:py-4.5 bg-[#FCFBF8] dark:bg-zinc-950/40 border-b border-stone-200/60 dark:border-zinc-800 transition-colors">
      <div className="content-container">
        {/* Header Row: ONLY Section Title & Navigation Arrows (Navigation arrows hidden when few categories fit without scrolling) */}
        <div className={`flex items-center justify-between mb-2.5 sm:mb-3.5 ${isFewCategories ? "max-w-4xl mx-auto" : ""}`}>
          <h2 className="text-base sm:text-lg md:text-xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
            {resolvedTitle}
          </h2>

          {/* Desktop Navigation Arrows (Only shown when categories overflow/scroll) */}
          {!isFewCategories && (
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
          )}
        </div>

        {/* Categories Rail/Grid: Centered gracefully when count is small, carousel when count is large */}
        <div className="relative group/carousel">
          {/* Mobile floating arrows (Only when list overflows) */}
          {!isFewCategories && canScrollLeft && (
            <button
              type="button"
              onClick={() => handleScroll("left")}
              aria-label="Scroll left"
              className="sm:hidden absolute left-0 top-[36px] -translate-y-1/2 -translate-x-1 z-10 w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-md active:scale-90"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          )}

          {!isFewCategories && canScrollRight && (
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
            className={`flex items-start gap-3 sm:gap-6 md:gap-8 pb-1 pt-0.5 scroll-smooth -mx-2 px-2 sm:mx-0 sm:px-0 ${
              isFewCategories
                ? "justify-center overflow-x-auto sm:overflow-x-visible"
                : "justify-start overflow-x-auto scrollbar-none no-scrollbar"
            }`}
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
                className={`group flex flex-col items-center text-center transition-all ${
                  isFewCategories
                    ? "w-[82px] sm:w-[104px] md:w-[124px] shrink-0"
                    : "w-[78px] sm:w-[92px] md:w-[104px] shrink-0"
                }`}
              >
                {/* Squircle Card Container (Only Product Image inside) */}
                <div className="w-[72px] h-[72px] sm:w-[84px] sm:h-[84px] md:w-[94px] md:h-[94px] rounded-2xl bg-white dark:bg-zinc-900 border border-stone-200/90 dark:border-zinc-800 shadow-2xs group-hover:shadow-md group-hover:border-amber-400 dark:group-hover:border-amber-500/80 transition-all duration-200 flex items-center justify-center p-2.5 sm:p-3 group-hover:-translate-y-1">
                  <img
                    src={cat.image || undefined}
                    alt={cat.name}
                    className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 object-contain transition-transform duration-300 group-hover:scale-110 drop-shadow-2xs"
                    loading="lazy"
                  />
                </div>

                {/* Category Title OUTSIDE & BELOW the card (Allows clean 2-line wrap instead of premature '...' cutoff) */}
                <span className="mt-2 text-xs sm:text-[13px] font-semibold text-zinc-800 dark:text-zinc-200 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors line-clamp-2 max-w-full px-0.5 leading-snug">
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
