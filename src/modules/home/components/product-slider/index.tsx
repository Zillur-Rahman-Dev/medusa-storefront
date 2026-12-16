"use client"

import { useState, useEffect } from "react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { ArrowRight } from "lucide-react"
import HoneyProductCard, {
  HoneyProductItem,
} from "@modules/products/components/honey-product-card"
import { useDragScroll } from "@lib/hooks/use-drag-scroll"

export type ProductSliderProps = {
  title: string
  subtitle?: string
  description?: string
  products: HoneyProductItem[]
  viewAllHref?: string
  autoSlide?: boolean
  autoSlideIntervalMs?: number
  sectionClassName?: string
}

/**
 * Reusable responsive product carousel matching the "প্রকৃতির সেরা উপহার" layout.
 * Auto-slide defaults to false and is enabled only when metadata/prop sets autoSlide=true.
 */
export default function ProductSlider({
  title,
  subtitle,
  description,
  products,
  viewAllHref = "/store",
  autoSlide = false,
  autoSlideIntervalMs = 3500,
  sectionClassName = "py-10 sm:py-14 bg-white dark:bg-zinc-950 transition-colors",
}: ProductSliderProps) {
  const {
    containerRef: sliderRef,
    isDragging,
    isInteracting,
    dragHandlers,
  } = useDragScroll({ autoResumeDelayMs: 2000 })
  const [itemsPerView, setItemsPerView] = useState(5)
  const [activeDot, setActiveDot] = useState(0)

  useEffect(() => {
    const update = () => {
      if (typeof window === "undefined") return
      if (window.innerWidth >= 1024) setItemsPerView(5)
      else if (window.innerWidth >= 768) setItemsPerView(3)
      else setItemsPerView(2)
    }
    update()
    window.addEventListener("resize", update)
    return () => window.removeEventListener("resize", update)
  }, [])

  if (!products || products.length === 0) {
    return null
  }

  const maxIndex = Math.max(0, products.length - itemsPerView)
  const totalDots = maxIndex > 0 ? Math.min(maxIndex + 1, 6) : 0

  const handleScroll = () => {
    if (!sliderRef.current || totalDots <= 1) return
    const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current
    const maxScroll = scrollWidth - clientWidth
    if (maxScroll <= 0) return

    const progress = Math.max(0, Math.min(1, scrollLeft / maxScroll))
    const currentDot = Math.min(
      Math.round(progress * (totalDots - 1)),
      totalDots - 1
    )
    setActiveDot(currentDot)
  }

  const scrollToDot = (dotIdx: number) => {
    if (!sliderRef.current || totalDots <= 1) return
    const { scrollWidth, clientWidth } = sliderRef.current
    const maxScroll = scrollWidth - clientWidth
    const targetScroll = (dotIdx / (totalDots - 1)) * maxScroll
    sliderRef.current.scrollTo({ left: targetScroll, behavior: "smooth" })
  }

  // Optional auto-slide controlled strictly via autoSlide prop (from Medusa metadata)
  useEffect(() => {
    if (!autoSlide || isInteracting || maxIndex <= 0) return

    const intervalMs =
      Number.isFinite(autoSlideIntervalMs) && autoSlideIntervalMs >= 1500
        ? autoSlideIntervalMs
        : 3500

    const timer = setInterval(() => {
      if (!sliderRef.current) return
      const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current
      const maxScroll = scrollWidth - clientWidth
      if (maxScroll <= 10) return

      const cardWidth = clientWidth / itemsPerView
      let nextLeft = scrollLeft + cardWidth
      if (nextLeft >= maxScroll - 5) {
        nextLeft = 0
      }
      sliderRef.current.scrollTo({ left: nextLeft, behavior: "smooth" })
    }, intervalMs)

    return () => clearInterval(timer)
  }, [autoSlide, autoSlideIntervalMs, isInteracting, maxIndex, itemsPerView, sliderRef])

  return (
    <section className={sectionClassName}>
      <div className="content-container">
        <div className="flex items-end justify-between mb-6 pb-3 border-b border-zinc-200 dark:border-zinc-800">
          <div>
            {subtitle && (
              <div className="text-[11px] uppercase tracking-widest text-amber-600 dark:text-amber-400 font-bold mb-1 sm:mb-2.5">
                {subtitle}
              </div>
            )}
            <h2 className="text-xl sm:text-3xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">
              {title}
            </h2>
            {description && (
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 sm:mt-2 hidden sm:block">
                {description}
              </p>
            )}
          </div>

          <LocalizedClientLink
            href={viewAllHref}
            className="inline-flex shrink-0 items-center gap-1.5 text-xs sm:text-sm font-bold text-amber-500 hover:text-amber-600 dark:text-amber-400 dark:hover:text-amber-300 uppercase tracking-wider transition-colors"
          >
            <span>সব দেখুন</span>
            <ArrowRight className="w-4 h-4" />
          </LocalizedClientLink>
        </div>

        <div className="relative">
          <div
            ref={sliderRef}
            onScroll={handleScroll}
            {...dragHandlers}
            className={`flex items-stretch overflow-x-auto scrollbar-none no-scrollbar py-2 -mx-1.5 sm:-mx-2 px-1.5 sm:px-2 select-none cursor-grab active:cursor-grabbing ${
              isDragging
                ? "[&_a]:pointer-events-none"
                : "snap-x snap-mandatory scroll-smooth"
            }`}
            style={{
              WebkitOverflowScrolling: "touch",
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            {products.map((prod) => (
              <div
                key={prod.id}
                className="w-1/2 sm:w-1/2 md:w-1/3 lg:w-1/5 shrink-0 px-1.5 sm:px-2 snap-start flex flex-col"
              >
                <HoneyProductCard product={prod} />
              </div>
            ))}
          </div>

          {totalDots > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              {[...Array(totalDots)].map((_, dotIdx) => {
                const isActive = dotIdx === activeDot
                return (
                  <button
                    key={dotIdx}
                    type="button"
                    onClick={() => scrollToDot(dotIdx)}
                    aria-label={`স্লাইড ${dotIdx + 1}`}
                    className={`transition-all duration-300 cursor-pointer ${
                      isActive
                        ? "w-8 h-2.5 rounded-full bg-amber-500 shadow-sm"
                        : "w-2.5 h-2.5 rounded-full border-2 border-amber-500 bg-transparent hover:bg-amber-400/20"
                    }`}
                  />
                )
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
