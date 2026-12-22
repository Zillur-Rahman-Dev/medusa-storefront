import { Metadata } from "next"
import React from "react"

import Hero from "@modules/home/components/hero"
import FeaturedCategories from "@modules/home/components/featured-categories"
import TrustBadges from "@modules/home/components/trust-badges"
import Testimonials from "@modules/home/components/testimonials"
import FAQ from "@modules/home/components/faq"
import DynamicSectionRenderer, {
  DynamicCollectionItem,
} from "@modules/home/components/dynamic-section-renderer"
import DynamicProductSections, {
  DynamicProductSectionItem,
  renderDynamicProductSection,
} from "@modules/home/components/dynamic-product-sections"
import BundleCombo from "@modules/home/components/bundle-combo"
import CustomCombo from "@modules/home/components/custom-combo"
import BuyXGetY from "@modules/home/components/buy-x-get-y"

import { listProducts } from "@lib/data/products"
import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { listPromotions, StorePromotion } from "@lib/data/promotions"
import { mapMedusaProductToHoneyItem } from "@lib/util/honey-product"
import {
  classifyComboPromotion,
  ComboKind,
  PromotionScheduleInfo,
  extractPromoTargetProductIds,
  getComboSelectionCount,
  resolveFreeShippingCoverage,
  resolvePromotionSchedule,
  resolveRuleProducts,
  toBengaliDigits,
} from "@lib/util/combo-helpers"
import { HoneyProductItem } from "@modules/products/components/honey-product-card"

export const metadata: Metadata = {
  title: "PURE HONEY • সুন্দরবন ও গ্রামবাংলার খাঁটি প্রাকৃতিক মধুর সমাহার",
  description:
    "সুন্দরবনের খলিশা, সরিষা, কালোজিরা, লিচু, ধনে, কুসুম, বরই-বাবলা ও পাহাড়ি বুনো মৌচাকের ১০০% খাঁটি কাঁচা মধু। ল্যাব টেস্টেড ও কোনো চিনি ছাড়া শতভাগ প্রাকৃতিক।",
}

// Revalidate Home page every 5 minutes (ISR) to align with Cloudflare catalog cache
export const revalidate = 300

export async function generateStaticParams() {
  return [{ countryCode: "bd" }]
}

const CONFIG_COLLECTION_HANDLES = new Set([
  "home-settings",
  "home-layout",
  "site-settings",
  "site-config",
])

const PRODUCT_LAYOUTS = new Set(["product_slider", "product_grid"])

function parseMetaBoolean(val: unknown): boolean {
  return val === true || String(val).toLowerCase().trim() === "true"
}

