import { HttpTypes, StoreCartShippingOption } from "@medusajs/types"

export const MAX_ITEM_QUANTITY = 20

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

/** Resolves a displayable thumbnail URL for a cart item from Medusa fields or known fallbacks. */
export function resolveCartItemImage(opts: {
  thumbnail?: string | null
  images?: Array<{ url?: string }> | null
  metadata?: Record<string, any> | null
  handle?: string | null
  title?: string | null
}): string | null {
  if (
    opts.thumbnail &&
    typeof opts.thumbnail === "string" &&
    (opts.thumbnail.startsWith("http") || opts.thumbnail.startsWith("/"))
  ) {
    return opts.thumbnail
  }

  if (opts.images && opts.images.length > 0 && opts.images[0]?.url) {
    return opts.images[0].url
  }

  if (opts.metadata?.thumbnail && typeof opts.metadata.thumbnail === "string") {
    return opts.metadata.thumbnail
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

export type PromoCategory = "discount" | "shipping" | "gift"

export type AppliedPromoDisplay = {
  id: string
  code: string
  label: string
  isAutomatic: boolean
  category: PromoCategory
  amount: number
}

export type ConsolidatedCartItem = {
  id: string
  lineId: string
  lineIds: string[]
  variantId?: string
  title: string
  productHandle?: string
  thumbnail?: string | null
  images?: Array<{ url?: string }> | null
  metadata?: Record<string, any> | null
  variantTitle: string
  quantity: number
  unitPrice: number
  originalUnitPrice: number
  originalTotal: number
  currentTotal: number
  savingsAmount: number
  discountPercent: number
  isFreeItem: boolean
  isOptimistic: boolean
  itemPromotions: AppliedPromoDisplay[]
  raw: HttpTypes.StoreCartLineItem
}

export type CartSummaryData = {
  totalItems: number
  subtotal: number
  compareAtSubtotal: number
  discountTotal: number
  shippingTotal: number
  payableTotal: number
  totalSavings: number
  isFreeShipping: boolean
  promotions: AppliedPromoDisplay[]
}

export type FreeShippingProgressData = {
  targetAmount: number
  currentAmount: number
  remainingAmount: number
  percentage: number
  reached: boolean
}

function classifyPromoCategory(promo: any): PromoCategory {
  const targetType = String(promo?.application_method?.target_type || promo?.type || "").toLowerCase()
  const methodType = String(promo?.application_method?.type || "").toLowerCase()
  const code = String(promo?.code || "").toLowerCase()

  if (
    targetType === "shipping_methods" ||
    methodType === "free_shipping" ||
    code.includes("ship") ||
    code.includes("free_deliv") ||
    code.includes("freedeliv")
  ) {
    return "shipping"
  }

  if (
    promo?.type === "buyget" ||
    code.includes("gift") ||
    code.includes("free") ||
    code.includes("buy")
  ) {
    return "gift"
  }

  return "discount"
}

function resolvePromoLabel(promo: any, index: number): string {
  const metaTitle = promo?.metadata?.title || promo?.metadata?.label
  if (typeof metaTitle === "string" && metaTitle.trim().length > 0) {
    return metaTitle.trim()
  }
  const code = typeof promo?.code === "string" ? promo.code.trim() : ""
  if (code) return code
  return promo?.is_automatic ? `অটো অফার ${index + 1}` : `PROMO${index + 1}`
}

/**
 * Consolidates raw Medusa cart line items by variantId, computing prices,
 * item-level savings, and matched promotion badges in one single source of truth.
 */
export function consolidateCartItems(
  cart: HttpTypes.StoreCart | null | undefined,
  variantOrder?: string[]
): ConsolidatedCartItem[] {
  const rawItems = cart?.items || []
  const cartPromotions = (cart as any)?.promotions || []
  if (rawItems.length === 0) return []

  const grouped = new Map<string, HttpTypes.StoreCartLineItem[]>()

  for (const item of rawItems) {
    if (!item || (item.quantity ?? 0) <= 0) continue
    const key = item.variant_id || item.variant?.id || item.id
    const bucket = grouped.get(key)
    if (bucket) {
      bucket.push(item)
    } else {
      grouped.set(key, [item])
    }
  }

  const consolidated: ConsolidatedCartItem[] = []

  for (const [, group] of Array.from(grouped.entries())) {
    const primary = group[0] as any
    const lineIds = group.map((g: HttpTypes.StoreCartLineItem) => g.id)
    const quantity = group.reduce(
      (sum: number, g: HttpTypes.StoreCartLineItem) => sum + (g.quantity || 0),
      0
    )
    const unitPrice = Number(primary.unit_price ?? 0)

    const isOptimistic = lineIds.every((id: string) => id.startsWith("opt_"))

    // Aggregate adjustments across merged rows of the same variant
    const adjustments: any[] = []
    for (const g of group as any[]) {
      if (Array.isArray(g.adjustments)) {
        adjustments.push(...g.adjustments)
      }
    }

    const adjAmount = adjustments.reduce((s: number, a: any) => s + Number(a?.amount || 0), 0)
    const rawOriginalTotalSum = group.reduce(
      (s: number, g: any) =>
        s +
        (typeof g.original_total === "number"
          ? g.original_total
          : Number(g.unit_price || 0) * (g.quantity || 1)),
      0
    )
    const rawTotalSum = group.reduce(
      (s: number, g: any) =>
        s +
        (typeof g.total === "number"
          ? g.total
          : Number(g.unit_price || 0) * (g.quantity || 1)),
      0
    )

    const compareAtUnit = Number(
      primary.compare_at_unit_price ||
        primary.variant?.calculated_price?.original_amount ||
        primary.metadata?.regular_price ||
        0
    )
    const rawOriginalUnit = Number(primary.original_unit_price || 0)

    let originalUnitPrice = unitPrice
    let currentUnitPrice = unitPrice
    let originalTotal = unitPrice * quantity
    let currentTotal = unitPrice * quantity

    if (!isOptimistic && rawOriginalTotalSum > rawTotalSum) {
      originalTotal = rawOriginalTotalSum
      currentTotal = rawTotalSum
      originalUnitPrice = Math.round(originalTotal / quantity)
      currentUnitPrice = Math.round(currentTotal / quantity)
    } else if (!isOptimistic && adjAmount > 0) {
      originalTotal = unitPrice * quantity
      currentTotal = Math.max(0, originalTotal - adjAmount)
      originalUnitPrice = unitPrice
      currentUnitPrice = Math.round(currentTotal / quantity)
    } else if (compareAtUnit > unitPrice) {
      originalUnitPrice = compareAtUnit
      currentUnitPrice = unitPrice
      originalTotal = compareAtUnit * quantity
      currentTotal = unitPrice * quantity
    } else if (rawOriginalUnit > unitPrice) {
      originalUnitPrice = rawOriginalUnit
      currentUnitPrice = unitPrice
      originalTotal = rawOriginalUnit * quantity
      currentTotal = unitPrice * quantity
    }

    const hasFreeAdj = adjustments.some((a) => {
      const code = String(a?.code || "").toLowerCase()
      const desc = String(a?.description || "").toLowerCase()
      return code.includes("free") || desc.includes("free") || code.includes("gift") || desc.includes("gift")
    })

    const isFreeItem =
      !isOptimistic &&
      (currentTotal === 0 ||
        currentUnitPrice === 0 ||
        hasFreeAdj ||
        Boolean(primary.metadata?.is_free))

    if (isFreeItem) {
      currentTotal = 0
      currentUnitPrice = 0
    }

    const savingsAmount = Math.max(0, originalTotal - currentTotal)
    const discountPercent =
      originalTotal > 0 && savingsAmount > 0
        ? Math.round((savingsAmount / originalTotal) * 100)
        : 0

    // Match item-level adjustments to cart promotions for 3rd-line promo tag badges
    const itemPromoMap = new Map<string, AppliedPromoDisplay>()
    for (const adj of adjustments) {
      const matchedPromo = cartPromotions.find(
        (p: any) =>
          (adj?.promotion_id && p.id === adj.promotion_id) ||
          (adj?.code && p.code && p.code.trim().toLowerCase() === adj.code.trim().toLowerCase())
      )
      const code = String(matchedPromo?.code || adj?.code || "").trim()
      const key = matchedPromo?.id || code || adj?.id
      if (!key) continue

      const existing = itemPromoMap.get(key)
      const amt = Number(adj?.amount || 0)
      if (existing) {
        existing.amount += amt
      } else {
        itemPromoMap.set(key, {
          id: matchedPromo?.id || String(key),
          code: code || "OFFER",
          label: matchedPromo
            ? resolvePromoLabel(matchedPromo, 0)
            : code || "অফার ছাড়",
          isAutomatic: Boolean(matchedPromo?.is_automatic),
          category: matchedPromo ? classifyPromoCategory(matchedPromo) : "discount",
          amount: amt,
        })
      }
    }

    const liveTitle =
      primary.variant?.product?.title || primary.product_title || primary.title || "খাঁটি প্রাকৃতিক মধু"
    const liveHandle = primary.variant?.product?.handle || primary.product_handle
    const liveImages = primary.variant?.product?.images || primary.product?.images || null
    const liveThumb = resolveCartItemImage({
      thumbnail: primary.thumbnail || primary.variant?.product?.thumbnail,
      images: liveImages,
      metadata: primary.metadata,
      handle: liveHandle,
      title: liveTitle,
    })

    consolidated.push({
      id: primary.id,
      lineId: primary.id,
      lineIds,
      variantId: primary.variant_id || primary.variant?.id,
      title: liveTitle,
      productHandle: liveHandle,
      thumbnail: liveThumb,
      images: liveImages,
      metadata: primary.metadata,
      variantTitle: primary.variant?.title || primary.subtitle || "১ কেজি",
      quantity,
      unitPrice: currentUnitPrice,
      originalUnitPrice,
      originalTotal,
      currentTotal,
      savingsAmount,
      discountPercent,
      isFreeItem,
      isOptimistic,
      itemPromotions: Array.from(itemPromoMap.values()),
      raw: primary,
    })
  }

  if (variantOrder && variantOrder.length > 0) {
    consolidated.sort((a, b) => {
      const keyA = a.variantId || a.id
      const keyB = b.variantId || b.id
      const idxA = variantOrder.indexOf(keyA)
      const idxB = variantOrder.indexOf(keyB)
      if (idxA !== -1 && idxB !== -1) return idxA - idxB
      if (idxA !== -1) return -1
      if (idxB !== -1) return 1
      const timeA = a.raw.created_at ? new Date(a.raw.created_at).getTime() : 0
      const timeB = b.raw.created_at ? new Date(b.raw.created_at).getTime() : 0
      return timeB - timeA
    })
  } else {
    consolidated.sort((a, b) => {
      const timeA = a.raw.created_at ? new Date(a.raw.created_at).getTime() : 0
      const timeB = b.raw.created_at ? new Date(b.raw.created_at).getTime() : 0
      return timeB - timeA
    })
  }

  return consolidated
}

/**
 * Single source of truth for cart totals, applied promotion pills, and total savings.
 */
export function getCartSummary(
  cart: HttpTypes.StoreCart | null | undefined,
  items: ConsolidatedCartItem[]
): CartSummaryData {
  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0)

  // Base subtotal (original unit prices before promo adjustments)
  const subtotal = items.reduce((acc, item) => acc + item.originalTotal, 0)
  const itemsNetTotal = items.reduce((acc, item) => acc + item.currentTotal, 0)
  const itemSavingsSum = items.reduce((acc, item) => acc + item.savingsAmount, 0)

  const serverDiscountTotal = Number((cart as any)?.discount_total ?? 0)
  const lineLevelPromoDiscount = Math.max(0, subtotal - itemsNetTotal)
  const discountTotal =
    serverDiscountTotal > 0 ? serverDiscountTotal : lineLevelPromoDiscount

  const rawPromotions: any[] = (cart as any)?.promotions || []
  const shippingTotal = Number((cart as any)?.shipping_total ?? 0)

  const isFreeShipping = rawPromotions.some(
    (p) => classifyPromoCategory(p) === "shipping"
  )

  const promotions: AppliedPromoDisplay[] = rawPromotions.map((promo, index) => {
    const code = String(promo?.code || `PROMO${index + 1}`).trim()
    const category = classifyPromoCategory(promo)
    const label = resolvePromoLabel(promo, index)

    // Sum adjustments on items matching this promotion
    let fromAdjustments = 0
    for (const item of items) {
      for (const matched of item.itemPromotions) {
        if (
          matched.id === promo?.id ||
          matched.code.toLowerCase() === code.toLowerCase()
        ) {
          fromAdjustments += matched.amount
        }
      }
    }

    let amount = fromAdjustments
    if (amount === 0 && promo?.application_method && discountTotal > 0) {
      const m = promo.application_method
      const val = Number(m.value || 0)
      if (m.type === "percentage") {
        amount = Math.round((subtotal * val) / 100)
      } else if (m.type === "fixed") {
        amount = val
      }
    }

    return {
      id: promo?.id || code || String(index),
      code,
      label,
      isAutomatic: Boolean(promo?.is_automatic),
      category,
      amount,
    }
  })

  // Balance promo amounts when total discount is known and individual amounts didn't come from adjustments
  if (discountTotal > 0 && promotions.length > 0) {
    const sum = promotions.reduce((s, p) => s + p.amount, 0)
    if (sum === 0 && promotions.length === 1) {
      promotions[0].amount = discountTotal
    } else if (sum > 0 && sum !== discountTotal) {
      const nonShipping = promotions.filter((p) => p.category !== "shipping")
      const target = nonShipping[nonShipping.length - 1] || promotions[promotions.length - 1]
      target.amount = Math.max(0, target.amount + (discountTotal - sum))
    }
  }

  // Compare-at savings not already counted inside server discount_total
  let compareAtSavings = 0
  for (const item of items) {
    const compareAt = Number(
      (item.raw as any)?.compare_at_unit_price ||
        (item.raw as any)?.variant?.calculated_price?.original_amount ||
        (item.raw as any)?.metadata?.regular_price ||
        0
    )
    if (compareAt > item.originalUnitPrice) {
      compareAtSavings += (compareAt - item.originalUnitPrice) * item.quantity
    }
  }

  const totalSavings = Math.max(itemSavingsSum, discountTotal) + compareAtSavings
  const payableTotal = Math.max(0, subtotal - discountTotal + shippingTotal)

  return {
    totalItems,
    subtotal,
    compareAtSubtotal: subtotal + compareAtSavings,
    discountTotal,
    shippingTotal,
    payableTotal,
    totalSavings,
    isFreeShipping,
    promotions,
  }
}

/**
 * Computes Free Delivery Progress Bar data dynamically from Medusa shippingOptions
 * or an active free-shipping promotion on the cart.
 */
export function getFreeShippingProgress(
  cart: HttpTypes.StoreCart | null | undefined,
  shippingOptions: StoreCartShippingOption[] = [],
  currentSubtotal?: number
): FreeShippingProgressData | null {
  if (!cart && currentSubtotal === undefined) return null

  const subtotal =
    typeof currentSubtotal === "number"
      ? currentSubtotal
      : Number((cart as any)?.item_total ?? (cart as any)?.subtotal ?? 0)

  const hasFreeShippingPromo = ((cart as any)?.promotions || []).some(
    (p: any) => classifyPromoCategory(p) === "shipping"
  )

  for (const opt of shippingOptions) {
    const prices = (opt as any)?.prices || []
    for (const price of prices) {
      if (price?.amount !== 0) continue
      const rule = (price?.price_rules || []).find(
        (pr: any) => pr.attribute === "item_total"
      )
      if (!rule) continue
      const targetAmount = parseFloat(rule.value)
      if (isNaN(targetAmount) || targetAmount <= 0) continue

      const reached =
        hasFreeShippingPromo ||
        (rule.operator === "gt"
          ? subtotal > targetAmount
          : subtotal >= targetAmount)
      const remainingAmount = reached
        ? 0
        : Math.max(0, rule.operator === "gt" ? targetAmount + 1 - subtotal : targetAmount - subtotal)
      const percentage = Math.min(100, Math.max(0, Math.round((subtotal / targetAmount) * 100)))

      return {
        targetAmount,
        currentAmount: subtotal,
        remainingAmount,
        percentage,
        reached,
      }
    }
  }

  return null
}
