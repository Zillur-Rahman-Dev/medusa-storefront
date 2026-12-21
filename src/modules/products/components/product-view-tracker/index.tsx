"use client"

import { useEffect, useRef } from "react"
import { trackViewItem } from "@lib/util/analytics"

type ProductViewTrackerProps = {
  id: string
  title: string
  variantTitle?: string
  price: number
}

export default function ProductViewTracker(props: ProductViewTrackerProps) {
  const trackedIdRef = useRef<string | null>(null)

  useEffect(() => {
    if (!props.id || trackedIdRef.current === props.id) return
    trackedIdRef.current = props.id
    trackViewItem(props)
  }, [props])

  return null
}