function normalizeSectionKey(val: unknown): string {
  return String(val || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_")
}

const DEFAULT_HOME_SECTIONS = [
  "hero",
  "categories",
  "combo_offer",
  "custom_combo",
  "buy_x_get_y",
  "campaigns",
  "product_sliders",
  "trust_badges",
  "product_grids",
  "testimonials",
  "faq",
]

const SECTION_ALIASES: Record<string, string> = {
  reviews: "testimonials",
  review: "testimonials",
  dynamic_campaigns: "campaigns",
  dynamic_sections: "campaigns",
  dynamic_products: "product_sections",
  product_slider: "product_sliders",
  product_grid: "product_grids",
  natural_honey: "featured_honey",
  bundle_combo: "combo_offer",
  combo: "combo_offer",
  mix_and_match: "custom_combo",
  pick_any: "custom_combo",
  buyx_gety: "buy_x_get_y",
  bxgy: "buy_x_get_y",
  buy_get: "buy_x_get_y",
  all_honey: "product_grids",
  all_products: "product_grids",
  products: "product_grids",
}

function parseHomeSectionsOrder(rawValue?: unknown): string[] {
  if (!rawValue || typeof rawValue !== "string") return DEFAULT_HOME_SECTIONS
  const tokens = rawValue
    .split(/[,\n]+/)
    .map((s) => s.trim().toLowerCase().replace(/[\s-]+/g, "_"))
    .filter(Boolean)
    .map((key) => SECTION_ALIASES[key] || key)

  const unique: string[] = []
  for (const key of tokens) {
    if (!unique.includes(key)) unique.push(key)
  }

  return unique.length > 0 ? unique : DEFAULT_HOME_SECTIONS
}

type ResolvedComboProps = {
  id: string
  products: HoneyProductItem[]
  buyItems: HoneyProductItem[]
  rewardItems: HoneyProductItem[]
  buyQuantity: number
  getQuantity: number
  title?: string
  subtitle?: string
  discountBadge?: string
  comboPrice?: number
  originalPrice?: number
  freeGiftNote?: string
  promoCode?: string
  isAutomatic: boolean
  discountType: "percentage" | "fixed"
  discountValue: number
  boxSize: number
  order: number
  schedule: PromotionScheduleInfo
}

function resolvePromotionSectionData(
  promo: StorePromotion,
  allHoneyItems: HoneyProductItem[],
  allRawProducts: Array<any>,
  kind: ComboKind
): ResolvedComboProps {
  const meta = (promo.metadata || {}) as Record<string, any>
  const targetIds = extractPromoTargetProductIds(promo)
  const boxSize = getComboSelectionCount(promo)
  const buyQuantity = Math.max(
    1,
    Number(promo.application_method?.buy_rules_min_quantity || 2)
  )
  const getQuantity = Math.max(
    1,
    Number(promo.application_method?.apply_to_quantity || 1)
  )

  const discountType: "percentage" | "fixed" =
    promo.application_method?.type === "fixed" ? "fixed" : "percentage"
  const discountValue = Number(promo.application_method?.value || 0)
  const freeGiftNote =
    meta.free_gift_note && String(meta.free_gift_note).trim().length > 0
      ? String(meta.free_gift_note).trim()
      : undefined

  if (kind === "buy_x_get_y") {
    const resolvedBuy = resolveRuleProducts(
      promo.application_method?.buy_rules,
      allRawProducts,
      allHoneyItems
    )
    const resolvedTarget = resolveRuleProducts(
      promo.application_method?.target_rules,
      allRawProducts,
      allHoneyItems,
      meta.product_ids
    )

    const buyItems = resolvedBuy.length > 0 ? resolvedBuy : allHoneyItems
    const rewardItems =
      resolvedTarget.length > 0
        ? resolvedTarget
        : buyItems.length > 0
        ? [buyItems[buyItems.length - 1]]
        : []

    return {
      id: promo.id,
      products: buyItems,
      buyItems,
      rewardItems,
      buyQuantity,
      getQuantity,
      title:
        (meta.headline && String(meta.headline).trim()) ||
        (meta.title && String(meta.title).trim()) ||
        promo.campaign?.name ||
        undefined,
      subtitle:
        (meta.subheadline && String(meta.subheadline).trim()) ||
        (meta.subtitle && String(meta.subtitle).trim()) ||
        undefined,
      discountBadge:
        meta.discount_badge && String(meta.discount_badge).trim().length > 0
          ? String(meta.discount_badge).trim()
          : undefined,
      freeGiftNote,
      promoCode: promo.code,
      isAutomatic: Boolean(promo.is_automatic),
      discountType,
      discountValue: promo.application_method?.value ?? 100,
      boxSize: buyQuantity + getQuantity,
      order: Number(meta.order ?? 99),
      schedule: resolvePromotionSchedule(promo),
    }
  }

  let matchedProducts: HoneyProductItem[] = []
  if (targetIds.length > 0) {
    matchedProducts = targetIds
      .map((id) => allHoneyItems.find((p) => p.id === id))
      .filter((p): p is HoneyProductItem => Boolean(p))
  } else {
    matchedProducts = resolveRuleProducts(
      promo.application_method?.target_rules,
      allRawProducts,
      allHoneyItems,
      meta.product_ids
    )
  }

  if (kind === "combo_offer") {
    if (matchedProducts.length < 3 && allHoneyItems.length >= 3) {
      const remaining = allHoneyItems.filter(
        (p) => !matchedProducts.some((cp) => cp.id === p.id)
      )
      matchedProducts = [...matchedProducts, ...remaining].slice(0, 3)
    }
  } else if (matchedProducts.length === 0) {
    matchedProducts = allHoneyItems
  }

  const title =
    (meta.headline && String(meta.headline).trim()) ||
    (meta.title && String(meta.title).trim()) ||
    promo.campaign?.name ||
    (kind === "custom_combo"
      ? `পছন্দমতো ${toBengaliDigits(boxSize)}টি মধু কম্বো প্যাকেজ`
      : "ফ্যামিলি মেগা কম্বো প্যাকেজ")

  const explicitSubtitle =
    (meta.subheadline && String(meta.subheadline).trim()) ||
    (meta.subtitle && String(meta.subtitle).trim()) ||
    ""

  const autoSubtitle =
    kind === "custom_combo" && discountValue > 0
      ? discountType === "fixed"
        ? `যেকোনো ${toBengaliDigits(boxSize)}টি মধু বেছে নিলেই ৳${toBengaliDigits(discountValue)} স্পেশাল ছাড়`
        : `যেকোনো ${toBengaliDigits(boxSize)}টি মধু বেছে নিলেই ${toBengaliDigits(discountValue)}% স্পেশাল ছাড়`
      : undefined

  const subtitle = explicitSubtitle.length > 0 ? explicitSubtitle : autoSubtitle

  let discountBadge: string | undefined
  if (meta.discount_badge !== undefined) {
    discountBadge =
      meta.discount_badge && String(meta.discount_badge).trim().length > 0
        ? String(meta.discount_badge).trim()
        : undefined
  } else if (discountValue > 0) {
    discountBadge =
      discountType === "percentage"
        ? `🎁 ${toBengaliDigits(discountValue)}% স্পেশাল সাশ্রয়`
        : `🎁 ৳${toBengaliDigits(discountValue)} স্পেশাল সাশ্রয়`
  }

  return {
    id: promo.id,
    products: matchedProducts,
    buyItems: matchedProducts,
    rewardItems: [],
    buyQuantity,
    getQuantity,
    title,
    subtitle,
    discountBadge,
    comboPrice: meta.combo_price ? Number(meta.combo_price) : undefined,
    originalPrice: meta.original_price ? Number(meta.original_price) : undefined,
    freeGiftNote,
    promoCode: promo.code,
    isAutomatic: Boolean(promo.is_automatic),
    discountType,
    discountValue,
    boxSize,
    order: Number(meta.order ?? 99),
    schedule: resolvePromotionSchedule(promo),
  }
}

export default async function Home() {
  let allHoneyItems: HoneyProductItem[] = []
  let liveCategories: any[] = []
  let liveCollections: any[] = []
  let livePromotions: StorePromotion[] = []
  let dynamicCollections: DynamicCollectionItem[] = []
  let dynamicProductSections: DynamicProductSectionItem[] = []

  const comboOfferSections: ResolvedComboProps[] = []
  const customComboSections: ResolvedComboProps[] = []
  const buyXGetYSections: ResolvedComboProps[] = []
  let freeShippingCoverage = {
    hasGlobalFreeShipping: false,
    productIds: [] as string[],
  }

  try {
    const [productsRes, categoriesRes, collectionsRes, promotionsRes] =
      await Promise.allSettled([
        listProducts({
          countryCode: "bd",
          queryParams: {
            limit: 100,
            fields:
              "*categories,*collection,*type,*thumbnail,*images,*variants,*variants.calculated_price,+metadata",
          },
        }),
        listCategories(),
        listCollections({ limit: "50", fields: "*products,+metadata" }),
        listPromotions(),
      ])

    if (categoriesRes.status === "fulfilled" && categoriesRes.value) {
      liveCategories = categoriesRes.value
    }

    if (
      collectionsRes.status === "fulfilled" &&
      collectionsRes.value?.collections
    ) {
      liveCollections = collectionsRes.value.collections
    }

    if (
      promotionsRes.status === "fulfilled" &&
      promotionsRes.value?.promotions
    ) {
      livePromotions = promotionsRes.value.promotions
    }

    const allRawProducts =
      productsRes.status === "fulfilled" && productsRes.value?.response?.products
        ? productsRes.value.response.products
        : []

    if (allRawProducts && allRawProducts.length > 0) {
      allHoneyItems = allRawProducts.map((p) => mapMedusaProductToHoneyItem(p))

      // Dynamic Collections: separate Product Slider / Grid layouts from Campaign layouts (video_reels, split_banner, etc.)
      if (liveCollections && liveCollections.length > 0) {
        const nonConfigCollections = liveCollections.filter(
          (col) =>
            !CONFIG_COLLECTION_HANDLES.has(
              String(col.handle || "").toLowerCase()
            )
        )

        dynamicProductSections = nonConfigCollections
          .filter((col) => {
            const meta = (col.metadata || {}) as Record<string, any>
            const layout = String(meta.layout || "").toLowerCase().trim()
            if (!PRODUCT_LAYOUTS.has(layout)) return false
            return meta.active !== false && meta.active !== "false"
          })
          .map((col) => {
            const meta = (col.metadata || {}) as Record<string, any>
            const layout = String(meta.layout || "").toLowerCase().trim() as
              | "product_slider"
              | "product_grid"
            const colBadge =
              typeof meta.badge === "string" && meta.badge.trim().length > 0
                ? meta.badge.trim()
                : undefined
            const colRaw = allRawProducts.filter(
              (p) =>
                p.collection?.id === col.id ||
                p.collection?.handle === col.handle
            )
            const mappedColProducts = colRaw.map((p) =>
              mapMedusaProductToHoneyItem(p, colBadge)
            )
            const sourceMode = String(meta.source || "").toLowerCase().trim()
            const useAllProducts =
              layout === "product_grid" &&
              (sourceMode === "all_products" ||
                sourceMode === "all" ||
                sourceMode === "store")
            const resolvedProducts = useAllProducts
              ? allHoneyItems
              : mappedColProducts
            const rawSubtitle =
              meta.subheadline || meta.eyebrow || meta.tagline || ""
            const subtitle =
              typeof rawSubtitle === "string" && rawSubtitle.trim().length > 0
                ? rawSubtitle.trim()
                : undefined
            const description =
              typeof meta.description === "string" &&
              meta.description.trim().length > 0
                ? meta.description.trim()
                : undefined
            const viewAllHref =
              typeof meta.view_all_href === "string" &&
              meta.view_all_href.trim().length > 0
                ? meta.view_all_href.trim()
                : useAllProducts
                ? "/store"
                : `/collections/${col.handle}`

            return {
              id: col.id,
              title:
                col.title ||
                (typeof meta.headline === "string" ? meta.headline : "") ||
                col.handle,
              handle: col.handle,
              layout,
              subtitle,
              description,
              viewAllHref,
              autoSlide: parseMetaBoolean(meta.auto_slide ?? meta.autoslide),
              autoSlideIntervalMs: Number(meta.auto_slide_interval) || 3500,
              maxItems: Number(meta.max_items) || undefined,
              order: Number(meta.order) || 99,
              products: resolvedProducts,
            }
          })
          .filter((section) => section.products.length > 0)
          .sort((a, b) => a.order - b.order)

        dynamicCollections = nonConfigCollections
          .filter((col) => {
            const layout = String(col.metadata?.layout || "")
              .toLowerCase()
              .trim()
            return !PRODUCT_LAYOUTS.has(layout)
          })
          .map((col) => {
            const colRaw = allRawProducts.filter(
              (p) =>
                p.collection?.id === col.id ||
                p.collection?.handle === col.handle
            )
            const colProducts = colRaw.map((p) =>
              mapMedusaProductToHoneyItem(p)
            )
            return {
              id: col.id,
              title: col.title,
              handle: col.handle,
              metadata: col.metadata,
              products:
                colProducts.length > 0 ? colProducts : allHoneyItems.slice(0, 4),
            }
          })
      }

      // Dynamic Promotion Combos ('combo_offer', 'custom_combo', and 'buy_x_get_y')
      if (livePromotions && livePromotions.length > 0) {
        freeShippingCoverage = resolveFreeShippingCoverage(
          livePromotions,
          allRawProducts
        )

        for (const promo of livePromotions) {
          const kind = classifyComboPromotion(promo)
          if (!kind) continue
          const resolved = resolvePromotionSectionData(
            promo,
            allHoneyItems,
            allRawProducts,
            kind
          )
          if (resolved.products.length === 0) continue
          if (resolved.schedule.status === "expired") continue

          if (kind === "buy_x_get_y") {
            buyXGetYSections.push(resolved)
          } else if (kind === "custom_combo") {
            customComboSections.push(resolved)
          } else {
            comboOfferSections.push(resolved)
          }
        }
        comboOfferSections.sort((a, b) => a.order - b.order)
        customComboSections.sort((a, b) => a.order - b.order)
        buyXGetYSections.sort((a, b) => a.order - b.order)
      }
    }
  } catch (err) {
    console.error("Failed to fetch live home products from Medusa backend:", err)
  }

  // Section Title for Categories (Handled from category metadata if provided)
  let categorySectionTitle = "জনপ্রিয় ক্যাটাগরি"
  const catWithSectionTitle = liveCategories.find(
    (c) =>
      c.metadata?.section_title ||
      c.metadata?.categories_title ||
      c.metadata?.category_section_title
  )
  if (catWithSectionTitle?.metadata) {
    const metaTitle =
      catWithSectionTitle.metadata.section_title ||
      catWithSectionTitle.metadata.categories_title ||
      catWithSectionTitle.metadata.category_section_title
    if (metaTitle && String(metaTitle).trim().length > 0) {
      categorySectionTitle = String(metaTitle).trim()
    }
  }

  // Resolve dynamic Homepage Section Order from Medusa Metadata (`Key: home_sections`)
  const configCollection =
    liveCollections.find((col) =>
      CONFIG_COLLECTION_HANDLES.has(String(col.handle || "").toLowerCase())
    ) ||
    liveCollections.find(
      (col) =>
        col.metadata?.home_sections ||
        col.metadata?.homepage_order ||
        col.metadata?.section_layout
    )
  const configCategory = liveCategories.find(
    (c) =>
      c.metadata?.home_sections ||
      c.metadata?.homepage_order ||
      c.metadata?.section_layout
  )
  const rawHomeSections =
    configCollection?.metadata?.home_sections ??
    configCollection?.metadata?.homepage_order ??
    configCollection?.metadata?.section_layout ??
    configCategory?.metadata?.home_sections ??
    configCategory?.metadata?.homepage_order ??
    configCategory?.metadata?.section_layout

  const orderedSections = parseHomeSectionsOrder(rawHomeSections)

  const dynamicByKey = new Map<string, DynamicProductSectionItem>()
  for (const dynSec of dynamicProductSections) {
    const handleKey = normalizeSectionKey(dynSec.handle)
    const titleKey = normalizeSectionKey(dynSec.title)
    if (handleKey) dynamicByKey.set(handleKey, dynSec)
    if (titleKey && !dynamicByKey.has(titleKey)) {
      dynamicByKey.set(titleKey, dynSec)
    }
  }
  const renderedDynamicIds = new Set<string>()

  const renderPendingByLayout = (
    key: string,
    layoutFilter?: "product_slider" | "product_grid"
  ) => {
    const pending = dynamicProductSections.filter(
      (s) =>
        !renderedDynamicIds.has(s.id) &&
        (!layoutFilter || s.layout === layoutFilter)
    )
    if (pending.length === 0) return null
    for (const s of pending) {
      renderedDynamicIds.add(s.id)
    }
    return <DynamicProductSections key={key} sections={pending} />
  }

  const sectionRenderers: Record<string, () => React.ReactNode> = {
    hero: () => <Hero key="section-hero" />,
    categories: () => (
      <FeaturedCategories
        key="section-categories"
        categories={liveCategories}
        title={categorySectionTitle}
      />
    ),
    combo_offer: () =>
      comboOfferSections.length > 0 ? (
        <React.Fragment key="section-combo-offer">
          {comboOfferSections.map((bundle) => (
            <BundleCombo
              key={bundle.id}
              products={bundle.products}
              title={bundle.title}
              subtitle={bundle.subtitle}
              discountBadge={bundle.discountBadge}
              comboPrice={bundle.comboPrice}
              originalPrice={bundle.originalPrice}
              freeGiftNote={bundle.freeGiftNote}
              promoCode={bundle.promoCode}
              isAutomatic={bundle.isAutomatic}
              discountType={bundle.discountType}
              discountValue={bundle.discountValue}
            />
          ))}
        </React.Fragment>
      ) : null,
    custom_combo: () =>
      customComboSections.length > 0 ? (
        <React.Fragment key="section-custom-combo">
          {customComboSections.map((custom) => (
            <CustomCombo
              key={custom.id}
              products={custom.products}
              title={custom.title}
              subtitle={custom.subtitle}
              discountBadge={custom.discountBadge}
              freeGiftNote={custom.freeGiftNote}
              boxSize={custom.boxSize}
              discountType={custom.discountType}
              discountValue={custom.discountValue}
              promoCode={custom.promoCode}
              isAutomatic={custom.isAutomatic}
            />
          ))}
        </React.Fragment>
      ) : null,
    buy_x_get_y: () =>
      buyXGetYSections.length > 0 ? (
        <React.Fragment key="section-buy-x-get-y">
          {buyXGetYSections.map((bxgy) => (
            <BuyXGetY
              key={bxgy.id}
              buyItems={bxgy.buyItems}
              rewardItems={bxgy.rewardItems}
              buyQuantity={bxgy.buyQuantity}
              getQuantity={bxgy.getQuantity}
              discountType={bxgy.discountType}
              discountValue={bxgy.discountValue}
              title={bxgy.title}
              subtitle={bxgy.subtitle}
              discountBadge={bxgy.discountBadge}
              freeGiftNote={bxgy.freeGiftNote}
              promoCode={bxgy.promoCode}
              isAutomatic={bxgy.isAutomatic}
              schedule={bxgy.schedule}
              freeShippingProductIds={freeShippingCoverage.productIds}
              hasGlobalFreeShipping={freeShippingCoverage.hasGlobalFreeShipping}
            />
          ))}
        </React.Fragment>
      ) : null,
    campaigns: () => (
      <DynamicSectionRenderer
        key="section-campaigns"
        collections={dynamicCollections}
      />
    ),
    trust_badges: () => <TrustBadges key="section-trust-badges" />,
    product_sliders: () =>
      renderPendingByLayout("section-product-sliders", "product_slider"),
    product_grids: () =>
      renderPendingByLayout("section-product-grids", "product_grid"),
    product_sections: () => renderPendingByLayout("section-product-sections"),
    testimonials: () => <Testimonials key="section-testimonials" />,
    faq: () => <FAQ key="section-faq" />,
  }

  return (
    <>
      {orderedSections.map((sectionKey) => {
        const render = sectionRenderers[sectionKey]
        if (render) return render()
        const dynSection = dynamicByKey.get(sectionKey)
        if (dynSection && !renderedDynamicIds.has(dynSection.id)) {
          renderedDynamicIds.add(dynSection.id)
          return renderDynamicProductSection(dynSection)
        }
        return null
      })}
    </>
  )
}
