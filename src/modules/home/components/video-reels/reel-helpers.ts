import { HoneyProductItem } from "@modules/products/components/honey-product-card"

export type VideoSourceInfo = {
  type: "direct" | "youtube" | "facebook" | "iframe"
  rawUrl: string
  embedUrl: string
  youtubeId?: string
  autoPoster?: string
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

export const SAFE_POSTERS = [
  "/images/hero/slider-sundarban.jpg",
  "/images/hero/slider-mustard.jpg",
  "/images/hero/slider-kalijira.jpg",
  "https://res.cloudinary.com/dqseoiw8p/image/upload/v1794167286/c5582ba6-d0c3-43b3-afbf-57ead15f9b54_imgi_138_c9eefb3810ff098b0fc9651e2e21f012.jpg.jpg",
  "https://res.cloudinary.com/dqseoiw8p/image/upload/v1794167194/2f318c58-a2a2-48bc-80e6-56ccd4b5a553_imgi_176_1751782381-whatsapp-image-2025-07-05-at-9.47.28-pm.jpg.jpg",
]

export const DEFAULT_REELS: ReelItem[] = [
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

export function parseVideoSource(rawUrl?: string): VideoSourceInfo {
  if (!rawUrl || typeof rawUrl !== "string") {
    return { type: "direct", rawUrl: "", embedUrl: "" }
  }

  const url = rawUrl.trim()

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

  if (url.includes("facebook.com") || url.includes("fb.watch")) {
    return {
      type: "facebook",
      rawUrl: url,
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
        url
      )}&autoplay=true&mute=true&show_text=false`,
    }
  }

  const vimeoMatch = url.match(/vimeo\.com\/([0-9]+)/)
  if (vimeoMatch && vimeoMatch[1]) {
    const id = vimeoMatch[1]
    return {
      type: "iframe",
      rawUrl: url,
      embedUrl: `https://player.vimeo.com/video/${id}?autoplay=1&muted=1&autopause=0`,
    }
  }

  if (url.includes("player.cloudinary.com") || url.includes("cloudinary.com/embed")) {
    try {
      const parsedUrl = new URL(url)
      const cloudName = parsedUrl.searchParams.get("cloud_name")
      const publicId = parsedUrl.searchParams.get("public_id")
      if (cloudName && publicId) {
        const directMp4 = `https://res.cloudinary.com/${cloudName}/video/upload/${publicId}.mp4`
        const autoPoster = `https://res.cloudinary.com/${cloudName}/video/upload/${publicId}.jpg`
        return { type: "direct", rawUrl: directMp4, embedUrl: directMp4, autoPoster }
      }
    } catch {
      const cloudMatch = url.match(/cloud_name=([a-zA-Z0-9_-]+)/)
      const publicMatch = url.match(/public_id=([a-zA-Z0-9_-]+)/)
      if (cloudMatch && publicMatch) {
        const directMp4 = `https://res.cloudinary.com/${cloudMatch[1]}/video/upload/${publicMatch[1]}.mp4`
        const autoPoster = `https://res.cloudinary.com/${cloudMatch[1]}/video/upload/${publicMatch[1]}.jpg`
        return { type: "direct", rawUrl: directMp4, embedUrl: directMp4, autoPoster }
      }
    }
  }

  if (
    url.includes("res.cloudinary.com") &&
    url.includes("/video/upload/") &&
    !url.includes("demo/video")
  ) {
    return {
      type: "direct",
      rawUrl: url,
      embedUrl: url,
      autoPoster: url.replace(/\.(mp4|webm|mov|mkv)(\?.*)?$/i, ".jpg"),
    }
  }

  return { type: "direct", rawUrl: url, embedUrl: url }
}

export function resolveActiveReels({
  metadata,
  reels,
  products,
}: {
  metadata?: Record<string, any>
  reels?: ReelItem[]
  products?: HoneyProductItem[]
}): ReelItem[] {
  if (metadata?.reels && Array.isArray(metadata.reels) && metadata.reels.length > 0) {
    return metadata.reels.map((r: any, i: number) => {
      const sourceUrl = r.cloudinary_video_url || r.video_url || r.videoUrl
      const parsed = parseVideoSource(sourceUrl)
      return {
        ...r,
        id: r.id || `custom_reel_${i}`,
        videoSource: parsed,
        posterUrl: r.posterUrl || parsed.autoPoster || SAFE_POSTERS[i % SAFE_POSTERS.length],
      }
    })
  }

  if (reels && reels.length > 0) {
    return reels.map((r, i) => {
      const sourceUrl = r.cloudinaryVideoUrl || r.videoUrl
      const parsed = parseVideoSource(sourceUrl)
      return {
        ...r,
        videoSource: parsed,
        posterUrl: r.posterUrl || parsed.autoPoster || SAFE_POSTERS[i % SAFE_POSTERS.length],
      }
    })
  }

  if (products && products.length > 0) {
    const liveItems: ReelItem[] = products.map((prod, idx) => {
      const fallback = DEFAULT_REELS[idx % DEFAULT_REELS.length]
      const safeFallback = SAFE_POSTERS[idx % SAFE_POSTERS.length]
      const rawVideoUrl =
        prod.metadata?.cloudinary_video_url ||
        prod.metadata?.cloudinary_url ||
        prod.metadata?.video_url ||
        prod.metadata?.video ||
        prod.metadata?.youtube_url ||
        prod.metadata?.facebook_url ||
        fallback.videoUrl

      const parsedSource = parseVideoSource(rawVideoUrl)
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
        title: prod.metadata?.reel_title || prod.metadata?.caption || prod.title,
        location: prod.metadata?.location || prod.metadata?.harvest_location || fallback.location,
        duration: prod.metadata?.duration || fallback.duration,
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

  return DEFAULT_REELS.map((r, i) => ({
    ...r,
    posterUrl: r.posterUrl || SAFE_POSTERS[i % SAFE_POSTERS.length],
    videoSource: parseVideoSource(r.videoUrl),
  }))
}
