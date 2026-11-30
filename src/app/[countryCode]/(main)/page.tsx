import { Metadata } from "next"

import Hero from "@modules/home/components/hero"
import FeaturedCategories from "@modules/home/components/featured-categories"
import TopSelling from "@modules/home/components/top-selling"
import TrustBadges from "@modules/home/components/trust-badges"
import NaturalHoneySlider from "@modules/home/components/natural-honey-slider"
import HoneyShelves from "@modules/home/components/honey-shelves"
import PanoramaBanner from "@modules/home/components/panorama-banner"
import AllHoneyGrid from "@modules/home/components/all-honey-grid"
import HoneyGuide from "@modules/home/components/honey-guide"
import Testimonials from "@modules/home/components/testimonials"
import FAQ from "@modules/home/components/faq"
import DynamicSectionRenderer, {
  DynamicCollectionItem,
} from "@modules/home/components/dynamic-section-renderer"
import BundleCombo from "@modules/home/components/bundle-combo"

import { listProducts } from "@lib/data/products"
import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { listPromotions, StorePromotion } from "@lib/data/promotions"
import { mapMedusaProductToHoneyItem } from "@lib/util/honey-product"

export const metadata: Metadata = {
  title: "PURE HONEY • সুন্দরবন ও গ্রামবাংলার খাঁটি প্রাকৃতিক মধুর সমাহার",
  description:
    "সুন্দরবনের খলিশা, সরিষা, কালোজিরা, লিচু, ধনে, কুসুম, বরই-বাবলা ও পাহাড়ি বুনো মৌচাকের ১০০% খাঁটি কাঁচা মধু। ল্যাব টেস্টেড ও কোনো চিনি ছাড়া শতভাগ প্রাকৃতিক।",
}

// Revalidate Home page every 10 seconds (ISR) for fast updates and maximum CDN performance
export const revalidate = 10

