"use client"

import React, { useRef, useState, useEffect } from "react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface FeaturedCategoriesProps {
  categories?: HttpTypes.StoreProductCategory[]
}

type CategoryItem = {
  id: string
  name: string
  handle: string
  image?: string | null
  icon?: string | null
  tag?: string | null
  order: number
}

export default function FeaturedCategories({ categories = [] }: FeaturedCategoriesProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  // 1. Strict Metadata Filter:
  // "all info category metadata theke handle hobe metadata te kono info na thakle froentend a show korbe na"
  const ignoredHandles = ["shirts", "sweatshirts", "pants", "merch"]

  const displayList: CategoryItem[] = categories
    .filter((cat) => {
      if (!cat || !cat.handle) return false
      if (ignoredHandles.includes(cat.handle.toLowerCase())) return false

      const meta = cat.metadata
      // If metadata is null, undefined, or empty object -> DO NOT SHOW
      if (!meta || typeof meta !== "object" || Object.keys(meta).length === 0) {
        return false
      }

      // If explicitly hidden via metadata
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

      // Ensure at least one meaningful metadata key is provided
      const nonNullKeys = Object.keys(meta).filter(
        (k) => meta[k] !== null && meta[k] !== undefined && String(meta[k]).trim() !== ""
      )
      return nonNullKeys.length > 0
    })
    .map((cat) => {
      const meta = (cat.metadata || {}) as Record<string, any>
      const customTitle = meta.title || meta.name || cat.name || ""
      const image = meta.image || meta.image_url || meta.thumbnail || null
      const icon = meta.icon || null
      const tag = meta.tag || meta.subtitle || meta.badge || null
      const order = Number(meta.order ?? meta.rank ?? cat.rank ?? 99)

      return {
        id: cat.id,
        name: String(customTitle).trim(),
        handle: cat.handle,
        image,
        icon,
        tag,
        order,
      }
    })
    .sort((a, b) => a.order - b.order)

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

  // If no category has metadata configured, hide the section completely
  if (displayList.length === 0) {
    return null
  }

  return (
    <section className="py-4 sm:py-5 bg-stone-50/50 dark:bg-zinc-950/40 border-b border-stone-200/60 dark:border-zinc-800 transition-colors">
      <div className="content-container">
        {/* Compact, modern header */}
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <h2 className="text-base sm:text-lg font-black text-zinc-900 dark:text-zinc-100 tracking-tight">
            জনপ্রিয় ক্যাটাগরি
          </h2>

          {/* Desktop Navigation Arrows (Image 2 Style) */}
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleScroll("left")}
              disabled={!canScrollLeft}
              aria-label="Previous categories"
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                canScrollLeft
                  ? "bg-amber-500 hover:bg-amber-600 text-white shadow-xs active:scale-95 cursor-pointer"
                  : "bg-zinc-200 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-600 cursor-not-allowed opacity-50"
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
                  : "bg-zinc-200 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-600 cursor-not-allowed opacity-50"
              }`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Categories Carousel Slider (Image 2 Compact Squircle Design) */}
        <div className="relative group/carousel">
          {/* Mobile floating left arrow */}
          {canScrollLeft && (
            <button
              type="button"
              onClick={() => handleScroll("left")}
              aria-label="Scroll left"
              className="sm:hidden absolute left-0 top-[38px] -translate-y-1/2 -translate-x-1 z-10 w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-md active:scale-90"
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
              className="sm:hidden absolute right-0 top-[38px] -translate-y-1/2 translate-x-1 z-10 w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-md active:scale-90"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}

          <div
            ref={scrollRef}
            className="flex items-start gap-3 sm:gap-4 overflow-x-auto scrollbar-none no-scrollbar pb-1 pt-1 scroll-smooth -mx-2 px-2 sm:mx-0 sm:px-0"
            style={{
              WebkitOverflowScrolling: "touch",
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            {displayList.map((cat) => {
              const isImage = Boolean(
                cat.image || (cat.icon && (cat.icon.startsWith("http") || cat.icon.startsWith("/")))
              )
              const imgSrc = cat.image || (isImage ? cat.icon : null)

              return (
                <LocalizedClientLink
                  key={cat.id}
                  href={`/categories/${cat.handle}`}
                  className="group flex flex-col items-center shrink-0 w-[84px] sm:w-[100px] md:w-[112px] text-center transition-transform"
                >
                  {/* Squircle Card Container (Image 2 style) */}
                  <div className="w-[76px] h-[76px] sm:w-[90px] sm:h-[90px] md:w-[100px] md:h-[100px] rounded-2xl sm:rounded-3xl bg-white dark:bg-zinc-900 border border-stone-200/90 dark:border-zinc-800 shadow-2xs group-hover:shadow-md group-hover:border-amber-400 dark:group-hover:border-amber-500 transition-all duration-200 flex items-center justify-center p-2.5 sm:p-3 group-hover:scale-105">
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt={cat.name}
                        className="w-12 h-12 sm:w-16 sm:h-16 md:w-18 md:h-18 object-contain drop-shadow-2xs transition-transform duration-300 group-hover:scale-110"
                        loading="lazy"
                      />
                    ) : cat.icon ? (
                      <span className="text-2xl sm:text-3xl md:text-4xl select-none transition-transform duration-300 group-hover:scale-110">
                        {cat.icon}
                      </span>
                    ) : (
                      <span className="text-2xl sm:text-3xl md:text-4xl select-none transition-transform duration-300 group-hover:scale-110">
                        🍯
                      </span>
                    )}
                  </div>

                  {/* Category Title below card */}
                  <span className="text-xs sm:text-[13px] font-semibold text-zinc-800 dark:text-zinc-200 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors mt-2 line-clamp-1 max-w-full">
                    {cat.name}
                  </span>

                  {/* Optional Metadata Subtitle / Tag (Only shown if provided in metadata) */}
                  {cat.tag && (
                    <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-medium line-clamp-1 -mt-0.5 max-w-full">
                      {cat.tag}
                    </span>
                  )}
                </LocalizedClientLink>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
