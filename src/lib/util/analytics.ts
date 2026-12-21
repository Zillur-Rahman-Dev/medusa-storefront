"use client"

export type AnalyticsEcommerceItem = {
  item_id: string
  item_name: string
  item_variant?: string
  price: number
  quantity: number
}

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

const CURRENCY_CODE = "BDT"

function dispatchGtagEvent(
  eventName: "view_item" | "add_to_cart" | "begin_checkout" | "purchase",
  payload: Record<string, unknown>
) {
  if (typeof window === "undefined") return

  try {
    window.dataLayer = window.dataLayer || []

    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, payload)
      return
    }

    // Queue in gtag-compatible format until gtag.js / GTM finishes hydrating
    window.dataLayer.push(["event", eventName, payload])
  } catch {
    // Non-blocking: analytics must never disrupt storefront interactions
  }
}

export function trackViewItem(item: {
  id: string
  title: string
  variantTitle?: string
  price: number
}) {
  if (!item.id || !item.title) return
  const price = Math.max(0, Number(item.price) || 0)

  dispatchGtagEvent("view_item", {
    currency: CURRENCY_CODE,
    value: price,
    items: [
      {
        item_id: item.id,
        item_name: item.title,
        ...(item.variantTitle ? { item_variant: item.variantTitle } : {}),
        price,
        quantity: 1,
      },
    ],
  })
}

export function trackAddToCart(items: AnalyticsEcommerceItem[]) {
  const validItems = items.filter((it) => it.item_id && it.quantity > 0)
  if (validItems.length === 0) return

  const value = validItems.reduce(
    (sum, it) => sum + Math.max(0, Number(it.price) || 0) * it.quantity,
    0
  )

  dispatchGtagEvent("add_to_cart", {
    currency: CURRENCY_CODE,
    value,
    items: validItems,
  })
}

export function trackBeginCheckout(params: {
  value: number
  coupon?: string
  items: AnalyticsEcommerceItem[]
}) {
  if (!params.items || params.items.length === 0) return

  dispatchGtagEvent("begin_checkout", {
    currency: CURRENCY_CODE,
    value: Math.max(0, Number(params.value) || 0),
    ...(params.coupon ? { coupon: params.coupon } : {}),
    items: params.items,
  })
}

export function trackPurchase(params: {
  transactionId: string
  value: number
  shipping?: number
  coupon?: string
  items: AnalyticsEcommerceItem[]
}) {
  if (typeof window === "undefined" || !params.transactionId) return

  const dedupeKey = `ph_tracked_purchase_${params.transactionId}`
  try {
    if (window.sessionStorage.getItem(dedupeKey) === "1") {
      return
    }
    window.sessionStorage.setItem(dedupeKey, "1")
  } catch {
    // Proceed even if sessionStorage is restricted
  }

  dispatchGtagEvent("purchase", {
    transaction_id: params.transactionId,
    currency: CURRENCY_CODE,
    value: Math.max(0, Number(params.value) || 0),
    ...(typeof params.shipping === "number"
      ? { shipping: Math.max(0, params.shipping) }
      : {}),
    ...(params.coupon ? { coupon: params.coupon } : {}),
    items: params.items,
  })
}
