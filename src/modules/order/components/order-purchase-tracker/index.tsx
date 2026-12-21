"use client"

import { useEffect, useRef } from "react"
import { trackPurchase, AnalyticsEcommerceItem } from "@lib/util/analytics"

type OrderPurchaseTrackerProps = {
  orderId: string
  total: number
  shippingTotal?: number
  coupon?: string
  items: AnalyticsEcommerceItem[]
}

export default function OrderPurchaseTracker({
  orderId,
  total,
  shippingTotal,
  coupon,
  items,
}: OrderPurchaseTrackerProps) {
  const trackedRef = useRef(false)

  useEffect(() => {
    if (trackedRef.current || !orderId) return
    trackedRef.current = true
    trackPurchase({
      transactionId: orderId,
      value: total,
      shipping: shippingTotal,
      coupon,
      items,
    })
  }, [orderId, total, shippingTotal, coupon, items])

  return null
}
