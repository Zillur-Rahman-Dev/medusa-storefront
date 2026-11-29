"use client"

import React, { useState, useRef, useEffect, useCallback } from "react"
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
  Radio,
  RotateCcw,
} from "lucide-react"
import { formatPrice } from "@lib/util/money"
import { HoneyProductItem } from "@modules/products/components/honey-product-card"

export type VideoSourceInfo = {
  type: "direct" | "youtube" | "facebook" | "iframe"
  rawUrl: string
  embedUrl: string
  youtubeId?: string
  autoPoster?: string
}

/**
 * Guaranteed fallback posters so no card ever renders as an empty pitch-black box
 */
const SAFE_POSTERS = [
  "/images/hero/slider-sundarban.jpg",
  "/images/hero/slider-mustard.jpg",
  "/images/hero/slider-kalijira.jpg",
  "https://res.cloudinary.com/dqseoiw8p/image/upload/v1794167286/c5582ba6-d0c3-43b3-afbf-57ead15f9b54_imgi_138_c9eefb3810ff098b0fc9651e2e21f012.jpg.jpg",
  "https://res.cloudinary.com/dqseoiw8p/image/upload/v1794167194/2f318c58-a2a2-48bc-80e6-56ccd4b5a553_imgi_176_1751782381-whatsapp-image-2025-07-05-at-9.47.28-pm.jpg.jpg",
]

/**
 * Intelligent parser for video sources:
 * Supports Cloudinary player embed URLs, direct MP4 streams, YouTube Shorts, Facebook Reels & Vimeo
 */
export function parseVideoSource(rawUrl?: string): VideoSourceInfo {
  if (!rawUrl || typeof rawUrl !== "string") {
    return { type: "direct", rawUrl: "", embedUrl: "" }
  }

  const url = rawUrl.trim()

  // 1. YouTube Shorts or Standard YouTube
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:shorts\/|watch\?v=)|youtu\.be\/)([a-zA-Z0-9_-]{8,15})/
  )
  if (ytMatch && ytMatch[1]) {
    const id = ytMatch[1]
    return {
      type: "youtube",
      rawUrl: url,
      youtubeId: id,
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=1&modestbranding=1&rel=0&playsinline=1`,
      autoPoster: `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
    }
  }

  // 2. Facebook Reel or Facebook Video
  if (url.includes("facebook.com") || url.includes("fb.watch")) {
    return {
      type: "facebook",
      rawUrl: url,
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
        url
      )}&autoplay=true&mute=true&show_text=false`,
    }
  }

  // 3. Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/([0-9]+)/)
  if (vimeoMatch && vimeoMatch[1]) {
    const id = vimeoMatch[1]
    return {
      type: "iframe",
      rawUrl: url,
      embedUrl: `https://player.vimeo.com/video/${id}?autoplay=1&muted=1&autopause=0`,
    }
  }

  // 4. Cloudinary: Convert embed player URL to direct MP4 stream & auto poster
  if (url.includes("player.cloudinary.com") || url.includes("cloudinary.com/embed")) {
    try {
      const parsedUrl = new URL(url)
      const cloudName = parsedUrl.searchParams.get("cloud_name")
      const publicId = parsedUrl.searchParams.get("public_id")
      if (cloudName && publicId) {
        const directMp4 = `https://res.cloudinary.com/${cloudName}/video/upload/${publicId}.mp4`
        const autoPoster = `https://res.cloudinary.com/${cloudName}/video/upload/${publicId}.jpg`
        return {
          type: "direct",
          rawUrl: directMp4,
          embedUrl: directMp4,
          autoPoster,
        }
      }
    } catch {
      const cloudMatch = url.match(/cloud_name=([a-zA-Z0-9_-]+)/)
      const publicMatch = url.match(/public_id=([a-zA-Z0-9_-]+)/)
      if (cloudMatch && publicMatch) {
        const directMp4 = `https://res.cloudinary.com/${cloudMatch[1]}/video/upload/${publicMatch[1]}.mp4`
        const autoPoster = `https://res.cloudinary.com/${cloudMatch[1]}/video/upload/${publicMatch[1]}.jpg`
        return {
          type: "direct",
          rawUrl: directMp4,
          embedUrl: directMp4,
          autoPoster,
        }
      }
    }
  }

  // If user provided a direct res.cloudinary.com link (non-demo), auto-derive JPG poster
  if (
    url.includes("res.cloudinary.com") &&
    url.includes("/video/upload/") &&
    !url.includes("demo/video")
  ) {
    const autoPoster = url.replace(/\.(mp4|webm|mov|mkv)(\?.*)?$/i, ".jpg")
    return {
      type: "direct",
      rawUrl: url,
      embedUrl: url,
      autoPoster,
    }
  }

  // 5. Direct Video Stream
  return {
    type: "direct",
    rawUrl: url,
    embedUrl: url,
  }
}

