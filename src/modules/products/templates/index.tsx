import React, { Suspense } from "react"

import ImageGallery from "@modules/products/components/image-gallery"
import ProductTabs from "@modules/products/components/product-tabs"
import RelatedProducts from "@modules/products/components/related-products"
import ProductInfo, { getProductSubtitle } from "@modules/products/templates/product-info"
import SkeletonRelatedProducts from "@modules/skeletons/templates/skeleton-related-products"
import { notFound } from "next/navigation"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductActionsWrapper from "./product-actions-wrapper"
import { ChevronRight, Home } from "lucide-react"
import { fetchProductReviews } from "@lib/data/reviews"
import { ReviewsSection } from "@modules/reviews"
import ProductViewTracker from "@modules/products/components/product-view-tracker"
import ProductComboShowcase from "@modules/products/components/product-combo-showcase"
import { resolveProductComboShowcase } from "@modules/products/components/product-combo-showcase/combo-config"

type ProductTemplateProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  countryCode: string
  images: HttpTypes.StoreProductImage[]
}

async function ProductReviewsLoader({
  productId,
  productTitle,
}: {
  productId: string
  productTitle: string
}) {
  const { reviews, stats } = await fetchProductReviews(productId)

  return (
    <ReviewsSection
      productId={productId}
      initialReviews={reviews}
      initialStats={stats}
      productTitle={productTitle}
      title={`${productTitle}-এর রিভিউ ও গ্রাহক মতামত`}
      subtitle="আমাদের এই খাঁটি মধু ব্যবহারকারী সম্মানিত গ্রাহকদের বাস্তব অভিজ্ঞতা।"
    />
  )
}

