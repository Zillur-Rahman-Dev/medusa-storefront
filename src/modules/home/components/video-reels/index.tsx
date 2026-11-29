"use client"

import React, { useState, useRef, useEffect, useCallback } from "react"
import Image from "next/image"
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  ShoppingCart,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  X,
  MapPin,
  Clock,
  Eye,
  CheckCircle2,
} from "lucide-react"
import { formatPrice } from "@lib/util/money"
import { HoneyProductItem } from "@modules/products/components/honey-product-card"

export type ReelItem = {
  id: string
  videoUrl: string
  posterUrl: string
  title: string
  location?: string
  duration?: string
  views?: string
  product?: {
    id: string
    title: string
    handle: string
    variantId: string
    price: number
    weight?: string
    thumbnail?: string
  }
}

type VideoReelsProps = {
  reels?: ReelItem[]
  title?: string
  subtitle?: string
  products?: HoneyProductItem[]
}

const DEFAULT_REELS: ReelItem[] = [
  {
    id: "reel-1",
    videoUrl: "https://res.cloudinary.com/demo/video/upload/c_fill,h_720,w_405,q_auto,vc_h264/sea_turtle.mp4",
    posterUrl: "/images/hero/slider-sundarban.jpg",
    title: "সুন্দরবনের গভীর অরণ্যে মৌচাক কাটার তাজা দৃশ্য",
    location: "সুন্দরবন ম্যানগ্রোভ বন",
    duration: "০:১৫",
    views: "৪.৮k",
    product: {
      id: "prod-1",
      title: "সুন্দরবনের খাঁটি খলিশা মধু",
      handle: "sundarban-kholisha-honey",
      variantId: "variant_01M6T7P1X2GXF203D2N3YKY6KV",
      price: 1350,
      weight: "১ কেজি",
      thumbnail: "/images/hero/slider-sundarban.jpg",
    },
  },
  {
    id: "reel-2",
    videoUrl: "https://res.cloudinary.com/demo/video/upload/c_fill,h_720,w_405,q_auto,vc_h264/rafting.mp4",
    posterUrl: "/images/hero/slider-mustard.jpg",
    title: "সরিষা ফুলের মাঠ থেকে তাজা কাঁচা মধু সংগ্রহ",
    location: "সিরাজগঞ্জ ও নাটোর",
    duration: "০:১২",
    views: "৬.২k",
    product: {
      id: "prod-2",
      title: "খাঁটি সরিষা ফুলের মধু",
      handle: "mustard-flower-honey",
      variantId: "variant_01M6T7PWFFFFT9AVNKYCSWP601",
      price: 750,
      weight: "১ কেজি",
      thumbnail: "/images/hero/slider-mustard.jpg",
    },
  },
  {
    id: "reel-3",
    videoUrl: "https://res.cloudinary.com/demo/video/upload/c_fill,h_720,w_405,q_auto,vc_h264/elephants.mp4",
    posterUrl: "/images/hero/slider-kalijira.jpg",
    title: "কালোজিরা ফুলের চাকে মৌয়ালদের মধুর কর্মযজ্ঞ",
    location: "মাগুরা ও ফরিদপুর",
    duration: "০:১৮",
    views: "৩.৫k",
    product: {
      id: "prod-3",
      title: "প্রিমিয়াম কালোজিরা ফুলের মধু",
      handle: "black-seed-flower-honey",
      variantId: "variant_01M6T7PXABC123DEF456GHI789",
      price: 1250,
      weight: "১ কেজি",
      thumbnail: "/images/hero/slider-kalijira.jpg",
    },
  },
  {
    id: "reel-4",
    videoUrl: "https://res.cloudinary.com/demo/video/upload/c_fill,h_720,w_405,q_auto,vc_h264/mountain_lake.mp4",
    posterUrl: "https://res.cloudinary.com/dqseoiw8p/image/upload/v1794167286/c5582ba6-d0c3-43b3-afbf-57ead15f9b54_imgi_138_c9eefb3810ff098b0fc9651e2e21f012.jpg.jpg",
    title: "পাহাড়ি বুনো মৌচাকের ১০০% খাঁটি চাকের মধু",
    location: "খাগড়াছড়ি ও বান্দরবান পাহাড়",
    duration: "০:১৪",
    views: "৫.১k",
    product: {
      id: "prod-4",
      title: "পাহাড়ি বুনো মৌচাকের মধু",
      handle: "wild-hill-honey",
      variantId: "variant_01M6T7PYXYZ987WVU654TSR321",
      price: 1400,
      weight: "১ কেজি",
      thumbnail: "https://res.cloudinary.com/dqseoiw8p/image/upload/v1794167286/c5582ba6-d0c3-43b3-afbf-57ead15f9b54_imgi_138_c9eefb3810ff098b0fc9651e2e21f012.jpg.jpg",
    },
  },
  {
    id: "reel-5",
    videoUrl: "https://res.cloudinary.com/demo/video/upload/c_fill,h_720,w_405,q_auto,vc_h264/walking_talking.mp4",
    posterUrl: "https://res.cloudinary.com/dqseoiw8p/image/upload/v1794167194/2f318c58-a2a2-48bc-80e6-56ccd4b5a553_imgi_176_1751782381-whatsapp-image-2025-07-05-at-9.47.28-pm.jpg.jpg",
    title: "মৌচাক থেকে কাঁচা মধু ফিল্টারিং ও নিরাপদ বোতলজাতকরণ",
    location: "পিওর হানি প্রসেসিং ল্যাব",
    duration: "০:২০",
    views: "৭.৩k",
    product: {
      id: "prod-5",
      title: "সুন্দরবনের প্রাকৃতিক বনমধু",
      handle: "sundarban-wild-forest-honey",
      variantId: "variant_01M6T7PZAAA555BBB444CCC333",
      price: 1250,
      weight: "১ কেজি",
      thumbnail: "https://res.cloudinary.com/dqseoiw8p/image/upload/v1794167194/2f318c58-a2a2-48bc-80e6-56ccd4b5a553_imgi_176_1751782381-whatsapp-image-2025-07-05-at-9.47.28-pm.jpg.jpg",
    },
  },
]