export type ReelItem = {
  id: string
  videoUrl: string
  cloudinaryVideoUrl?: string
  posterUrl: string
  title: string
  location?: string
  duration?: string
  videoSource?: VideoSourceInfo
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
  metadata?: Record<string, any>
}

// 5 Authentic Demo Reels with matching honey harvest locations
const DEFAULT_REELS: ReelItem[] = [
  {
    id: "reel-1",
    videoUrl:
      "https://res.cloudinary.com/demo/video/upload/c_fill,h_720,w_405,q_auto,vc_h264/sea_turtle.mp4",
    posterUrl: "/images/hero/slider-sundarban.jpg",
    title: "সুন্দরবনের গভীর অরণ্যে মৌচাক কাটার তাজা দৃশ্য",
    location: "সুন্দরবন ম্যানগ্রোভ বন",
    duration: "০:১৫",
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
    videoUrl:
      "https://res.cloudinary.com/demo/video/upload/c_fill,h_720,w_405,q_auto,vc_h264/rafting.mp4",
    posterUrl: "/images/hero/slider-mustard.jpg",
    title: "সরিষা ফুলের মাঠ থেকে তাজা কাঁচা মধু সংগ্রহ",
    location: "সিরাজগঞ্জ ও নাটোর",
    duration: "০:১২",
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
    videoUrl:
      "https://res.cloudinary.com/demo/video/upload/c_fill,h_720,w_405,q_auto,vc_h264/elephants.mp4",
    posterUrl: "/images/hero/slider-kalijira.jpg",
    title: "কালোজিরা ফুলের চাকে মৌয়ালদের মধুর কর্মযজ্ঞ",
    location: "মাগুরা ও ফরিদপুর",
    duration: "০:১৮",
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
    videoUrl:
      "https://res.cloudinary.com/demo/video/upload/c_fill,h_720,w_405,q_auto,vc_h264/mountain_lake.mp4",
    posterUrl:
      "https://res.cloudinary.com/dqseoiw8p/image/upload/v1794167286/c5582ba6-d0c3-43b3-afbf-57ead15f9b54_imgi_138_c9eefb3810ff098b0fc9651e2e21f012.jpg.jpg",
    title: "পাহাড়ি বুনো মৌচাকের ১০০% খাঁটি চাকের মধু",
    location: "খাগড়াছড়ি ও বান্দরবান পাহাড়",
    duration: "০:১৪",
    product: {
      id: "prod-4",
      title: "পাহাড়ি বুনো মৌচাকের মধু",
      handle: "wild-hill-honey",
      variantId: "variant_01M6T7PYXYZ987WVU654TSR321",
      price: 1400,
      weight: "১ কেজি",
      thumbnail:
        "https://res.cloudinary.com/dqseoiw8p/image/upload/v1794167286/c5582ba6-d0c3-43b3-afbf-57ead15f9b54_imgi_138_c9eefb3810ff098b0fc9651e2e21f012.jpg.jpg",
    },
  },
  {
    id: "reel-5",
    videoUrl:
      "https://res.cloudinary.com/demo/video/upload/c_fill,h_720,w_405,q_auto,vc_h264/walking_talking.mp4",
    posterUrl:
      "https://res.cloudinary.com/dqseoiw8p/image/upload/v1794167194/2f318c58-a2a2-48bc-80e6-56ccd4b5a553_imgi_176_1751782381-whatsapp-image-2025-07-05-at-9.47.28-pm.jpg.jpg",
    title: "মৌচাক থেকে কাঁচা মধু ফিল্টারিং ও নিরাপদ বোতলজাতকরণ",
    location: "পিওর হানি প্রসেসিং ল্যাব",
    duration: "০:২০",
    product: {
      id: "prod-5",
      title: "সুন্দরবনের প্রাকৃতিক বনমধু",
      handle: "sundarban-wild-forest-honey",
      variantId: "variant_01M6T7PZAAA555BBB444CCC333",
      price: 1250,
      weight: "১ কেজি",
      thumbnail:
        "https://res.cloudinary.com/dqseoiw8p/image/upload/v1794167194/2f318c58-a2a2-48bc-80e6-56ccd4b5a553_imgi_176_1751782381-whatsapp-image-2025-07-05-at-9.47.28-pm.jpg.jpg",
    },
  },
]

