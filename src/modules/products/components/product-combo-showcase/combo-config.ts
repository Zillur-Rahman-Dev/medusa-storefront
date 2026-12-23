import type { HttpTypes } from "@medusajs/types"
import { getProductPrice } from "@lib/util/get-product-price"
import { FALLBACK_HONEY_IMAGE } from "@lib/util/media-helpers"
import { formatSizeInBengali, toBengaliDigits } from "@lib/util/money"

export type ComboShowcaseItem = {
  index: number
  title: string
  weight: string
  image: string
  isFree: boolean
}

export type ComboShowcaseLocation = "product" | "home"

export type ResolvedProductCombo = {
  badgeText: string
  title: string
  subtitle: string
  noteText: string
  paidItems: ComboShowcaseItem[]
  freeItem: ComboShowcaseItem
  defaultVariant: HttpTypes.StoreProductVariant | null
  price: number
  regularPrice?: number
  inStock: boolean
  homeOrder: number
}

const DEFAULT_ITEM_WEIGHT = "৫০০ গ্রাম"

function isTruthyFlag(val: unknown): boolean {
  return val === true || String(val).toLowerCase().trim() === "true"
}

function isFalsyFlag(val: unknown): boolean {
  return val === false || String(val).toLowerCase().trim() === "false"
}

function parseMetadataString(val: unknown): string {
  return typeof val === "string" ? val.trim() : ""
}

function parseComboItemsMeta(raw: unknown): Array<{ title?: string; weight?: string; is_free?: boolean }> {
  let list: unknown[] = []

  if (Array.isArray(raw)) {
    list = raw
  } else if (typeof raw === "string" && raw.trim().startsWith("[")) {
    try {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) list = parsed
    } catch {
      list = []
    }
  }

  return list.map((entry) => {
    if (typeof entry === "string") {
      return { title: entry.trim() }
    }
    if (entry && typeof entry === "object") {
      const obj = entry as Record<string, unknown>
      return {
        title: parseMetadataString(obj.title || obj.name),
        weight: parseMetadataString(obj.weight || obj.size),
        is_free: isTruthyFlag(obj.is_free || obj.free),
      }
    }
    return {}
  })
}

function collectProductGalleryImages(product: HttpTypes.StoreProduct): string[] {
  const urls: string[] = []
  const addUrl = (url?: string | null) => {
    if (!url || typeof url !== "string") return
    const trimmed = url.trim()
    if (trimmed && !urls.includes(trimmed)) {
      urls.push(trimmed)
    }
  }

  product.images?.forEach((img) => addUrl(img?.url))
  addUrl(product.thumbnail)
  product.variants?.forEach((variant) => {
    addUrl(variant?.thumbnail)
    variant?.images?.forEach((img) => addUrl(img?.url))
  })

  return urls
}

function resolveDefaultWeight(meta: Record<string, any>): string {
  const rawWeight = parseMetadataString(meta.combo_weight || meta.item_weight)
  if (!rawWeight) return DEFAULT_ITEM_WEIGHT
  return formatSizeInBengali(rawWeight) || rawWeight
}

/**
 * Checks whether a single product has the 3+1 combo showcase configured in Medusa metadata,
 * and resolves its 4 gallery images, item labels (500gm default), and default variant price.
 */
