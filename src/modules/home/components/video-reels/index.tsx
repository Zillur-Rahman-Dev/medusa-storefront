"use client"

import React, { useState, useRef, useEffect, useCallback, useMemo } from "react"
import { Sparkles } from "lucide-react"
import { HoneyProductItem } from "@modules/products/components/honey-product-card"
import { useCart } from "@lib/hooks/use-cart"
import { useDragScroll } from "@lib/hooks/use-drag-scroll"
import VideoReelCard from "./video-reel-card"
import {
  parseVideoSource,
  ReelItem,
  resolveActiveReels,
  VideoSourceInfo,
} from "./reel-helpers"

export { parseVideoSource }
export type { ReelItem, VideoSourceInfo }

type VideoReelsProps = {
  reels?: ReelItem[]
  title?: string
  subtitle?: string
  products?: HoneyProductItem[]
  metadata?: Record<string, any>
}

export default function VideoReels({
  reels,
  title = "প্রামাণ্য ভিডিও রিলস: প্রাকৃতিক মধুর ভিডিও যাত্রা",
  subtitle = "আমাদের মৌয়ালদের মধু সংগ্রহের বাস্তব ভিডিও দেখুন এবং খাঁটি হওয়ার প্রমাণ নিন",
  products,
  metadata,
}: VideoReelsProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const {
    containerRef: sliderRef,
    isDragging,
    dragHandlers,
  } = useDragScroll()
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({})
  const wasPlayingBeforeScrollRef = useRef<boolean>(false)
  const { addItem } = useCart()

  const activeReels = useMemo(
    () => resolveActiveReels({ metadata, reels, products }),
    [reels, products, metadata]
  )

  const [playingReelId, setPlayingReelId] = useState<string | null>(null)
  const [isMuted, setIsMuted] = useState(true)
  const [isPaused, setIsPaused] = useState(false)
  const [playCounts, setPlayCounts] = useState<Record<string, number>>({})
  const [selectedDotIndex, setSelectedDotIndex] = useState(0)
  const [addingId, setAddingId] = useState<string | null>(null)

  const handleScroll = useCallback(() => {
    if (!sliderRef.current) return
    const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current
    const maxScroll = scrollWidth - clientWidth
    if (maxScroll > 15) {
      const progress = Math.min(1, Math.max(0, scrollLeft / maxScroll))
      const dotIndex = Math.min(
        activeReels.length - 1,
        Math.round(progress * (activeReels.length - 1))
      )
      setSelectedDotIndex(dotIndex)
    }
  }, [activeReels.length])

  useEffect(() => {
    const el = sliderRef.current
    if (!el) return
    el.addEventListener("scroll", handleScroll, { passive: true })
    window.addEventListener("resize", handleScroll)
    return () => {
      el.removeEventListener("scroll", handleScroll)
      window.removeEventListener("resize", handleScroll)
    }
  }, [handleScroll])

  useEffect(() => {
    if (!sectionRef.current) return

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry) return

        if (entry.isIntersecting && entry.intersectionRatio >= 0.25) {
          if (wasPlayingBeforeScrollRef.current && playingReelId) {
            const vid = videoRefs.current[playingReelId]
            if (vid && vid.paused) {
              vid.play().catch(() => {})
              setIsPaused(false)
            }
            wasPlayingBeforeScrollRef.current = false
          }
        } else if (playingReelId) {
          const vid = videoRefs.current[playingReelId]
          if (vid && !vid.paused) {
            vid.pause()
            setIsPaused(true)
            wasPlayingBeforeScrollRef.current = true
          }
        }
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1] }
    )

    observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [playingReelId])

  const handleSelectDot = (index: number) => {
    setSelectedDotIndex(index)
    const targetChild = sliderRef.current?.children?.[index] as HTMLElement | undefined
    targetChild?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    })
  }

  const handleStartInlinePlay = (reelId: string, idx: number, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault()
      e.stopPropagation()
    }

    setSelectedDotIndex(idx)

    if (playingReelId === reelId) {
      const vid = videoRefs.current[reelId]
      if (vid) {
        if (vid.paused) {
          vid.play().catch(() => {})
          setIsPaused(false)
        } else {
          vid.pause()
          setIsPaused(true)
        }
      }
      return
    }

    if (playingReelId && videoRefs.current[playingReelId]) {
      videoRefs.current[playingReelId]?.pause()
    }

    setPlayCounts((prev) => ({ ...prev, [reelId]: 1 }))
    setPlayingReelId(reelId)
    setIsPaused(false)
  }

  const handleVideoEnded = (reelId: string) => {
    const currentCount = playCounts[reelId] || 1
    const vid = videoRefs.current[reelId]
    if (currentCount < 2) {
      setPlayCounts((prev) => ({ ...prev, [reelId]: 2 }))
      if (vid) {
        vid.currentTime = 0
        vid.play().catch(() => {})
      }
    } else {
      if (vid) {
        vid.pause()
        vid.currentTime = 0
      }
      setPlayingReelId(null)
      setIsPaused(false)
      setPlayCounts((prev) => ({ ...prev, [reelId]: 0 }))
    }
  }

  const handleStopInlinePlay = (reelId: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const vid = videoRefs.current[reelId]
    if (vid) {
      vid.pause()
      vid.currentTime = 0
    }
    setPlayingReelId(null)
    setIsPaused(false)
  }

  const handleToggleMute = (reelId: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const nextMuted = !isMuted
    setIsMuted(nextMuted)
    if (videoRefs.current[reelId]) {
      videoRefs.current[reelId]!.muted = nextMuted
    }
  }

  const handleQuickAdd = (prod: ReelItem["product"], e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault()
      e.stopPropagation()
    }
    if (!prod?.variantId) return

    setAddingId(prod.id)
    addItem({
      variantId: prod.variantId,
      quantity: 1,
      title: prod.title,
      variantTitle: prod.weight || "১ কেজি",
      price: prod.price,
      thumbnail: prod.thumbnail,
      handle: prod.handle,
      openDrawer: false,
    })

    setTimeout(() => {
      setAddingId(null)
    }, 600)
  }

  return (
    <section
      ref={sectionRef}
      className="w-full py-10 sm:py-14 bg-gradient-to-b from-amber-50/50 via-white to-amber-50/20 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 text-zinc-900 dark:text-white overflow-hidden relative border-y border-amber-200/50 dark:border-amber-500/10 transition-colors duration-300"
    >
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-400/10 dark:bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-amber-500/10 dark:bg-amber-600/5 rounded-full blur-3xl pointer-events-none" />

      <div className="content-container relative z-10">
        <div className="mb-6 sm:mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-400 border border-amber-300/80 dark:border-amber-500/30 mb-2.5 backdrop-blur-md shadow-sm transition-colors">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 animate-pulse" />
            <span>প্রামাণ্য ভিডিও রিলস</span>
          </div>
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-zinc-900 dark:text-white tracking-tight flex items-center gap-2 transition-colors">
            <span>{title}</span>
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1 max-w-2xl transition-colors">
            {subtitle}
          </p>
        </div>

        <div
          ref={sliderRef}
          {...dragHandlers}
          className={`flex gap-3 sm:gap-4 overflow-x-auto no-scrollbar pb-3 pt-1 px-1 -mx-1 select-none cursor-grab active:cursor-grabbing ${
            isDragging ? "" : "scroll-smooth snap-x snap-mandatory"
          }`}
        >
          {activeReels.map((reel, idx) => (
            <VideoReelCard
              key={reel.id}
              reel={reel}
              index={idx}
              isPlaying={playingReelId === reel.id}
              isSelected={selectedDotIndex === idx}
              isMuted={isMuted}
              isPaused={isPaused}
              playCount={playCounts[reel.id] || 1}
              isAdding={Boolean(reel.product && addingId === reel.product.id)}
              setVideoRef={(el) => {
                videoRefs.current[reel.id] = el
              }}
              onStartPlay={(e) => handleStartInlinePlay(reel.id, idx, e)}
              onStopPlay={(e) => handleStopInlinePlay(reel.id, e)}
              onToggleMute={(e) => handleToggleMute(reel.id, e)}
              onVideoEnded={() => handleVideoEnded(reel.id)}
              onQuickAdd={handleQuickAdd}
            />
          ))}
        </div>

        <div className="flex items-center justify-center gap-2 mt-5">
          {activeReels.map((_, i) => (
            <button
              key={`dot_${i}`}
              type="button"
              onClick={() => handleSelectDot(i)}
              className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                selectedDotIndex === i
                  ? "w-7 bg-amber-500 shadow-md shadow-amber-500/40 ring-2 ring-amber-300 dark:ring-amber-500/40"
                  : "w-2.5 bg-amber-200 dark:bg-zinc-700 hover:bg-amber-400 hover:scale-110"
              }`}
              aria-label={`রিলস ${i + 1} নির্বাচন করুন`}
              title={`রিলস ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
