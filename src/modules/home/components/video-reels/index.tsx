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
  ExternalLink,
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
 * Intelligent parser for video sources:
 * Supports Cloudinary direct MP4/WebM, YouTube Shorts/Videos, Facebook Reels/Videos, and Vimeo
 */
export function parseVideoSource(rawUrl?: string): VideoSourceInfo {
  if (!rawUrl || typeof rawUrl !== "string") {
    return { type: "direct", rawUrl: "", embedUrl: "" }
  }

  const url = rawUrl.trim()

  // 1. YouTube Shorts or Standard YouTube
  // Matches: youtube.com/shorts/..., youtube.com/watch?v=..., youtu.be/...
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:shorts\/|watch\?v=)|youtu\.be\/)([a-zA-Z0-9_-]{8,15})/
  )
  if (ytMatch && ytMatch[1]) {
    const id = ytMatch[1]
    return {
      type: "youtube",
      rawUrl: url,
      youtubeId: id,
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=1&modestbranding=1&rel=0&playsinline=1`,
      autoPoster: `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
    }
  }

  // 2. Facebook Reel or Facebook Video
  // Matches: facebook.com/reel/..., facebook.com/watch/?v=..., fb.watch/...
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
      embedUrl: `https://player.vimeo.com/video/${id}?autoplay=1&muted=1&loop=1&autopause=0`,
    }
  }

  // 4. Cloudinary: Intelligent conversion for both Embed URLs and Direct MP4 links
  // If user copied Cloudinary's player embed link: player.cloudinary.com/embed/?cloud_name=XXX&public_id=YYY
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

  // If user provided a direct res.cloudinary.com link, automatically derive crisp first-frame JPG poster
  if (url.includes("res.cloudinary.com") && url.includes("/video/upload/")) {
    const autoPoster = url.replace(/\.(mp4|webm|mov|mkv)(\?.*)?$/i, ".jpg")
    return {
      type: "direct",
      rawUrl: url,
      embedUrl: url,
      autoPoster,
    }
  }

  // 5. Direct Video Stream (Cloudinary, AWS S3, BunnyCDN, MP4, WebM)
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