export function resolveProductComboShowcase(
  product?: HttpTypes.StoreProduct | null,
  options?: { location?: ComboShowcaseLocation }
): ResolvedProductCombo | null {
  if (!product?.id) return null

  const location = options?.location || "product"
  const meta = (product.metadata || {}) as Record<string, any>
  if (isFalsyFlag(meta.combo_showcase)) {
    return null
  }

  if (
    location === "home" &&
    (isFalsyFlag(meta.combo_on_home) || isFalsyFlag(meta.show_on_home))
  ) {
    return null
  }

  if (location === "product" && isFalsyFlag(meta.combo_on_product)) {
    return null
  }

  const parsedMetaItems = parseComboItemsMeta(meta.combo_items)
  const layout = parseMetadataString(meta.layout).toLowerCase()
  const hasExplicitKeys = Boolean(
    meta.combo_item_1 ||
      meta.combo_item_2 ||
      meta.combo_item_3 ||
      meta.combo_free_item ||
      meta.combo_item_4 ||
      parsedMetaItems.length > 0
  )
  const hasComboLayout =
    layout === "buy_x_get_y" ||
    layout === "combo_showcase" ||
    layout === "combo_3_plus_1"

  const isEnabled =
    isTruthyFlag(meta.combo_showcase) ||
    isTruthyFlag(meta.is_combo) ||
    hasComboLayout ||
    hasExplicitKeys

  if (!isEnabled) {
    return null
  }

  const galleryImages = collectProductGalleryImages(product)
  const skipFirst = isFalsyFlag(meta.combo_skip_first)
    ? false
    : isTruthyFlag(meta.combo_skip_first) || galleryImages.length >= 5
  const startIndex =
    typeof meta.combo_gallery_start === "number" && meta.combo_gallery_start >= 0
      ? Math.floor(meta.combo_gallery_start)
      : skipFirst
      ? 1
      : 0

  const slicePool = galleryImages.slice(startIndex)
  const getImageAt = (idx: number) =>
    slicePool[idx] || galleryImages[idx] || product.thumbnail || FALLBACK_HONEY_IMAGE

  const defaultWeight = resolveDefaultWeight(meta)

  const itemTitles = [
    parseMetadataString(meta.combo_item_1) ||
      parsedMetaItems[0]?.title ||
      "খাঁটি প্রাকৃতিক মধু #১",
    parseMetadataString(meta.combo_item_2) ||
      parsedMetaItems[1]?.title ||
      "খাঁটি প্রাকৃতিক মধু #২",
    parseMetadataString(meta.combo_item_3) ||
      parsedMetaItems[2]?.title ||
      "খাঁটি প্রাকৃতিক মধু #৩",
  ]

  const itemWeights = [
    formatSizeInBengali(parsedMetaItems[0]?.weight || "") || defaultWeight,
    formatSizeInBengali(parsedMetaItems[1]?.weight || "") || defaultWeight,
    formatSizeInBengali(parsedMetaItems[2]?.weight || "") || defaultWeight,
  ]

  const paidItems: ComboShowcaseItem[] = itemTitles.map((title, idx) => ({
    index: idx,
    title,
    weight: itemWeights[idx],
    image: getImageAt(idx),
    isFree: false,
  }))

  const freeItemTitle =
    parseMetadataString(meta.combo_free_item || meta.combo_item_4) ||
    parsedMetaItems[3]?.title ||
    "বিশেষ খাঁটি মধু (উপহার)"
  const freeItemWeight =
    formatSizeInBengali(
      parseMetadataString(meta.combo_free_weight) || parsedMetaItems[3]?.weight || ""
    ) || defaultWeight

  const freeItem: ComboShowcaseItem = {
    index: 3,
    title: freeItemTitle,
    weight: freeItemWeight,
    image: getImageAt(3),
    isFree: true,
  }

  const defaultVariant = product.variants?.[0] || null
  const { variantPrice, cheapestPrice } = getProductPrice({
    product,
    variantId: defaultVariant?.id,
  })
  const resolvedPriceObj = variantPrice || cheapestPrice

  const price =
    Number(resolvedPriceObj?.calculated_price_number) ||
    Number(defaultVariant?.calculated_price?.calculated_amount) ||
    0

  const origAmt = Number(
    resolvedPriceObj?.original_price_number ||
      defaultVariant?.calculated_price?.original_amount ||
      0
  )
  const metaReg = Number(
    (defaultVariant?.metadata as Record<string, any>)?.regular_price ||
      (defaultVariant?.metadata as Record<string, any>)?.original_price ||
      meta.regular_price ||
      meta.original_price ||
      0
  )
  const regularPrice =
    origAmt > price ? origAmt : metaReg > price ? metaReg : undefined

  const inStock = !defaultVariant
    ? false
    : !defaultVariant.manage_inventory ||
      !!defaultVariant.allow_backorder ||
      (defaultVariant.inventory_quantity || 0) > 0

  return {
    badgeText:
      parseMetadataString(meta.combo_badge) ||
      `${toBengaliDigits(3)}টি কিনলে ${toBengaliDigits(1)}টি ফ্রি!`,
    title:
      parseMetadataString(meta.combo_title) ||
      `${toBengaliDigits(3)}টি মধু কিনুন, ${toBengaliDigits(1)}টি মধু ফ্রি পান!`,
    subtitle:
      parseMetadataString(meta.combo_subtitle) ||
      `${toBengaliDigits(3)}টি ${defaultWeight} মধু একসাথে অর্ডার করলেই ৪র্থ ${defaultWeight} মধুটি পাচ্ছেন সম্পূর্ণ ফ্রি`,
    noteText: parseMetadataString(meta.combo_note) || "প্রতিটি পণ্য ৫০০ গ্রাম প্যাক",
    paidItems,
    freeItem,
    defaultVariant,
    price,
    regularPrice,
    inStock,
    homeOrder: Number(meta.combo_order ?? meta.order) || 99,
  }
}
