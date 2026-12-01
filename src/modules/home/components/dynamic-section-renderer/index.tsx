import React from "react"
import dynamic from "next/dynamic"
import { HoneyProductItem } from "@modules/products/components/honey-product-card"

// Lazy-loaded dynamic promotion and campaign components
const MixMatchBox = dynamic(() => import("../mix-match-box"))
const FlashSale = dynamic(() => import("../flash-sale"))
const FreeShippingPromotion = dynamic(() => import("../free-shipping"))
const BundleCombo = dynamic(() => import("../bundle-combo"))

// Secondary modular layouts
const SplitBanner = dynamic(() => import("../split-banner"))
const VideoReels = dynamic(() => import("../video-reels"))
const ProblemSolution = dynamic(() => import("../problem-solution"))
const HarvestJourney = dynamic(() => import("../harvest-journey"))
const PreOrderBanner = dynamic(() => import("../pre-order-banner"))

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

  // Filter collections: active if layout is specified, unless explicitly set to active: false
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
        // Collection Title from Medusa Dashboard is always the first priority
        const displayTitle = col.title || meta.headline

        switch (layout) {
          // Old collection-based combos silenced (Now controlled exclusively via Medusa Admin Promotions)
          case "mix_match_box":
          case "combo_offer":
          case "custom_combo":
          case "mix_and_match":
          case "pick_any":
          case "bxgy":
          case "buy_x_get_y":
          case "bundle_combo":
          case "package_offer":
          case "bundle":
          case "percentage_off_order":
            return null

          // Secondary modular sections
          case "video_reels":
            return (
              <VideoReels
                key={col.id}
                title={displayTitle || "প্রামাণ্য ভিডিও রিলস: প্রাকৃতিক মধুর ভিডিও যাত্রা"}
                subtitle={meta.subheadline || "আমাদের মৌয়ালদের মধু সংগ্রহের বাস্তব ভিডিও দেখুন এবং খাঁটি হওয়ার প্রমাণ নিন"}
                products={products}
                metadata={meta}
              />
            )

          case "split_banner":
            return (
              <SplitBanner
                key={col.id}
                products={products}
                bannerTitle={meta.banner_title || displayTitle}
                bannerSubtitle={meta.banner_subtitle}
                bannerBadge={meta.banner_badge}
                bannerImage={meta.banner_image}
                buttonText={meta.button_text}
                buttonHref={meta.button_href || `/collections/${col.handle}`}
              />
            )

          case "problem_solution":
            return (
              <ProblemSolution
                key={col.id}
                products={products}
                title={displayTitle}
                subtitle={meta.subheadline}
              />
            )

          case "harvest_journey":
            return (
              <HarvestJourney
                key={col.id}
                products={products}
                title={displayTitle}
                subtitle={meta.subheadline}
              />
            )

          case "pre_order_banner":
            return (
              <PreOrderBanner
                key={col.id}
                products={products}
                title={displayTitle}
                subtitle={meta.subheadline}
                harvestDate={meta.harvest_date}
                benefitBadge={meta.benefit_badge}
              />
            )

          default:
            return null
        }
      })}
    </>
  )
}
