export const FALLBACK_HONEY_IMAGE =
  "https://res.cloudinary.com/dqseoiw8p/image/upload/v1795881532/873ab9f0-00b1-4ed3-ae37-38574e22f6fc_imgi_25_3e07f559-54e0-48fc-853c-c0cb6a5a87f1.webp.webp"

export const KNOWN_HONEY_IMAGES: Record<string, string> = {
  "sundarban-kholisha-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1795881532/873ab9f0-00b1-4ed3-ae37-38574e22f6fc_imgi_25_3e07f559-54e0-48fc-853c-c0cb6a5a87f1.webp.webp",
  "mustard-flower-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1795879514/5f261e6a-31ad-4ff4-a343-8a2eb2db1cf7_imgi_197_mustard_flower_honey_500gm_with_bowl_cd40e613-2dfd-486c-be53-a351131d0d0e.webp.webp",
  "sundarban-wild-forest-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1795881783/6fe9e769-8e42-4dd7-9458-8cb3143ef424_imgi_30_b6e44c1f-58e4-42b9-aae6-b7b0db02efdc.webp.webp",
  "black-seed-flower-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1795879779/2bc05d3b-06b5-44f7-bcf3-cefbf3b0493d_imgi_186_4452-acure-blackseed-honey-500-gram.webp.webp",
  "lychee-flower-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1795880029/e30e418d-54d3-483d-9213-88c3354896d2_imgi_149_golden-honey-glows-inside-decorative-glass-jar-shaped-like-beehive-with-shiny-gold-lid-isolated-black-backgr.jpg.jpg",
  "coriander-flower-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1795880171/98e628c3-23f7-4058-96ff-e33d4ae170c6_imgi_130_61yxsdxcfil.jpg.jpg",
  "wild-hill-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1795880439/be0216e4-b227-4f0f-a8ec-959582399c3e_imgi_166_minimal-honey-jar-isolated-white-background-simple-glass-jar-filled-honey-isolated-white-clean-food-c.jpg.jpg",
  "plum-babool-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1795881978/6948544d-237e-4c91-85ba-7f1961b9e03e_imgi_35_ece6a497-831b-42d6-b8d2-788752aeb4a4.webp.webp",
  "sunflower-flaxseed-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1795880963/91f33563-9a9d-4c95-8fe4-fbb54e8cbd78_imgi_142_glass-jar-filled-with-go.jpg.jpg",
  "multi-flower-wild-honey":
    "https://res.cloudinary.com/dqseoiw8p/image/upload/v1795881325/eca145bb-e6a2-4feb-93d0-86c78f63ec5d_imgi_24_3c643e7e-85fa-4ebf-9a69-91a28f3496f0.webp.webp",
}

export const FALLBACK_CATEGORY_IMAGES: Record<string, string> = {
  "natural-honey": KNOWN_HONEY_IMAGES["mustard-flower-honey"],
  "sundarban-honey": KNOWN_HONEY_IMAGES["sundarban-kholisha-honey"],
  "flower-honey": KNOWN_HONEY_IMAGES["black-seed-flower-honey"],
  "wild-hill-honey": KNOWN_HONEY_IMAGES["wild-hill-honey"],
}

/** Validates whether a URL is a loadable http(s) or relative path. */
export function isValidImageUrl(url?: string | null): url is string {
  return (
    typeof url === "string" &&
    (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("/"))
  )
}

/** Detects legacy placeholder jar URL that was previously duplicated across categories. */
export function isGenericDuplicatePlaceholder(url?: string | null): boolean {
  if (!url) return true
  return String(url).includes("6dede465-ef92-4650-b225-4bbf1b0d946f")
}

/**
 * Injects Cloudinary automatic format/quality and optional width cap (`f_auto,q_auto`)
 * to minimize mobile image payload sizes without altering non-Cloudinary URLs.
 */
export function optimizeCloudinaryUrl(
  url?: string | null,
  width?: number
): string {
  if (!url || typeof url !== "string") return ""
  const trimmed = url.trim()
  if (!trimmed.includes("res.cloudinary.com") || !trimmed.includes("/image/upload/")) {
    return trimmed
  }

  const marker = "/image/upload/"
  const idx = trimmed.indexOf(marker)
  if (idx === -1) return trimmed

  const prefix = trimmed.slice(0, idx + marker.length)
  const rest = trimmed.slice(idx + marker.length)
  const firstSegment = rest.split("/")[0] || ""

  // Already transformed (contains f_auto / q_auto / c_ or transform commas)
  if (firstSegment.includes("f_auto") || firstSegment.includes("q_auto") || firstSegment.includes(",")) {
    return trimmed
  }

  const transforms = width && width > 0 ? `f_auto,q_auto,w_${Math.round(width)},c_limit` : "f_auto,q_auto"
  return `${prefix}${transforms}/${rest}`
}

/** Resolves a displayable product/cart thumbnail from Medusa fields or known fallbacks. */
export function resolveHoneyProductImage(opts: {
  thumbnail?: string | null
  images?: Array<{ url?: string }> | null
  metadata?: Record<string, any> | null
  handle?: string | null
  title?: string | null
}): string | null {
  if (isValidImageUrl(opts.thumbnail)) {
    return opts.thumbnail
  }

  if (opts.images && opts.images.length > 0 && isValidImageUrl(opts.images[0]?.url)) {
    return opts.images[0].url
  }

  if (isValidImageUrl(opts.metadata?.thumbnail)) {
    return opts.metadata!.thumbnail
  }

  const handle = opts.handle || ""
  if (KNOWN_HONEY_IMAGES[handle]) {
    return KNOWN_HONEY_IMAGES[handle]
  }

  const title = opts.title || ""
  if (handle.includes("sundarban") || handle.includes("kholisha") || title.includes("খলিশা")) {
    return KNOWN_HONEY_IMAGES["sundarban-kholisha-honey"]
  }
  if (handle.includes("wild-forest") || title.includes("বনমধু")) {
    return KNOWN_HONEY_IMAGES["sundarban-wild-forest-honey"]
  }
  if (handle.includes("mustard") || handle.includes("sorisha") || title.includes("সরিষা")) {
    return KNOWN_HONEY_IMAGES["mustard-flower-honey"]
  }
  if (handle.includes("black-seed") || handle.includes("kalijira") || title.includes("কালোজিরা")) {
    return KNOWN_HONEY_IMAGES["black-seed-flower-honey"]
  }
  if (handle.includes("lychee") || title.includes("লিচু")) {
    return KNOWN_HONEY_IMAGES["lychee-flower-honey"]
  }
  if (handle.includes("coriander") || title.includes("ধনে")) {
    return KNOWN_HONEY_IMAGES["coriander-flower-honey"]
  }
  if (handle.includes("plum") || handle.includes("babool") || title.includes("কুল") || title.includes("বাবলা")) {
    return KNOWN_HONEY_IMAGES["plum-babool-honey"]
  }
  if (handle.includes("multi-flower") || title.includes("শতফুল")) {
    return KNOWN_HONEY_IMAGES["multi-flower-wild-honey"]
  }

  return null
}