export default async function Home() {
  // 1. Fetch live products from Medusa backend with categories, collections, and prices
  let allHoneyItems: any[] = []
  let featuredProducts: any[] = []
  let topSellingProducts: any[] = []
  let shelves: any[] = []
  let liveCategories: any[] = []
  let liveCollections: any[] = []
  let livePromotions: StorePromotion[] = []
  let dynamicCollections: DynamicCollectionItem[] = []

  let activeComboPromotion: StorePromotion | undefined
  let comboProducts: any[] = []
  let comboTitle = "ফ্যামিলি মেগা কম্বো প্যাকেজ"
  let comboSubtitle: string | undefined = undefined
  let comboDiscountBadge: string | undefined = undefined
  let comboFreeGiftNote: string | undefined = undefined
  let comboPriceOverride: number | undefined
  let comboOriginalOverride: number | undefined
  let storeMetadata: Record<string, any> = {}

  try {
    const [productsRes, categoriesRes, collectionsRes, promotionsRes, storeRes] = await Promise.allSettled([
      listProducts({
        countryCode: "bd",
        queryParams: {
          limit: 100,
          fields:
            "*categories,*collection,*thumbnail,*images,*variants,*variants.calculated_price,+metadata",
        },
      }),
      listCategories(),
      listCollections({ limit: "50", fields: "*products,+metadata" }),
      listPromotions(),
      sdk.client
        .fetch<{ store?: any }>(`/store/store`, {
          method: "GET",
          next: { tags: ["store-metadata"], revalidate: 60 },
        })
        .catch(() => null),
    ])

    if (storeRes.status === "fulfilled" && storeRes.value?.store?.metadata) {
      storeMetadata = storeRes.value.store.metadata as Record<string, any>
    }

    if (categoriesRes.status === "fulfilled" && categoriesRes.value) {
      liveCategories = categoriesRes.value
    }

    if (collectionsRes.status === "fulfilled" && collectionsRes.value?.collections) {
      liveCollections = collectionsRes.value.collections
    }

    if (promotionsRes.status === "fulfilled" && promotionsRes.value?.promotions) {
      livePromotions = promotionsRes.value.promotions
    }

    const allRawProducts =
      productsRes.status === "fulfilled" && productsRes.value?.response?.products
        ? productsRes.value.response.products
        : []

    if (allRawProducts && allRawProducts.length > 0) {
      allHoneyItems = allRawProducts.map((p) =>
        mapMedusaProductToHoneyItem(p)
      )

      // 1. Featured Collection (Slider: "১০০% খাঁটি ও প্রাকৃতিক মধু" -> collection: featured-honey)
      const featuredRaw = allRawProducts.filter(
        (p) =>
          p.collection?.handle === "featured-honey" ||
          p.collection?.id === "pcol_01M6ZE4FSD4EBN2S7X6MSZWENT"
      )
      featuredProducts =
        featuredRaw.length >= 5
          ? featuredRaw.map((p) => mapMedusaProductToHoneyItem(p, "প্রাকৃতিক"))
          : [
              ...featuredRaw.map((p) =>
                mapMedusaProductToHoneyItem(p, "প্রাকৃতিক")
              ),
              ...allHoneyItems.filter(
                (p) => !featuredRaw.some((fr) => fr.id === p.id)
              ),
            ].slice(0, 8)

      // 2. Top Selling (Collection / Category: "সর্বাধিক বিক্রিত সেরা মধু" -> handle: top-selling)
      const topSellingRaw = allRawProducts.filter(
        (p) =>
          p.collection?.handle === "top-selling" ||
          p.categories?.some((c) => c.handle === "top-selling")
      )
      topSellingProducts =
        topSellingRaw.length >= 5
          ? topSellingRaw
              .slice(0, 5)
              .map((p) => mapMedusaProductToHoneyItem(p, "সেরা বিক্রি"))
          : [
              ...topSellingRaw.map((p) =>
                mapMedusaProductToHoneyItem(p, "সেরা বিক্রি")
              ),
              ...allHoneyItems.filter(
                (p) => !topSellingRaw.some((tr) => tr.id === p.id)
              ),
            ].slice(0, 5)

      // 3. Shelves (Categories: sundarban-honey, flower-honey, wild-hill-honey)
      const sundarbanRaw = allRawProducts.filter((p) =>
        p.categories?.some((c) => c.handle === "sundarban-honey")
      )
      const flowerRaw = allRawProducts.filter((p) =>
        p.categories?.some((c) => c.handle === "flower-honey")
      )
      const wildHillRaw = allRawProducts.filter((p) =>
        p.categories?.some((c) => c.handle === "wild-hill-honey")
      )

      shelves = [
        {
          title: "সুন্দরবন ও ম্যানগ্রোভের খাঁটি মধু",
          subtitle: "সুন্দরবনের গভীর ম্যানগ্রোভ ও বুনো মৌচাকের ১০০% খাঁটি কাঁচা মধু",
          handle: "sundarban-honey",
          products: sundarbanRaw.map((p) =>
            mapMedusaProductToHoneyItem(p, "সুন্দরবন")
          ),
        },
        {
          title: "ফুলভিত্তিক প্রাকৃতিক মধু",
          subtitle: "সরিষা, লিচু, কালোজিরা ও ধনে ফুলের প্রাকৃতিক মধু",
          handle: "flower-honey",
          products: flowerRaw.map((p) =>
            mapMedusaProductToHoneyItem(p, "ফুলভিত্তিক")
          ),
        },
        {
          title: "পাহাড়ি ও বুনো মৌচাকের মধু",
          subtitle: "পাহাড়ের মৌচাক, বাবলা-কুল এবং কুসুম ও সূর্যমুখী ফুল",
          handle: "wild-hill-honey",
          products: wildHillRaw.map((p) =>
            mapMedusaProductToHoneyItem(p, "বুনো পাহাড়ি")
          ),
        },
      ].filter((s) => s.products.length > 0)

      // Dynamic Modular Collections (Driven via Medusa Admin Metadata)
      if (liveCollections && liveCollections.length > 0) {
        dynamicCollections = liveCollections.map((col) => {
          const colRaw = allRawProducts.filter(
            (p) => p.collection?.id === col.id || p.collection?.handle === col.handle
          )
          const colProducts = colRaw.map((p) => mapMedusaProductToHoneyItem(p))
          return {
            id: col.id,
            title: col.title,
            handle: col.handle,
            metadata: col.metadata,
            products: colProducts.length > 0 ? colProducts : allHoneyItems.slice(0, 4),
          }
        })
      }

      // Dynamic Promotion Combo Package (Controlled 100% via Medusa Promotions)
      if (livePromotions && livePromotions.length > 0) {
        activeComboPromotion = livePromotions.find((promo) => {
          const meta = promo.metadata || {}
          const layout = String(meta.layout || "").toLowerCase().trim()

          const isComboLayout =
            layout === "combo_offer" ||
            layout === "combo_offter" ||
            layout === "bundle_combo" ||
            layout === "combo" ||
            promo.code === "COMBO15"

          if (!isComboLayout) return false

          // Respect active flag: if active is explicitly false or 'false', hide it!
          if (meta.active === false || meta.active === "false" || promo.status === "inactive") {
            return false
          }

          return true
        })

        if (activeComboPromotion) {
          const meta = activeComboPromotion.metadata || {}
          const targetIds: string[] = []

          // 1. Target rules products
          activeComboPromotion.application_method?.target_rules?.forEach((rule) => {
            if (rule.attribute?.includes("product") && Array.isArray(rule.values)) {
              rule.values.forEach((v: any) => {
                const pid = typeof v === "string" ? v : v?.value
                if (pid && !targetIds.includes(pid)) {
                  targetIds.push(pid)
                }
              })
            }
          })

          // 2. Direct product IDs in metadata
          if (Array.isArray(meta.product_ids)) {
            meta.product_ids.forEach((pid: string) => {
              if (!targetIds.includes(pid)) targetIds.push(pid)
            })
          }

          if (targetIds.length > 0) {
            comboProducts = targetIds
              .map((id) => allHoneyItems.find((p) => p.id === id))
              .filter(Boolean)
          }

          // Fallback to top 3 products if fewer than 3 found from target_rules
          if (comboProducts.length < 3 && allHoneyItems.length >= 3) {
            const remaining = allHoneyItems.filter(
              (p) => !comboProducts.some((cp) => cp.id === p.id)
            )
            comboProducts = [...comboProducts, ...remaining].slice(0, 3)
          }

          comboTitle =
            (meta.headline && String(meta.headline).trim()) ||
            (meta.title && String(meta.title).trim()) ||
            activeComboPromotion.campaign?.name ||
            "ফ্যামিলি মেগা কম্বো প্যাকেজ"

          comboSubtitle =
            meta.subheadline && String(meta.subheadline).trim().length > 0
              ? String(meta.subheadline).trim()
              : meta.subtitle && String(meta.subtitle).trim().length > 0
              ? String(meta.subtitle).trim()
              : undefined

          const discountVal = activeComboPromotion.application_method?.value
          const isPercent =
            activeComboPromotion.application_method?.type === "percentage"

          if (meta.discount_badge !== undefined) {
            comboDiscountBadge =
              meta.discount_badge && String(meta.discount_badge).trim().length > 0
                ? String(meta.discount_badge).trim()
                : undefined
          } else if (discountVal) {
            comboDiscountBadge = isPercent
              ? `🎁 ${discountVal}% স্পেশাল সাশ্রয়`
              : `🎁 ৳${discountVal} স্পেশাল সাশ্রয়`
          } else {
            comboDiscountBadge = undefined
          }

          comboFreeGiftNote =
            meta.free_gift_note && String(meta.free_gift_note).trim().length > 0
              ? String(meta.free_gift_note).trim()
              : undefined

          if (meta.combo_price) comboPriceOverride = Number(meta.combo_price)
          if (meta.original_price) comboOriginalOverride = Number(meta.original_price)
        }
      }
    }
  } catch (err) {
    console.error("Failed to fetch live home products from Medusa backend:", err)
  }

  // Section Title for Categories (Handled via Store metadata or Category metadata)
  let categorySectionTitle: string | undefined =
    storeMetadata.category_section_title ||
    storeMetadata.categories_title ||
    undefined

  if (!categorySectionTitle) {
    const catWithSectionTitle = liveCategories.find(
      (c) => c.metadata?.category_section_title
    )
    if (catWithSectionTitle?.metadata?.category_section_title) {
      categorySectionTitle = String(
        catWithSectionTitle.metadata.category_section_title
      ).trim()
    }
  }

  return (
    <>
      {/* 1. Dual-Banner Hero Section */}
      <Hero />

      {/* 2. Featured Categories (Live from Medusa Dashboard) */}
      <FeaturedCategories
        categories={liveCategories}
        title={categorySectionTitle}
        storeMetadata={storeMetadata}
      />

      {/* 2.1 Dynamic Promotion Combo Package (Controlled 100% via Medusa Admin Promotions) */}
      {activeComboPromotion && comboProducts.length > 0 && (
        <BundleCombo
          products={comboProducts}
          title={comboTitle}
          subtitle={comboSubtitle}
          discountBadge={comboDiscountBadge}
          comboPrice={comboPriceOverride}
          originalPrice={comboOriginalOverride}
          freeGiftNote={comboFreeGiftNote}
        />
      )}

      {/* 2.2 Dynamic Campaign Sections (Controlled via Medusa Collections Metadata) */}
      <DynamicSectionRenderer collections={dynamicCollections} />

      {/* 3. Top Selling Products (Live from 'top-selling' collection in Dashboard) */}
      <TopSelling
        products={topSellingProducts.length > 0 ? topSellingProducts : undefined}
        viewAllHref="/collections/top-selling"
      />

      {/* 4. Quality Trust & Certification Bar */}
      <TrustBadges />

      {/* 5. "১০০% খাঁটি ও প্রাকৃতিক মধু" (Live from 'featured-honey' collection in Dashboard) */}
      <NaturalHoneySlider
        products={featuredProducts.length > 0 ? featuredProducts : undefined}
        viewAllHref="/collections/featured-honey"
      />

      {/* 6. Categorized Product Shelves (Live from sundarban-honey, flower-honey, wild-hill-honey in Dashboard) */}
      <HoneyShelves shelves={shelves.length > 0 ? shelves : undefined} />

      {/* 6. Mid-Page Panorama Visual Banner */}
      <PanoramaBanner />

      {/* 7. "আপনার জন্য বিশেষ বাছাই" All Products Grid (Live from Medusa Backend) */}
      <AllHoneyGrid
        products={allHoneyItems.length > 0 ? allHoneyItems : undefined}
      />

      {/* 8. Honey Characteristics & Health Benefits Guide */}
      <HoneyGuide />

      {/* 9. Verified Customer Reviews & Testimonials */}
      <Testimonials />

      {/* 10. Frequently Asked Questions */}
      <FAQ />
    </>
  )
}
