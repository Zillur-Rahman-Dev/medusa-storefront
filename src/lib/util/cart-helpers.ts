import { HttpTypes, StoreCartShippingOption } from "@medusajs/types"
import {
  KNOWN_HONEY_IMAGES,
  resolveHoneyProductImage,
} from "@lib/util/media-helpers"
import type { LocalCartItem } from "@lib/store/cart-store"

export { KNOWN_HONEY_IMAGES }
export const MAX_ITEM_QUANTITY = 20

/** Resolves a displayable thumbnail URL for a cart item from Medusa fields or known fallbacks. */
export function resolveCartItemImage(opts: {
  thumbnail?: string | null
  images?: Array<{ url?: string }> | null
  metadata?: Record<string, any> | null
  handle?: string | null
  title?: string | null
}): string | null {
  return resolveHoneyProductImage(opts)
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
  inStock?: boolean
  manageInventory?: boolean
  inventoryQuantity?: number | null
  allowBackorder?: boolean
  itemPromotions: AppliedPromoDisplay[]
  raw: HttpTypes.StoreCartLineItem
}

export type CartSummaryData = {
  totalItems: number
  subtotal: number
  compareAtSavings: number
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
    // Base selling total (before cart/promo adjustments, using Medusa unit_price)
    const sellingTotal =
      !isOptimistic && rawOriginalTotalSum > 0
        ? rawOriginalTotalSum
        : unitPrice * quantity
    // Regular/MRP total (only higher if product has a compare_at regular price > unit_price)
    const regularUnit =
      compareAtUnit > unitPrice
        ? compareAtUnit
        : rawOriginalUnit > unitPrice
        ? rawOriginalUnit
        : unitPrice
    const originalTotal = regularUnit * quantity
    let currentTotal = sellingTotal

    if (!isOptimistic && rawOriginalTotalSum > rawTotalSum) {
      currentTotal = rawTotalSum
      originalUnitPrice = regularUnit
      currentUnitPrice = Math.round(currentTotal / quantity)
    } else if (!isOptimistic && adjAmount > 0) {
      currentTotal = Math.max(0, sellingTotal - adjAmount)
      originalUnitPrice = regularUnit
      currentUnitPrice = Math.round(currentTotal / quantity)
    } else {
      originalUnitPrice = regularUnit
      currentUnitPrice = unitPrice
      currentTotal = sellingTotal
    }

    const isFreeItem =
      !isOptimistic &&
      (currentTotal === 0 ||
        currentUnitPrice === 0 ||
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
      inStock: true,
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

  // Real selling subtotal (sum of Medusa unit_price * quantity before promo adjustments)
  const subtotal = items.reduce((acc, item) => {
    const rawUnit = Number((item.raw as any)?.unit_price ?? item.unitPrice ?? 0)
    return acc + rawUnit * item.quantity
  }, 0)

  const itemsNetTotal = items.reduce((acc, item) => acc + item.currentTotal, 0)
  const lineLevelPromoDiscount = Math.max(0, subtotal - itemsNetTotal)

  const serverDiscountTotal = Number((cart as any)?.discount_total ?? 0)
  const discountTotal =
    serverDiscountTotal > 0 ? serverDiscountTotal : lineLevelPromoDiscount

  const rawPromotions: any[] = (cart as any)?.promotions || []
  const shippingMethodsArr: any[] = Array.isArray((cart as any)?.shipping_methods)
    ? (cart as any).shipping_methods
    : []
  const lastShippingMethod =
    shippingMethodsArr.length > 0
      ? shippingMethodsArr[shippingMethodsArr.length - 1]
      : null
  const shippingTotal =
    typeof (cart as any)?.shipping_total === "number" && (cart as any).shipping_total >= 0
      ? Number((cart as any).shipping_total)
      : Number(lastShippingMethod?.amount ?? 0)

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

  // Regular-price vs sale-price savings (computed once, never added to subtotal/payableTotal)
  let compareAtSavings = 0
  for (const item of items) {
    const rawUnit = Number((item.raw as any)?.unit_price ?? item.unitPrice ?? 0)
    if (item.originalUnitPrice > rawUnit) {
      compareAtSavings += (item.originalUnitPrice - rawUnit) * item.quantity
    }
  }

  const totalSavings = discountTotal + compareAtSavings
  const payableTotal = Math.max(0, subtotal - discountTotal + shippingTotal)

  return {
    totalItems,
    subtotal,
    compareAtSavings,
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

/**
 * Builds Cart Drawer & Cart Page view state purely from local Zustand items + Cloudflare catalog data.
 * No promotions are calculated or shown here; all promotions run exclusively on server Checkout.
 */
export function buildLocalCartView(
  localItems: LocalCartItem[],
  variantOrder?: string[]
): {
  items: ConsolidatedCartItem[]
  summary: CartSummaryData
  hasStockIssues: boolean
} {
  if (!localItems || localItems.length === 0) {
    return {
      items: [],
      summary: {
        totalItems: 0,
        subtotal: 0,
        compareAtSavings: 0,
        discountTotal: 0,
        shippingTotal: 0,
        payableTotal: 0,
        totalSavings: 0,
        isFreeShipping: false,
        promotions: [],
      },
      hasStockIssues: false,
    }
  }

  let totalItems = 0
  let subtotal = 0
  let compareAtSavings = 0
  let hasStockIssues = false

  const items: ConsolidatedCartItem[] = localItems.map((it) => {
    const qty = Math.max(1, it.quantity || 1)
    const unitPrice = Math.max(0, Number(it.price || 0))
    const regularUnit =
      typeof it.originalPrice === "number" && it.originalPrice > unitPrice
        ? it.originalPrice
        : unitPrice
    const originalTotal = regularUnit * qty
    const currentTotal = unitPrice * qty
    const savingsAmount = Math.max(0, originalTotal - currentTotal)
    const discountPercent =
      originalTotal > 0 && savingsAmount > 0
        ? Math.round((savingsAmount / originalTotal) * 100)
        : 0

    const isOutOfStock = it.inStock === false
    const exceedsStock =
      Boolean(it.manageInventory) &&
      !it.allowBackorder &&
      typeof it.inventoryQuantity === "number" &&
      qty > it.inventoryQuantity
    if (isOutOfStock || exceedsStock) {
      hasStockIssues = true
    }

    totalItems += qty
    subtotal += currentTotal
    compareAtSavings += savingsAmount

    const thumb = resolveCartItemImage({
      thumbnail: it.thumbnail,
      handle: it.handle,
      title: it.title,
    })

    return {
      id: it.variantId,
      lineId: it.variantId,
      lineIds: [it.variantId],
      variantId: it.variantId,
      title: it.title || "খাঁটি প্রাকৃতিক মধু",
      productHandle: it.handle,
      thumbnail: thumb,
      images: null,
      metadata: null,
      variantTitle: it.variantTitle || "১ কেজি",
      quantity: qty,
      unitPrice,
      originalUnitPrice: regularUnit,
      originalTotal,
      currentTotal,
      savingsAmount,
      discountPercent,
      isFreeItem: false,
      isOptimistic: false,
      inStock: !isOutOfStock,
      manageInventory: it.manageInventory,
      inventoryQuantity: it.inventoryQuantity,
      allowBackorder: it.allowBackorder,
      itemPromotions: [],
      raw: {
        id: it.variantId,
        variant_id: it.variantId,
        title: it.title,
        subtitle: it.variantTitle,
        quantity: qty,
        unit_price: unitPrice,
        compare_at_unit_price: regularUnit > unitPrice ? regularUnit : null,
        original_total: originalTotal,
        total: currentTotal,
      } as unknown as HttpTypes.StoreCartLineItem,
    }
  })

  if (variantOrder && variantOrder.length > 0) {
    items.sort((a, b) => {
      const idxA = variantOrder.indexOf(a.variantId || a.id)
      const idxB = variantOrder.indexOf(b.variantId || b.id)
      if (idxA !== -1 && idxB !== -1) return idxA - idxB
      if (idxA !== -1) return -1
      if (idxB !== -1) return 1
      return 0
    })
  }

  return {
    items,
    summary: {
      totalItems,
      subtotal,
      compareAtSavings,
      discountTotal: 0,
      shippingTotal: 0,
      payableTotal: subtotal,
      totalSavings: compareAtSavings,
      isFreeShipping: false,
      promotions: [],
    },
    hasStockIssues,
  }
}
