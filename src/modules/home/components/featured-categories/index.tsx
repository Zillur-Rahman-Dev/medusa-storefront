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
  "mustard-flower-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1795879514/5f261e6a-31ad-4ff4-a343-8a2eb2db1cf7_imgi_197_mustard_flower_honey_500gm_with_bowl_cd40e613-2dfd-486c-be53-a351131d0d0e.webp.webp",
  "sundarban-kholisha-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1795881532/873ab9f0-00b1-4ed3-ae37-38574e22f6fc_imgi_25_3e07f559-54e0-48fc-853c-c0cb6a5a87f1.webp.webp",
  "black-seed-flower-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1795879779/2bc05d3b-06b5-44f7-bcf3-cefbf3b0493d_imgi_186_4452-acure-blackseed-honey-500-gram.webp.webp",
  "lychee-flower-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1795880029/e30e418d-54d3-483d-9213-88c3354896d2_imgi_149_golden-honey-glows-inside-decorative-glass-jar-shaped-like-beehive-with-shiny-gold-lid-isolated-black-backgr.jpg.jpg",
  "wild-hill-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1795880439/be0216e4-b227-4f0f-a8ec-959582399c3e_imgi_166_minimal-honey-jar-isolated-white-background-simple-glass-jar-filled-honey-isolated-white-clean-food-c.jpg.jpg",
  "plum-babool-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1795881978/6948544d-237e-4c91-85ba-7f1961b9e03e_imgi_35_ece6a497-831b-42d6-b8d2-788752aeb4a4.webp.webp",
  "sunflower-flaxseed-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1795880963/91f33563-9a9d-4c95-8fe4-fbb54e8cbd78_imgi_142_glass-jar-filled-with-go.jpg.jpg",
  "sundarban-wild-forest-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1795881783/6fe9e769-8e42-4dd7-9458-8cb3143ef424_imgi_30_b6e44c1f-58e4-42b9-aae6-b7b0db02efdc.webp.webp",
}

const FALLBACK_CATEGORY_IMAGES: Record<string, string> = {
  "natural-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1795879514/5f261e6a-31ad-4ff4-a343-8a2eb2db1cf7_imgi_197_mustard_flower_honey_500gm_with_bowl_cd40e613-2dfd-486c-be53-a351131d0d0e.webp.webp",
  "sundarban-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1795881532/873ab9f0-00b1-4ed3-ae37-38574e22f6fc_imgi_25_3e07f559-54e0-48fc-853c-c0cb6a5a87f1.webp.webp",
  "flower-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1795879779/2bc05d3b-06b5-44f7-bcf3-cefbf3b0493d_imgi_186_4452-acure-blackseed-honey-500-gram.webp.webp",
  "wild-hill-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1795880439/be0216e4-b227-4f0f-a8ec-959582399c3e_imgi_166_minimal-honey-jar-isolated-white-background-simple-glass-jar-filled-honey-isolated-white-clean-food-c.jpg.jpg",
}

// Detect duplicate placeholder jar that was copied across all categories previously
const isGenericDuplicatePlaceholder = (url?: string | null) => {
  if (!url) return true
  return String(url).includes("6dede465-ef92-4650-b225-4bbf1b0d946f")
}