// 5 Authentic Demo Reels with matching honey harvest locations & high-speed Cloudinary video streams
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
  // 1. Dynamic Backend Control: Handles `cloudinary_video_url`, `video_url`, YouTube, Facebook & Collection metadata
  const activeReels = React.useMemo(() => {
    // A. Explicit reels list passed via Collection Metadata JSON
    if (metadata?.reels && Array.isArray(metadata.reels) && metadata.reels.length > 0) {
      return metadata.reels.map((r, i) => {
        const sourceUrl = r.cloudinary_video_url || r.video_url || r.videoUrl
        const parsed = parseVideoSource(sourceUrl)
        return {
          ...r,
          id: r.id || `custom_reel_${i}`,
          videoSource: parsed,
          posterUrl: r.posterUrl || parsed.autoPoster || DEFAULT_REELS[i % 5].posterUrl,
        }
      })
    }

    // B. Explicit reels passed as component props
    if (reels && reels.length > 0) {
      return reels.map((r, i) => {
        const sourceUrl = r.cloudinaryVideoUrl || r.videoUrl
        const parsed = parseVideoSource(sourceUrl)
        return {
          ...r,
          videoSource: parsed,
          posterUrl: r.posterUrl || parsed.autoPoster || DEFAULT_REELS[i % 5].posterUrl,
        }
      })
    }

    // C. Live Medusa Admin Collection Products
    if (products && products.length > 0) {
      const liveItems = products.map((prod, idx) => {
        const fallback = DEFAULT_REELS[idx % DEFAULT_REELS.length]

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

        const posterUrl =
          prod.metadata?.poster_url ||
          parsedSource.autoPoster ||
          prod.thumbnail ||
          fallback.posterUrl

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

      // If user has provided fewer than 5 reels in the collection, pad with default reels
      // so the 5-card slider on desktop remains balanced, smooth, and complete!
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

    // D. Default Fallback with parsed source
    return DEFAULT_REELS.map((r) => ({
      ...r,
      videoSource: parseVideoSource(r.videoUrl),
    }))
  }, [reels, products, metadata])

  // 2. Inline Playing State (Single active video playing directly inside its card)
  const [playingReelId, setPlayingReelId] = useState<string | null>(null)
  const [isMuted, setIsMuted] = useState(true) // Start muted so modern browsers allow instant 0ms inline autoplay
  const [isPaused, setIsPaused] = useState(false)
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({})

  // 3. Slider scroll control
  const sliderRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)

  // 4. Quick buy loading animation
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

  // Play Inline: Activate video in-place inside the clicked card
  const handleStartInlinePlay = (reelId: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault()
      e.stopPropagation()
    }

    // If clicking on already playing direct video, toggle pause/play
    if (playingReelId === reelId) {
      const vid = videoRefs.current[reelId]
      if (vid) {
        if (vid.paused) {
          vid.play()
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

    setPlayingReelId(reelId)
    setIsPaused(false)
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

  return (
    <section className="w-full py-10 sm:py-14 bg-gradient-to-b from-amber-50/60 via-white to-amber-50/30 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 text-zinc-900 dark:text-white overflow-hidden relative border-y border-amber-200/50 dark:border-amber-500/10 transition-colors duration-300">
      {/* Subtle Ambient Glow: Adapts to Light Mode & Dark Mode */}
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

          {/* Slider Controls (Chevron Left / Right) */}
          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
            <span className="hidden md:inline-block text-[11px] text-zinc-500 dark:text-zinc-400 font-medium mr-1">
              ৫টি প্রামাণ্য রিলস দেখুন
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
          Horizontal Snap Slider:
          - Desktop (lg): Shows 5 cards neatly spaced (flex-none basis-[calc(20%-13px)])
          - Tablet (md): Shows 3.5 cards (flex-none basis-[calc(28%)] / basis-[220px])
          - Mobile (sm): Shows 1.8 to 2.2 cards (w-[205px] / basis-[205px])
          - MULTI-SOURCE INLINE PLAY: Cloudinary Direct Video, YouTube Shorts & Facebook Reels!
          - ZERO INITIAL VIDEO DOWNLOADS: Posters load lazy until clicked -> 100% fast speed!
        */}
        <div
          ref={sliderRef}
          className="flex gap-3 sm:gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-4 pt-1 px-1 -mx-1 no-scrollbar cursor-grab active:cursor-grabbing select-none"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {activeReels.map((reel) => {
            const isPlayingThisReel = playingReelId === reel.id
            const source = reel.videoSource || parseVideoSource(reel.videoUrl)

            return (
              <div
                key={reel.id}
                onClick={(e) => handleStartInlinePlay(reel.id, e)}
                className={`snap-start shrink-0 w-[205px] sm:w-[220px] md:w-[225px] lg:w-[calc(20%-13px)] aspect-[9/15] rounded-2xl overflow-hidden shadow-lg transition-all duration-300 relative flex flex-col justify-between p-3.5 cursor-pointer ${
                  isPlayingThisReel
                    ? "ring-2 ring-amber-500 border-transparent shadow-amber-500/20"
                    : "border border-zinc-200 dark:border-zinc-800 hover:border-amber-500/70 dark:hover:border-amber-500/70 hover:shadow-xl"
                } bg-zinc-900 group`}
              >
                {/* 
                  A. POSTER IMAGE (Shown when video is NOT active)
                  Zero video overhead on page load!
                */}
                {!isPlayingThisReel && (
                  <div className="absolute inset-0 w-full h-full">
                    <img
                      src={reel.posterUrl}
                      alt={reel.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {/* Cinematic Vignette Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-black/30 group-hover:via-black/20 transition-colors" />
                  </div>
                )}

                {/* 
                  B. INLINE VIDEO STREAM (Mounted ONLY when clicked!)
                  Supports Cloudinary MP4, YouTube Shorts & Facebook Reels
                */}
                {isPlayingThisReel && (
                  <div className="absolute inset-0 w-full h-full bg-black">
                    {source.type === "youtube" ? (
                      /* YouTube Shorts Embed (Responsive Iframe) */
                      <iframe
                        src={source.embedUrl}
                        title={reel.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        className="w-full h-full border-0 pointer-events-auto"
                      />
                    ) : source.type === "facebook" || source.type === "iframe" ? (
                      /* Facebook Reels or Vimeo Embed */
                      <iframe
                        src={source.embedUrl}
                        title={reel.title}
                        allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                        allowFullScreen
                        className="w-full h-full border-0 pointer-events-auto"
                      />
                    ) : (
                      /* Native High-Speed HTML5 Video (Cloudinary, AWS S3, MP4) */
                      <>
                        <video
                          ref={(el) => {
                            videoRefs.current[reel.id] = el
                          }}
                          src={source.rawUrl}
                          poster={reel.posterUrl}
                          autoPlay
                          loop
                          playsInline
                          muted={isMuted}
                          className="w-full h-full object-cover"
                        />
                        {/* Dark gradient for text readability while video plays */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-transparent to-black/60 pointer-events-none" />

                        {/* Pause icon overlay when paused */}
                        {isPaused && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/40 pointer-events-none">
                            <div className="w-12 h-12 rounded-full bg-black/70 flex items-center justify-center text-white">
                              <Play className="w-6 h-6 fill-white ml-0.5" />
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}

                {/* Top Bar: Location, Status & In-Card Controls */}
                <div className="relative z-10 flex items-center justify-between gap-1 pointer-events-auto">
                  {isPlayingThisReel ? (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-zinc-950 shadow-md animate-pulse">
                      <Radio className="w-3 h-3 text-zinc-950" />
                      <span>{source.type === "youtube" ? "ইউটিউব রিলস" : source.type === "facebook" ? "ফেসবুক রিলস" : "চলছে"}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-black/60 backdrop-blur-md text-amber-300 border border-white/10 max-w-[130px] truncate">
                      <MapPin className="w-2.5 h-2.5 shrink-0 text-amber-400" />
                      <span className="truncate">{reel.location || "মৌচাক সাইট"}</span>
                    </span>
                  )}

                  {/* If Playing: Show Sound Toggle & Stop Button */}
                  {isPlayingThisReel ? (
                    <div className="flex items-center gap-1.5">
                      {source.type === "direct" && (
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
                        className="p-1.5 rounded-full bg-black/70 hover:bg-red-600 text-white backdrop-blur-md transition-colors"
                        aria-label="ভিডিও বন্ধ করুন"
                        title="ভিডিও থামান"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-black/60 backdrop-blur-md text-zinc-300 border border-white/10">
                      <Clock className="w-2.5 h-2.5 text-zinc-400" />
                      {reel.duration || "০:১৫"}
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

                {/* Bottom: Title & Shoppable Mini-Pill */}
                <div className="relative z-10 space-y-2 pointer-events-auto">
                  <h3 className="text-xs sm:text-[13px] font-bold text-white line-clamp-2 leading-snug drop-shadow-md group-hover:text-amber-200 transition-colors">
                    {reel.title}
                  </h3>

                  {reel.product && (
                    <div
                      onClick={(e) => handleQuickAdd(reel.product, e)}
                      className="p-2 rounded-xl bg-black/75 hover:bg-black/90 backdrop-blur-md border border-white/20 flex items-center justify-between gap-1.5 transition-all shadow-md group/btn cursor-pointer"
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
            )
          })}
        </div>

        {/* Mobile Swipe Guidance Note */}
        <div className="flex md:hidden items-center justify-center gap-1.5 mt-3 text-[11px] text-zinc-500 dark:text-zinc-400 font-medium transition-colors">
          <span>👈 ডানে-বামে টেনে ৫টি রিলস দেখুন 👉</span>
        </div>
      </div>
    </section>
  )
}