export default function VideoReels({
  reels,
  title = "প্রামাণ্য ভিডিও রিলস: প্রাকৃতিক মধুর ভিডিও যাত্রা",
  subtitle = "আমাদের মৌয়ালদের মধু সংগ্রহের বাস্তব ভিডিও দেখুন এবং খাঁটি হওয়ার প্রমাণ নিন",
  products,
}: VideoReelsProps) {
  // Merge live products if passed
  const activeReels = React.useMemo(() => {
    if (reels && reels.length > 0) return reels

    if (products && products.length > 0) {
      return DEFAULT_REELS.map((reel, idx) => {
        const matchingProd = products[idx % products.length]
        if (matchingProd) {
          return {
            ...reel,
            posterUrl: matchingProd.thumbnail || reel.posterUrl,
            product: {
              id: matchingProd.id,
              title: matchingProd.title,
              handle: matchingProd.handle,
              variantId: matchingProd.variantId,
              price: matchingProd.price,
              weight: matchingProd.weight || "১ কেজি",
              thumbnail: matchingProd.thumbnail || reel.posterUrl,
            },
          }
        }
        return reel
      })
    }

    return DEFAULT_REELS
  }, [reels, products])

  // Slider scroll control
  const sliderRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)

  // Active Story/Modal Player state (Zero background video loading!)
  const [activeModalReelIndex, setActiveModalReelIndex] = useState<number | null>(null)
  const [isModalPlaying, setIsModalPlaying] = useState(true)
  const [isModalMuted, setIsModalMuted] = useState(false)
  const [modalVideoProgress, setModalVideoProgress] = useState(0)
  const modalVideoRef = useRef<HTMLVideoElement | null>(null)

  // Quick buy loading animation
  const [addingId, setAddingId] = useState<string | null>(null)

  const checkScrollBounds = useCallback(() => {
    if (!sliderRef.current) return
    const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current
    setCanScrollLeft(scrollLeft > 10)
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10)
  }, [])

  useEffect(() => {
    const el = sliderRef.current
    if (!el) return
    checkScrollBounds()
    el.addEventListener("scroll", checkScrollBounds, { passive: true })
    window.addEventListener("resize", checkScrollBounds)
    return () => {
      el.removeEventListener("scroll", checkScrollBounds)
      window.removeEventListener("resize", checkScrollBounds)
    }
  }, [checkScrollBounds])

  const scrollSlider = (direction: "left" | "right") => {
    if (!sliderRef.current) return
    const scrollAmount = sliderRef.current.clientWidth * 0.8
    sliderRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    })
  }

  // Handle Cart Quick Add (0ms Optimistic UI)
  const handleQuickAdd = (prod: any, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault()
      e.stopPropagation()
    }
    if (!prod?.variantId) return

    setAddingId(prod.id)
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("cart:item-added", {
          detail: {
            id: `opt_${Date.now()}`,
            title: prod.title,
            variant: prod.weight || "১ কেজি",
            price: prod.price,
            thumbnail: prod.thumbnail,
            handle: prod.handle,
            variantId: prod.variantId,
            quantity: 1,
            openDrawer: true,
          },
        })
      )
    }

    setTimeout(() => {
      setAddingId(null)
    }, 600)
  }

  // Open Modal Story Player
  const openReelModal = (index: number) => {
    setActiveModalReelIndex(index)
    setIsModalPlaying(true)
    setModalVideoProgress(0)
  }

  const closeReelModal = () => {
    setActiveModalReelIndex(null)
    if (modalVideoRef.current) {
      modalVideoRef.current.pause()
    }
  }

  // Next / Prev in Modal
  const nextReelModal = () => {
    if (activeModalReelIndex === null) return
    setActiveModalReelIndex((prev) => ((prev! + 1) % activeReels.length))
    setModalVideoProgress(0)
  }

  const prevReelModal = () => {
    if (activeModalReelIndex === null) return
    setActiveModalReelIndex((prev) => (prev! - 1 + activeReels.length) % activeReels.length)
    setModalVideoProgress(0)
  }

  // Keyboard shortcut listener for Modal
  useEffect(() => {
    if (activeModalReelIndex === null) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeReelModal()
      if (e.key === "ArrowRight") nextReelModal()
      if (e.key === "ArrowLeft") prevReelModal()
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [activeModalReelIndex])

  // Track video progress in modal
  const handleTimeUpdate = () => {
    if (modalVideoRef.current) {
      const pct = (modalVideoRef.current.currentTime / (modalVideoRef.current.duration || 1)) * 100
      setModalVideoProgress(pct)
    }
  }

  const toggleModalPlayPause = () => {
    if (!modalVideoRef.current) return
    if (modalVideoRef.current.paused) {
      modalVideoRef.current.play()
      setIsModalPlaying(true)
    } else {
      modalVideoRef.current.pause()
      setIsModalPlaying(false)
    }
  }

  const activeReelData = activeModalReelIndex !== null ? activeReels[activeModalReelIndex] : null

  return (
    <section className="w-full py-10 sm:py-14 bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950 text-white overflow-hidden relative border-y border-amber-500/10">
      {/* Subtle Golden Ambient Glow */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-amber-600/5 rounded-full blur-3xl pointer-events-none" />

      <div className="content-container relative z-10">
        {/* Header with Title & Navigation Arrows */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30 mb-2.5 backdrop-blur-md shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
              <span>প্রামাণ্য ভিডিও রিলস</span>
            </div>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-white tracking-tight flex items-center gap-2">
              <span>{title}</span>
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-2xl">
              {subtitle}
            </p>
          </div>

          {/* Slider Controls (Chevron Left / Right) */}
          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
            <span className="hidden md:inline-block text-[11px] text-zinc-400 font-medium mr-1">
              ৫টি প্রামাণ্য রিলস দেখুন
            </span>
            <button
              type="button"
              onClick={() => scrollSlider("left")}
              disabled={!canScrollLeft}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-zinc-800/90 hover:bg-amber-500 hover:text-zinc-950 disabled:opacity-30 disabled:hover:bg-zinc-800/90 disabled:hover:text-white transition-all flex items-center justify-center border border-zinc-700/60 shadow-md cursor-pointer disabled:cursor-not-allowed active:scale-95"
              aria-label="আগের রিলস"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollSlider("right")}
              disabled={!canScrollRight}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-zinc-800/90 hover:bg-amber-500 hover:text-zinc-950 disabled:opacity-30 disabled:hover:bg-zinc-800/90 disabled:hover:text-white transition-all flex items-center justify-center border border-zinc-700/60 shadow-md cursor-pointer disabled:cursor-not-allowed active:scale-95"
              aria-label="পরের রিলস"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 
          Horizontal Snap Slider:
          - Desktop (lg): Shows 5 cards neatly spaced (flex-none basis-[calc(20%-12px)])
          - Tablet (md): Shows 3.5 cards (flex-none basis-[calc(28%)] / basis-[220px])
          - Mobile (sm): Shows 1.8 to 2.2 cards (w-[210px] / basis-[210px])
          - ZERO VIDEO DOWNLOADS on page load -> Ultra-light poster images only!
        */}
        <div
          ref={sliderRef}
          className="flex gap-3 sm:gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-4 pt-1 px-1 -mx-1 no-scrollbar cursor-grab active:cursor-grabbing select-none"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {activeReels.map((reel, idx) => (
            <div
              key={reel.id}
              onClick={() => openReelModal(idx)}
              className="snap-start shrink-0 w-[205px] sm:w-[220px] md:w-[225px] lg:w-[calc(20%-13px)] aspect-[9/15] rounded-2xl overflow-hidden bg-zinc-800/90 border border-zinc-700/50 hover:border-amber-500/60 transition-all duration-300 shadow-lg hover:shadow-amber-500/10 group relative flex flex-col justify-between p-3.5 cursor-pointer"
            >
              {/* Ultra-Fast WebP/Optimized Poster Image (Zero Video Load on Idle!) */}
              <div className="absolute inset-0 w-full h-full">
                <img
                  src={reel.posterUrl}
                  alt={reel.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {/* Cinematic Vignette & Gradient Overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-black/30 group-hover:via-black/20 transition-colors" />
              </div>

              {/* Top Tags: Location & Duration */}
              <div className="relative z-10 flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-black/60 backdrop-blur-md text-amber-300 border border-white/10 max-w-[130px] truncate">
                  <MapPin className="w-2.5 h-2.5 shrink-0 text-amber-400" />
                  <span className="truncate">{reel.location || "মৌচাক সাইট"}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-black/60 backdrop-blur-md text-zinc-300 border border-white/10">
                  <Clock className="w-2.5 h-2.5 text-zinc-400" />
                  {reel.duration || "০:১৫"}
                </span>
              </div>

              {/* Center Play Button Pulse (Draws attention to click) */}
              <div className="relative z-10 self-center my-auto">
                <div className="w-12 h-12 rounded-full bg-amber-500/90 text-zinc-950 flex items-center justify-center shadow-lg shadow-amber-500/30 group-hover:scale-110 group-hover:bg-amber-400 transition-all duration-300 group-hover:shadow-amber-400/50">
                  <Play className="w-5 h-5 fill-zinc-950 ml-0.5" />
                </div>
              </div>

              {/* Bottom: Title & Shoppable Mini-Pill */}
              <div className="relative z-10 space-y-2">
                <h3 className="text-xs sm:text-[13px] font-bold text-white line-clamp-2 leading-snug drop-shadow-md group-hover:text-amber-200 transition-colors">
                  {reel.title}
                </h3>

                {reel.product && (
                  <div
                    onClick={(e) => handleQuickAdd(reel.product, e)}
                    className="p-2 rounded-xl bg-black/70 hover:bg-zinc-900/90 backdrop-blur-md border border-white/15 flex items-center justify-between gap-1.5 transition-all shadow-md group/btn cursor-pointer"
                    title="সরাসরি কার্টে যোগ করুন"
                  >
                    <div className="min-w-0 pr-1">
                      <span className="text-[10px] text-amber-300 font-semibold block truncate">
                        {reel.product.title}
                      </span>
                      <span className="text-xs font-black text-white block">
                        {formatPrice(reel.product.price)}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={addingId === reel.product.id}
                      className="px-2.5 py-1 rounded-lg bg-amber-500 group-hover/btn:bg-amber-400 active:scale-95 text-zinc-950 font-bold text-[11px] flex items-center gap-1 shrink-0 shadow transition-all disabled:opacity-50"
                      aria-label="কার্টে যোগ করুন"
                    >
                      <ShoppingCart className="w-3 h-3" />
                      <span>{addingId === reel.product.id ? "যোগ হচ্ছে..." : "কিনুন"}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Mobile Swipe Guidance Note */}
        <div className="flex md:hidden items-center justify-center gap-1.5 mt-3 text-[11px] text-zinc-400 font-medium">
          <span>👈 ডানে-বামে টেনে ৫টি রিলস দেখুন 👉</span>
        </div>
      </div>

      {/* 
        ========================================================================
        INSTAGRAM / TIKTOK STYLE HIGH-SPEED REEL MODAL PLAYER
        Only mounts video on-demand when user clicks (Zero initial page load cost!)
        ========================================================================
      */}
      {activeReelData && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-xl p-3 sm:p-4 animate-in fade-in duration-200"
          onClick={closeReelModal}
        >
          {/* Modal Container */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[360px] sm:max-w-[380px] aspect-[9/16] max-h-[90vh] rounded-3xl overflow-hidden bg-black border border-zinc-800 shadow-2xl flex flex-col justify-between"
          >
            {/* Top Video Progress Bar */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-white/20 z-30">
              <div
                className="h-full bg-amber-400 transition-all duration-100 ease-linear"
                style={{ width: `${modalVideoProgress}%` }}
              />
            </div>

            {/* Top Bar: Location, Controls & Close Button */}
            <div className="relative z-30 flex items-center justify-between p-4 bg-gradient-to-b from-black/80 to-transparent">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-black/60 text-amber-300 border border-white/10 backdrop-blur-md">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                <span>{activeReelData.location || "মৌচাক অঞ্চল"}</span>
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalMuted(!isModalMuted)}
                  className="p-2 rounded-full bg-black/60 hover:bg-black/90 text-white backdrop-blur-md transition-colors"
                  aria-label="সাউন্ড পরিবর্তন"
                >
                  {isModalMuted ? (
                    <VolumeX className="w-4 h-4 text-red-400" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-emerald-400" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={closeReelModal}
                  className="p-2 rounded-full bg-black/60 hover:bg-black/90 text-white backdrop-blur-md transition-colors"
                  aria-label="বন্ধ করুন"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Native HTML5 Video Player (Streamed on Demand with preload="auto") */}
            <div
              className="absolute inset-0 w-full h-full cursor-pointer"
              onClick={toggleModalPlayPause}
            >
              <video
                ref={modalVideoRef}
                src={activeReelData.videoUrl}
                poster={activeReelData.posterUrl}
                autoPlay
                loop
                playsInline
                muted={isModalMuted}
                onTimeUpdate={handleTimeUpdate}
                preload="auto"
                className="w-full h-full object-cover"
              />

              {/* Pause icon flash if paused */}
              {!isModalPlaying && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-[2px]">
                  <div className="w-16 h-16 rounded-full bg-black/60 flex items-center justify-center text-white">
                    <Play className="w-8 h-8 fill-white ml-1" />
                  </div>
                </div>
              )}
            </div>

            {/* Prev / Next Floating Navigation on Modal Sides */}
            <button
              type="button"
              onClick={prevReelModal}
              className="absolute left-2 top-1/2 -translate-y-1/2 z-30 w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 text-white backdrop-blur-md flex items-center justify-center transition-colors"
              aria-label="পূর্ববর্তী রিলস"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={nextReelModal}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-30 w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 text-white backdrop-blur-md flex items-center justify-center transition-colors"
              aria-label="পরবর্তী রিলস"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Bottom Shoppable Card & Authentic Seal */}
            <div className="relative z-30 p-4 bg-gradient-to-t from-black/95 via-black/80 to-transparent space-y-3">
              <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>১০০% খাঁটি কাঁচা মধুর চাক্ষুষ প্রমাণ</span>
              </div>

              <h4 className="text-sm font-bold text-white drop-shadow-md">
                {activeReelData.title}
              </h4>

              {activeReelData.product && (
                <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-between gap-3 shadow-2xl">
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-amber-300 block truncate">
                      {activeReelData.product.title}
                    </span>
                    <span className="text-sm font-black text-white">
                      {formatPrice(activeReelData.product.price)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleQuickAdd(activeReelData.product, e)}
                    disabled={addingId === activeReelData.product.id}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-zinc-950 font-bold text-xs flex items-center gap-1.5 shrink-0 shadow-lg transition-all"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>{addingId === activeReelData.product.id ? "যোগ হচ্ছে..." : "কার্টে যোগ করুন"}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