export default function VideoReels({
  reels,
  title = "প্রামাণ্য ভিডিও রিলস: প্রাকৃতিক মধুর ভিডিও যাত্রা",
  subtitle = "আমাদের মৌয়ালদের মধু সংগ্রহের বাস্তব ভিডিও দেখুন এবং খাঁটি হওয়ার প্রমাণ নিন",
  products,
  metadata,
}: VideoReelsProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const sliderRef = useRef<HTMLDivElement>(null)
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({})
  const wasPlayingBeforeScrollRef = useRef<boolean>(false)

  // 1. Dynamic Backend Control
  const activeReels = React.useMemo(() => {
    // A. Explicit reels list passed via Collection Metadata JSON
    if (metadata?.reels && Array.isArray(metadata.reels) && metadata.reels.length > 0) {
      return metadata.reels.map((r, i) => {
        const sourceUrl = r.cloudinary_video_url || r.video_url || r.videoUrl
        const parsed = parseVideoSource(sourceUrl)
        const safeFallback = SAFE_POSTERS[i % SAFE_POSTERS.length]
        return {
          ...r,
          id: r.id || `custom_reel_${i}`,
          videoSource: parsed,
          posterUrl: r.posterUrl || parsed.autoPoster || safeFallback,
        }
      })
    }

    // B. Explicit reels passed as component props
    if (reels && reels.length > 0) {
      return reels.map((r, i) => {
        const sourceUrl = r.cloudinaryVideoUrl || r.videoUrl
        const parsed = parseVideoSource(sourceUrl)
        const safeFallback = SAFE_POSTERS[i % SAFE_POSTERS.length]
        return {
          ...r,
          videoSource: parsed,
          posterUrl: r.posterUrl || parsed.autoPoster || safeFallback,
        }
      })
    }

    // C. Live Medusa Admin Collection Products
    if (products && products.length > 0) {
      const liveItems = products.map((prod, idx) => {
        const fallback = DEFAULT_REELS[idx % DEFAULT_REELS.length]
        const safeFallback = SAFE_POSTERS[idx % SAFE_POSTERS.length]

        // Check both `cloudinary_video_url` and `video_url` (YouTube, FB, etc.)
        const rawVideoUrl =
          prod.metadata?.cloudinary_video_url ||
          prod.metadata?.cloudinary_url ||
          prod.metadata?.video_url ||
          prod.metadata?.video ||
          prod.metadata?.youtube_url ||
          prod.metadata?.facebook_url ||
          fallback.videoUrl

        const parsedSource = parseVideoSource(rawVideoUrl)

        const location =
          prod.metadata?.location ||
          prod.metadata?.harvest_location ||
          fallback.location
        const reelTitle =
          prod.metadata?.reel_title ||
          prod.metadata?.caption ||
          prod.title
        const duration = prod.metadata?.duration || fallback.duration

        // Guard against broken/404 demo posters
        const posterUrl =
          prod.metadata?.poster_url ||
          (parsedSource.autoPoster &&
          !parsedSource.autoPoster.includes("mountain_lake") &&
          !parsedSource.autoPoster.includes("walking_talking")
            ? parsedSource.autoPoster
            : null) ||
          prod.thumbnail ||
          fallback.posterUrl ||
          safeFallback

        return {
          id: `reel_${prod.id}_${idx}`,
          videoUrl: parsedSource.rawUrl,
          cloudinaryVideoUrl: prod.metadata?.cloudinary_video_url,
          videoSource: parsedSource,
          posterUrl,
          title: reelTitle,
          location,
          duration,
          product: {
            id: prod.id,
            title: prod.title,
            handle: prod.handle,
            variantId: prod.variantId,
            price: prod.price,
            weight: prod.weight || "১ কেজি",
            thumbnail: posterUrl,
          },
        }
      })

      // Pad with default reels if fewer than 5 so the 5-card slider remains balanced
      if (liveItems.length < 5) {
        const needed = 5 - liveItems.length
        const padding = DEFAULT_REELS.slice(0, needed).map((r, i) => ({
          ...r,
          id: `pad_reel_${r.id}_${i}`,
          videoSource: parseVideoSource(r.videoUrl),
        }))
        return [...liveItems, ...padding]
      }

      return liveItems
    }

    // D. Default Fallback
    return DEFAULT_REELS.map((r, i) => ({
      ...r,
      posterUrl: r.posterUrl || SAFE_POSTERS[i % SAFE_POSTERS.length],
      videoSource: parseVideoSource(r.videoUrl),
    }))
  }, [reels, products, metadata])

  // 2. Playback State & 2-Play Limit Handling
  const [playingReelId, setPlayingReelId] = useState<string | null>(null)
  const [isMuted, setIsMuted] = useState(true)
  const [isPaused, setIsPaused] = useState(false)
  const [playCounts, setPlayCounts] = useState<Record<string, number>>({})
  const [isEnded, setIsEnded] = useState<Record<string, boolean>>({})

  // 3. Slider Scroll Bounds & Active Pagination Dot
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)
  const [activeDotIndex, setActiveDotIndex] = useState(0)

  // 4. Quick buy loading animation
  const [addingId, setAddingId] = useState<string | null>(null)

  // Update scroll bounds and synchronize the pagination dots
  const handleScroll = useCallback(() => {
    if (!sliderRef.current) return
    const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current
    setCanScrollLeft(scrollLeft > 10)
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10)

    // Calculate active dot index
    const totalItems = activeReels.length
    if (totalItems <= 1) {
      setActiveDotIndex(0)
      return
    }
    const maxScroll = scrollWidth - clientWidth
    if (maxScroll <= 0) {
      setActiveDotIndex(0)
      return
    }
    const progress = Math.min(1, Math.max(0, scrollLeft / maxScroll))
    const dotIndex = Math.min(totalItems - 1, Math.round(progress * (totalItems - 1)))
    setActiveDotIndex(dotIndex)
  }, [activeReels.length])

  useEffect(() => {
    const el = sliderRef.current
    if (!el) return
    handleScroll()
    el.addEventListener("scroll", handleScroll, { passive: true })
    window.addEventListener("resize", handleScroll)
    return () => {
      el.removeEventListener("scroll", handleScroll)
      window.removeEventListener("resize", handleScroll)
    }
  }, [handleScroll])

  // Viewport Auto-Pause (IntersectionObserver): Auto-pause video when scrolled out of view!
  useEffect(() => {
    if (!sectionRef.current) return

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry) return

        if (entry.isIntersecting && entry.intersectionRatio >= 0.25) {
          // Re-entered viewport: resume if paused due to scroll and not completed 2 plays
          if (wasPlayingBeforeScrollRef.current && playingReelId && !isEnded[playingReelId]) {
            const vid = videoRefs.current[playingReelId]
            if (vid && vid.paused) {
              vid.play().catch(() => {})
              setIsPaused(false)
            }
            wasPlayingBeforeScrollRef.current = false
          }
        } else {
          // Scrolled out of viewport: immediately pause active video!
          if (playingReelId) {
            const vid = videoRefs.current[playingReelId]
            if (vid && !vid.paused) {
              vid.pause()
              setIsPaused(true)
              wasPlayingBeforeScrollRef.current = true
            }
          }
        }
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1] }
    )

    observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [playingReelId, isEnded])

  const scrollSlider = (direction: "left" | "right") => {
    if (!sliderRef.current) return
    const scrollAmount = sliderRef.current.clientWidth * 0.8
    sliderRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    })
  }

  const scrollToReelIndex = (index: number) => {
    if (!sliderRef.current) return
    const children = sliderRef.current.children
    if (children && children[index]) {
      ;(children[index] as HTMLElement).scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      })
    }
    setActiveDotIndex(index)
  }

  // Play Inline: Activate video in-place inside the clicked card
  const handleStartInlinePlay = (reelId: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault()
      e.stopPropagation()
    }

    // If already ended after 2 plays, replay resets play count and starts afresh
    if (isEnded[reelId]) {
      setIsEnded((prev) => ({ ...prev, [reelId]: false }))
      setPlayCounts((prev) => ({ ...prev, [reelId]: 1 }))
      setPlayingReelId(reelId)
      setIsPaused(false)
      const vid = videoRefs.current[reelId]
      if (vid) {
        vid.currentTime = 0
        vid.play().catch(() => {})
      }
      return
    }

    // If clicking on already playing direct video, toggle pause/play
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

    // Pause previous playing video
    if (playingReelId && videoRefs.current[playingReelId]) {
      videoRefs.current[playingReelId]?.pause()
    }

    setPlayCounts((prev) => ({ ...prev, [reelId]: 1 }))
    setIsEnded((prev) => ({ ...prev, [reelId]: false }))
    setPlayingReelId(reelId)
    setIsPaused(false)
  }

  // Handle Video Ended (2-play limit: plays max 2 times then stops)
  const handleVideoEnded = (reelId: string) => {
    const currentCount = playCounts[reelId] || 1
    if (currentCount < 2) {
      // Allow 2nd play
      setPlayCounts((prev) => ({ ...prev, [reelId]: 2 }))
      const vid = videoRefs.current[reelId]
      if (vid) {
        vid.currentTime = 0
        vid.play().catch(() => {})
      }
    } else {
      // Reached 2-play limit: STOP video and show "আবার দেখুন" & "🛒 এখনই কিনুন"
      const vid = videoRefs.current[reelId]
      if (vid) {
        vid.pause()
      }
      setIsEnded((prev) => ({ ...prev, [reelId]: true }))
      setIsPaused(true)
    }
  }

  // Stop inline playback and return to poster image
  const handleStopInlinePlay = (reelId: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (videoRefs.current[reelId]) {
      videoRefs.current[reelId]?.pause()
    }
    setPlayingReelId(null)
    setIsPaused(false)
    setIsEnded((prev) => ({ ...prev, [reelId]: false }))
  }

  // Toggle Mute/Unmute for direct HTML5 video
  const handleToggleMute = (reelId: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const nextMuted = !isMuted
    setIsMuted(nextMuted)
    if (videoRefs.current[reelId]) {
      videoRefs.current[reelId]!.muted = nextMuted
    }
  }

  // Handle Cart Quick Add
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

  return (
    <section
      ref={sectionRef}
      className="w-full py-10 sm:py-14 bg-gradient-to-b from-amber-50/60 via-white to-amber-50/30 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 text-zinc-900 dark:text-white overflow-hidden relative border-y border-amber-200/50 dark:border-amber-500/10 transition-colors duration-300"
    >
      {/* Subtle Ambient Glow */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-400/10 dark:bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-amber-500/10 dark:bg-amber-600/5 rounded-full blur-3xl pointer-events-none" />

      <div className="content-container relative z-10">
        {/* Header with Title & Navigation Arrows */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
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

          {/* Slider Controls (Chevron Left / Right for Desktop) */}
          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
            <span className="hidden md:inline-block text-[11px] text-zinc-500 dark:text-zinc-400 font-medium mr-1">
              {activeReels.length}টি প্রামাণ্য রিলস দেখুন
            </span>
            <button
              type="button"
              onClick={() => scrollSlider("left")}
              disabled={!canScrollLeft}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white dark:bg-zinc-800/90 text-zinc-800 dark:text-white hover:bg-amber-500 hover:text-zinc-950 dark:hover:bg-amber-500 dark:hover:text-zinc-950 disabled:opacity-30 disabled:hover:bg-white dark:disabled:hover:bg-zinc-800/90 disabled:hover:text-zinc-800 dark:disabled:hover:text-white transition-all flex items-center justify-center border border-zinc-200 dark:border-zinc-700/60 shadow-sm cursor-pointer disabled:cursor-not-allowed active:scale-95"
              aria-label="আগের রিলস"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollSlider("right")}
              disabled={!canScrollRight}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white dark:bg-zinc-800/90 text-zinc-800 dark:text-white hover:bg-amber-500 hover:text-zinc-950 dark:hover:bg-amber-500 dark:hover:text-zinc-950 disabled:opacity-30 disabled:hover:bg-white dark:disabled:hover:bg-zinc-800/90 disabled:hover:text-zinc-800 dark:disabled:hover:text-white transition-all flex items-center justify-center border border-zinc-200 dark:border-zinc-700/60 shadow-sm cursor-pointer disabled:cursor-not-allowed active:scale-95"
              aria-label="পরের রিলস"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 
          HORIZONTAL CAROUSEL SLIDER:
          - Desktop: 5 cards aligned perfectly with equal margins
          - Mobile: Smooth Touch-Swipe Snap Carousel
        */}
        <div
          ref={sliderRef}
          className="flex gap-3 sm:gap-4 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory pb-3 pt-1 px-1 -mx-1"
        >
          {activeReels.map((reel, idx) => {
            const isPlayingThisReel = playingReelId === reel.id
            const source = reel.videoSource || parseVideoSource(reel.videoUrl)
            const reelEnded = isEnded[reel.id]
            const safeFallback = SAFE_POSTERS[idx % SAFE_POSTERS.length]

            return (
              <div
                key={reel.id}
                onClick={(e) => handleStartInlinePlay(reel.id, e)}
                className={`snap-start shrink-0 w-[205px] sm:w-[220px] md:w-[225px] lg:w-[calc(20%-13px)] aspect-[9/15] rounded-2xl overflow-hidden transition-all duration-300 relative flex flex-col justify-between p-3.5 cursor-pointer ${
                  isPlayingThisReel
                    ? "ring-2 ring-amber-500 shadow-xl shadow-amber-500/25 border-transparent"
                    : "border border-amber-200/70 dark:border-zinc-800/90 shadow-md hover:shadow-xl hover:border-amber-400 dark:hover:border-amber-500/70"
                } bg-amber-50/50 dark:bg-zinc-900 group`}
              >
                {/* 
                  A. POSTER IMAGE (Shown when video is NOT active)
                  Guaranteed safe image with onError fallback to avoid black boxes
                */}
                {!isPlayingThisReel && (
                  <div className="absolute inset-0 w-full h-full bg-amber-100/30 dark:bg-zinc-900">
                    <img
                      src={reel.posterUrl}
                      alt={reel.title}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement
                        target.src = safeFallback
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {/* Balanced Vignette Overlay for Crisp Readability in Both Themes */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/20 group-hover:via-black/15 transition-colors" />
                  </div>
                )}

                {/* 
                  B. INLINE VIDEO STREAM (Mounted ONLY when clicked!)
                  Plays max 2 times, then pauses cleanly
                */}
                {isPlayingThisReel && (
                  <div className="absolute inset-0 w-full h-full bg-black">
                    {source.type === "youtube" ? (
                      <iframe
                        src={source.embedUrl}
                        title={reel.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        className="w-full h-full border-0 pointer-events-auto"
                      />
                    ) : source.type === "facebook" || source.type === "iframe" ? (
                      <iframe
                        src={source.embedUrl}
                        title={reel.title}
                        allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                        allowFullScreen
                        className="w-full h-full border-0 pointer-events-auto"
                      />
                    ) : (
                      <>
                        <video
                          ref={(el) => {
                            videoRefs.current[reel.id] = el
                          }}
                          src={source.rawUrl}
                          poster={reel.posterUrl}
                          autoPlay
                          playsInline
                          muted={isMuted}
                          onEnded={() => handleVideoEnded(reel.id)}
                          className="w-full h-full object-cover"
                        />
                        {/* Gradient for text readability */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/50 pointer-events-none" />

                        {/* Pause Icon Overlay when paused */}
                        {isPaused && !reelEnded && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/40 pointer-events-none">
                            <div className="w-12 h-12 rounded-full bg-black/70 flex items-center justify-center text-white shadow-lg">
                              <Play className="w-6 h-6 fill-white ml-0.5" />
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}

                {/* 
                  C. 2-PLAY COMPLETED OVERLAY:
                  Shows "আবার দেখুন 🔄" & Prominent "🛒 এখনই কিনুন" Button
                */}
                {isPlayingThisReel && reelEnded && (
                  <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-3.5 bg-black/80 backdrop-blur-sm text-center animate-fadeIn pointer-events-auto">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-zinc-950 mb-1.5 shadow">
                      ভিডিও সমাপ্ত (২ বার প্লে)
                    </span>
                    <h4 className="text-white text-xs font-semibold line-clamp-2 mb-3">
                      {reel.title}
                    </h4>
                    <div className="flex flex-col gap-2 w-full max-w-[170px]">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleStartInlinePlay(reel.id)
                        }}
                        className="w-full py-2 px-3 rounded-xl bg-white/20 hover:bg-white/30 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
                        <span>আবার দেখুন</span>
                      </button>
                      {reel.product && (
                        <button
                          type="button"
                          onClick={(e) => handleQuickAdd(reel.product, e)}
                          className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-zinc-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/30 transition-all active:scale-95 cursor-pointer"
                        >
                          <ShoppingCart className="w-3.5 h-3.5 fill-zinc-950" />
                          <span>🛒 এখনই কিনুন</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Top Bar: Location, Status & In-Card Controls */}
                <div className="relative z-10 flex items-center justify-between gap-1 pointer-events-auto">
                  {isPlayingThisReel ? (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-zinc-950 shadow-md">
                      <Radio className="w-3 h-3 text-zinc-950" />
                      <span>
                        {reelEnded
                          ? "সমাপ্ত"
                          : `চলছে (${playCounts[reel.id] || 1}/২)`}
                      </span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-black/60 backdrop-blur-md text-amber-300 border border-white/10 max-w-[130px] truncate">
                      <MapPin className="w-2.5 h-2.5 shrink-0 text-amber-400" />
                      <span className="truncate">{reel.location || "মৌচাক সাইট"}</span>
                    </span>
                  )}

                  {/* If Playing: Sound Toggle & Stop Button */}
                  {isPlayingThisReel ? (
                    <div className="flex items-center gap-1.5">
                      {source.type === "direct" && !reelEnded && (
                        <button
                          type="button"
                          onClick={(e) => handleToggleMute(reel.id, e)}
                          className="p-1.5 rounded-full bg-black/70 hover:bg-black text-white backdrop-blur-md transition-colors"
                          aria-label="সাউন্ড পরিবর্তন"
                          title={isMuted ? "সাউন্ড অন করুন" : "মিউট করুন"}
                        >
                          {isMuted ? (
                            <VolumeX className="w-3.5 h-3.5 text-amber-400" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => handleStopInlinePlay(reel.id, e)}
                        className="p-1.5 rounded-full bg-black/70 hover:bg-black text-white backdrop-blur-md transition-colors"
                        aria-label="ভিডিও বন্ধ করুন"
                        title="বন্ধ করুন"
                      >
                        <X className="w-3.5 h-3.5 text-zinc-300 hover:text-white" />
                      </button>
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-black/60 backdrop-blur-md text-zinc-200 border border-white/10">
                      <Clock className="w-2.5 h-2.5 text-zinc-400" />
                      <span>{reel.duration || "০:১৫"}</span>
                    </span>
                  )}
                </div>

                {/* Center Play Button (Visible only when NOT playing) */}
                {!isPlayingThisReel && (
                  <div className="relative z-10 self-center my-auto pointer-events-none">
                    <div className="w-12 h-12 rounded-full bg-amber-500/90 text-zinc-950 flex items-center justify-center shadow-lg shadow-amber-500/30 group-hover:scale-110 group-hover:bg-amber-400 transition-all duration-300 group-hover:shadow-amber-400/50">
                      <Play className="w-5 h-5 fill-zinc-950 ml-0.5" />
                    </div>
                  </div>
                )}

                {/* Bottom: Title & Shoppable Frosted Glass Pill */}
                <div className="relative z-10 space-y-2 pointer-events-auto">
                  <h3 className="text-xs sm:text-[13px] font-bold text-white line-clamp-2 leading-snug drop-shadow-md group-hover:text-amber-200 transition-colors">
                    {reel.title}
                  </h3>

                  {reel.product && (
                    <div className="flex items-center justify-between gap-1.5 p-2 rounded-xl bg-black/60 dark:bg-black/75 backdrop-blur-md border border-white/10 transition-colors">
                      <div className="min-w-0 pr-1">
                        <p className="text-[11px] font-semibold text-zinc-200 truncate leading-tight">
                          {reel.product.title}
                        </p>
                        <p className="text-xs font-black text-amber-400">
                          {formatPrice(reel.product.price)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => handleQuickAdd(reel.product, e)}
                        disabled={addingId === reel.product.id}
                        className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-amber-500 hover:bg-amber-400 text-zinc-950 transition-all shadow-sm active:scale-95 disabled:opacity-50 cursor-pointer"
                      >
                        <ShoppingCart className="w-3 h-3 fill-zinc-950" />
                        <span>{addingId === reel.product.id ? "যোগ হচ্ছে..." : "কিনুন"}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* 
          PAGINATION DOTS (● ○ ○ ○ ○):
          Smoothly synchronized with carousel scroll position & fully clickable
        */}
        <div className="flex items-center justify-center gap-1.5 mt-5">
          {activeReels.map((_, i) => (
            <button
              key={`dot_${i}`}
              type="button"
              onClick={() => scrollToReelIndex(i)}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                activeDotIndex === i
                  ? "w-6 bg-amber-500 shadow-sm shadow-amber-500/40"
                  : "w-2 bg-amber-200 dark:bg-zinc-700 hover:bg-amber-400"
              }`}
              aria-label={`রিলস ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