export default function FeaturedCategories({
  categories = [],
  title,
}: FeaturedCategoriesProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([])

  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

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

      // 1. First priority: custom metadata image_url (if specifically provided and not duplicate placeholder)
      const customMetaImage =
        (meta.image_url && !isGenericDuplicatePlaceholder(meta.image_url) && String(meta.image_url).trim()) ||
        (meta.image && !isGenericDuplicatePlaceholder(meta.image) && String(meta.image).trim()) ||
        (meta.thumbnail && !isGenericDuplicatePlaceholder(meta.thumbnail) && String(meta.thumbnail).trim()) ||
        null

      // 2. Second priority: Category's FIRST PRODUCT image
      let firstProductImg: string | null = null
      if (cat.products && cat.products.length > 0) {
        for (const prod of cat.products) {
          const prodImg =
            prod.thumbnail ||
            (prod.images && prod.images.length > 0 ? prod.images[0].url : null) ||
            (prod.handle ? KNOWN_HONEY_IMAGES[prod.handle] : null)
          if (prodImg && !isGenericDuplicatePlaceholder(prodImg)) {
            firstProductImg = prodImg
            break
          }
        }
      }

      // 3. Fallback: Category-specific distinct image
      const fallbackImg = FALLBACK_CATEGORY_IMAGES[cat.handle] || KNOWN_HONEY_IMAGES[cat.handle]

      const image =
        customMetaImage ||
        firstProductImg ||
        fallbackImg ||
        "https://res.cloudinary.com/dqseoiw8p/image/upload/v1795881532/873ab9f0-00b1-4ed3-ae37-38574e22f6fc_imgi_25_3e07f559-54e0-48fc-853c-c0cb6a5a87f1.webp.webp"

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

  // Select category and scroll into view
  const selectCategory = (index: number) => {
    setSelectedIndex(index)
    const itemEl = itemRefs.current[index]
    if (itemEl && scrollRef.current) {
      const container = scrollRef.current
      const itemLeft = itemEl.offsetLeft
      const itemWidth = itemEl.offsetWidth
      const containerWidth = container.offsetWidth
      const targetScroll = itemLeft - containerWidth / 2 + itemWidth / 2
      container.scrollTo({ left: targetScroll, behavior: "smooth" })
    }
  }

  // Active dot index: hovered category takes priority, then selected category, default to 0
  const activeDotIndex = hoveredIndex !== null ? hoveredIndex : (selectedIndex ?? 0)

  // Update scroll buttons visibility (for large overflow catalogs)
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
    <section className="py-3 sm:py-4 bg-[#FCFBF8] dark:bg-zinc-950/40 border-b border-stone-200/60 dark:border-zinc-800 transition-colors">
      <div className="content-container">
        {/* Header Row: Title on mobile left, desktop center */}
        <div className="w-full text-left sm:text-center mb-2.5 sm:mb-3.5">
          <h2 className="text-base sm:text-lg md:text-xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
            {resolvedTitle}
          </h2>
        </div>

        {/* Categories Rail/Grid: Centered gracefully when count is small, carousel when count is large */}
        <div className="relative group/carousel">
          {/* Mobile floating scroll arrows (Only when list overflows) */}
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
            {displayList.map((cat, idx) => {
              const isHovered = hoveredIndex === idx
              const isSelected = selectedIndex === idx
              const isActive = isHovered || isSelected

              return (
                <LocalizedClientLink
                  key={cat.id}
                  ref={(el: HTMLAnchorElement | null) => {
                    itemRefs.current[idx] = el
                  }}
                  href={`/categories/${cat.handle}`}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onClick={() => setSelectedIndex(idx)}
                  className={`group flex flex-col items-center text-center transition-all ${
                    isFewCategories
                      ? "w-[82px] sm:w-[104px] md:w-[124px] shrink-0"
                      : "w-[78px] sm:w-[92px] md:w-[104px] shrink-0"
                  }`}
                >
                  {/* Squircle Card Container: Hover/Select hides the card box completely (no bg, no border, no shadow), only upscaled image remains */}
                  <div
                    className={`w-[74px] h-[74px] sm:w-[86px] sm:h-[86px] md:w-[96px] md:h-[96px] rounded-2xl flex items-center justify-center p-2.5 sm:p-3 transition-all duration-300 ${
                      isActive
                        ? "bg-transparent border-transparent shadow-none -translate-y-1.5"
                        : "bg-white dark:bg-zinc-900 border border-stone-200/90 dark:border-zinc-800 shadow-2xs group-hover:bg-transparent dark:group-hover:bg-transparent group-hover:border-transparent dark:group-hover:border-transparent group-hover:shadow-none group-hover:-translate-y-1.5"
                    }`}
                  >
                    <img
                      src={cat.image || undefined}
                      alt={cat.name}
                      className={`w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 object-contain transition-transform duration-300 ease-out drop-shadow-sm ${
                        isActive
                          ? "scale-[1.35] sm:scale-[1.4]"
                          : "scale-100 group-hover:scale-[1.35] sm:group-hover:scale-[1.4]"
                      }`}
                      loading="lazy"
                    />
                  </div>

                  {/* Category Title OUTSIDE & BELOW the card */}
                  <span
                    className={`mt-2 text-xs sm:text-[13px] line-clamp-2 max-w-full px-0.5 leading-snug transition-colors ${
                      isActive
                        ? "font-bold text-amber-600 dark:text-amber-400"
                        : "font-semibold text-zinc-800 dark:text-zinc-200 group-hover:text-amber-600 dark:group-hover:text-amber-400"
                    }`}
                  >
                    {cat.name}
                  </span>
                </LocalizedClientLink>
              )
            })}
          </div>

          {/* Fixed Bottom Dots Indicator: Clicking any dot selects that category */}
          <div className="flex items-center justify-center gap-1.5 mt-3 sm:mt-3.5">
            {displayList.map((c, idx) => {
              const isCurrentActive = activeDotIndex === idx
              return (
                <button
                  key={`dot-${c.id || idx}`}
                  type="button"
                  onClick={() => selectCategory(idx)}
                  aria-label={`Select ${c.name}`}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer p-0 border-0 focus:outline-hidden ${
                    isCurrentActive
                      ? "w-4 bg-amber-500 shadow-2xs"
                      : "w-1.5 bg-stone-300 dark:bg-zinc-700 hover:bg-amber-400/80"
                  }`}
                />
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
