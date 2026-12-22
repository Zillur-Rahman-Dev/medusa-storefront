import React from "react"
import dynamic from "next/dynamic"
import { HoneyProductItem } from "@modules/products/components/honey-product-card"

// Lazy-loaded dynamic campaign section (Video Reels)
const VideoReels = dynamic(() => import("../video-reels"))

export type DynamicCollectionItem = {
  id: string
  title: string
  handle: string
  metadata?: Record<string, any> | null
  products?: HoneyProductItem[]
}

type DynamicSectionRendererProps = {
  collections?: DynamicCollectionItem[]
}

export default function DynamicSectionRenderer({
  collections = [],
}: DynamicSectionRendererProps) {
  if (!collections || collections.length === 0) return null

  const activeSections = collections
    .filter((col) => {
      const meta = col.metadata || {}
      const layout = String(meta.layout || "").toLowerCase().trim()
      if (!layout) return false
      return meta.active !== false && meta.active !== "false"
    })
    .sort((a, b) => {
      const orderA = Number(a.metadata?.order) || 99
      const orderB = Number(b.metadata?.order) || 99
      return orderA - orderB
    })

  if (activeSections.length === 0) {
    return null
  }

  return (
    <>
      {activeSections.map((col) => {
        const meta = col.metadata || {}
        const layout = String(meta.layout || "").toLowerCase().trim()
        const products = col.products || []
        const displayTitle = col.title || meta.headline

        if (layout === "video_reels") {
          return (
            <VideoReels
              key={col.id}
              title={
                displayTitle ||
                "প্রামাণ্য ভিডিও রিলস: প্রাকৃতিক মধুর ভিডিও যাত্রা"
              }
              subtitle={
                meta.subheadline ||
                "আমাদের মৌয়ালদের মধু সংগ্রহের বাস্তব ভিডিও দেখুন এবং খাঁটি হওয়ার প্রমাণ নিন"
              }
              products={products}
              metadata={meta}
            />
          )
        }

        return null
      })}
    </>
  )
}
