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
import ProductComboShowcase from "@modules/products/components/product-combo-showcase"
import { resolveProductComboShowcase } from "@modules/products/components/product-combo-showcase/combo-config"

import { listProducts } from "@lib/data/products"
import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { mapMedusaProductToHoneyItem } from "@lib/util/honey-product"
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
  "combo_showcase",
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
  combo: "combo_showcase",
  combo_offer: "combo_showcase",
  combo_offers: "combo_showcase",
  combo_section: "combo_showcase",
  buy_x_get_y: "combo_showcase",
  bxgy: "combo_showcase",
  free_gift_combo: "combo_showcase",
  dynamic_campaigns: "campaigns",
  dynamic_sections: "campaigns",
  dynamic_products: "product_sections",
  product_slider: "product_sliders",
  product_grid: "product_grids",
  natural_honey: "featured_honey",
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

export default async function Home() {
  let allHoneyItems: HoneyProductItem[] = []
  let comboProducts: any[] = []
  let liveCategories: any[] = []
  let liveCollections: any[] = []
  let dynamicCollections: DynamicCollectionItem[] = []
  let dynamicProductSections: DynamicProductSectionItem[] = []

  try {
    const [productsRes, categoriesRes, collectionsRes] =
      await Promise.allSettled([
        listProducts({
          countryCode: "bd",
          queryParams: {
            limit: 100,
            fields:
              "*categories,*collection,*type,*thumbnail,*images,*variants,*variants.calculated_price,+variants.inventory_quantity,+variants.thumbnail,*variants.images,+metadata",
          },
        }),
        listCategories(),
        listCollections({ limit: "50", fields: "*products,+metadata" }),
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

    const allRawProducts =
      productsRes.status === "fulfilled" && productsRes.value?.response?.products
        ? productsRes.value.response.products
        : []

    if (allRawProducts && allRawProducts.length > 0) {
      allHoneyItems = allRawProducts.map((p) => mapMedusaProductToHoneyItem(p))
      comboProducts = allRawProducts.filter((p) =>
        Boolean(resolveProductComboShowcase(p, { location: "home" }))
      )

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
    combo_showcase: () =>
      comboProducts.length > 0 ? (
        <ProductComboShowcase
          key="section-combo-showcase"
          products={comboProducts}
          variant="home"
        />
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