const ProductTemplate: React.FC<ProductTemplateProps> = ({
  product,
  region,
  countryCode,
  images,
}) => {
  if (!product || !product.id) {
    return notFound()
  }

  const shortDescription = getProductSubtitle(product)
  const firstVariant = product.variants?.[0]
  const viewPrice = Number(firstVariant?.calculated_price?.calculated_amount || 0)
  const isComboProduct = Boolean(
    resolveProductComboShowcase(product, { location: "product" })
  )

  return (
    <div className="bg-white dark:bg-zinc-950 transition-colors">
      <ProductViewTracker
        id={product.id}
        title={product.title}
        variantTitle={firstVariant?.title || undefined}
        price={viewPrice}
      />
      <div className="content-container py-6">
        {/* Dynamic Breadcrumb Navigation */}
        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 items-center gap-1.5 overflow-hidden whitespace-nowrap text-xs text-zinc-500 dark:text-zinc-400 mb-3 sm:mb-5 font-medium"
        >
          <LocalizedClientLink
            href="/"
            className="flex shrink-0 items-center gap-1 transition-colors hover:text-amber-600 dark:hover:text-amber-400"
          >
            <Home className="w-3.5 h-3.5" />
            <span>হোম</span>
          </LocalizedClientLink>
          <ChevronRight className="w-3 h-3 shrink-0 text-zinc-400" />
          <LocalizedClientLink
            href="/store"
            className="shrink-0 transition-colors hover:text-amber-600 dark:hover:text-amber-400"
          >
            স্টোর
          </LocalizedClientLink>
          {product.categories && product.categories.length > 0 ? (
            <>
              {product.categories[0].parent_category && (
                <>
                  <ChevronRight className="w-3 h-3 shrink-0 text-zinc-400" />
                  <LocalizedClientLink
                    href={`/categories/${product.categories[0].parent_category.handle}`}
                    title={product.categories[0].parent_category.name.trim()}
                    className="max-w-[22vw] truncate transition-colors hover:text-amber-600 dark:hover:text-amber-400 sm:max-w-[180px]"
                  >
                    {product.categories[0].parent_category.name.trim()}
                  </LocalizedClientLink>
                </>
              )}
              <ChevronRight className="w-3 h-3 shrink-0 text-zinc-400" />
              <LocalizedClientLink
                href={`/categories/${product.categories[0].handle}`}
                title={product.categories[0].name.trim()}
                className="max-w-[22vw] truncate transition-colors hover:text-amber-600 dark:hover:text-amber-400 sm:max-w-[180px]"
              >
                {product.categories[0].name.trim()}
              </LocalizedClientLink>
            </>
          ) : product.collection ? (
            <>
              <ChevronRight className="w-3 h-3 shrink-0 text-zinc-400" />
              <LocalizedClientLink
                href={`/collections/${product.collection.handle}`}
                title={product.collection.title}
                className="max-w-[22vw] truncate transition-colors hover:text-amber-600 dark:hover:text-amber-400 sm:max-w-[180px]"
              >
                {product.collection.title}
              </LocalizedClientLink>
            </>
          ) : null}
          <ChevronRight className="w-3 h-3 shrink-0 text-zinc-400" />
          <span
            title={product.title}
            className="min-w-0 truncate font-semibold text-zinc-900 dark:text-zinc-100"
          >
            {product.title}
          </span>
        </nav>

        {isComboProduct ? (
          /* Dedicated 3+1 Combo Showcase replaces default single-product gallery/hero */
          <ProductComboShowcase product={product} variant="product" />
        ) : (
          <>
            <h1
              title={product.title}
              className="mb-3 truncate text-xl font-black leading-tight tracking-tight text-zinc-900 dark:text-zinc-50 lg:hidden"
              data-testid="product-title-mobile"
            >
              {product.title}
            </h1>

            {/* 2-Column Layout */}
            <div
              className="grid grid-cols-1 items-start gap-y-1 sm:gap-y-6 lg:grid-cols-12 lg:gap-10"
              data-testid="product-container"
            >
              {/* Left Column (Image Gallery - 6 cols, no outer border or padding) */}
              <div className="w-full lg:col-span-6 lg:max-w-[560px] lg:justify-self-center lg:sticky lg:top-28">
                <Suspense fallback={<div className="aspect-square w-full rounded bg-zinc-100 dark:bg-zinc-900 animate-pulse" />}>
                  <ImageGallery images={product.images ?? images} variants={product.variants} />
                </Suspense>
              </div>

              {/* Right Column (Info + Actions + COD - 6 cols) */}
              <div className="lg:col-span-6 space-y-0 lg:space-y-4">
                {/* Product Title & Info */}
                <ProductInfo product={product} className="hidden lg:block" />

                {/* Actions: Price, Variants, COD Order, WhatsApp, Delivery Card */}
                <Suspense
                  fallback={
                    <div className="h-64 rounded bg-zinc-100 dark:bg-zinc-900 animate-pulse" />
                  }
                >
                  <ProductActionsWrapper id={product.id} region={region} />
                </Suspense>
              </div>
            </div>

            {shortDescription && (
              <p className="mt-4 text-sm font-medium leading-relaxed text-zinc-600 dark:text-zinc-400 lg:hidden">
                {shortDescription}
              </p>
            )}
          </>
        )}

        {/* Detailed Tabs: Description, Benefits, Usage */}
        <div className="mt-16 pt-10 border-t border-zinc-200 dark:border-zinc-800">
          <ProductTabs product={product} />
        </div>

        {/* Customer Reviews Section */}
        <div className="mt-8">
          <Suspense
            fallback={
              <div className="h-64 rounded-2xl bg-zinc-100 dark:bg-zinc-900 animate-pulse" />
            }
          >
            <ProductReviewsLoader
              productId={product.id}
              productTitle={product.title}
            />
          </Suspense>
        </div>

        {/* Related Products Carousel/Grid */}
        <div
          className="mt-16 pt-10 border-t border-zinc-200 dark:border-zinc-800"
          data-testid="related-products-container"
        >
          <div className="mb-8">
            <h3 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight">
              আরও অন্যান্য ফুলের মধু
            </h3>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              আমাদের সংগ্রহের অন্যান্য খাঁটি প্রাকৃতিক মধুর ভ্যারাইটিগুলো দেখুন।
            </p>
          </div>
          <Suspense fallback={<SkeletonRelatedProducts />}>
            <RelatedProducts product={product} countryCode={countryCode} />
          </Suspense>
        </div>
      </div>
    </div>
  )
}

export default ProductTemplate
