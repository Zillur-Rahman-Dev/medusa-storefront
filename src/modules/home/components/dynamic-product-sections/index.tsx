import React from "react"
import ProductSlider from "../product-slider"
import ProductGrid from "../product-grid"
import { HoneyProductItem } from "@modules/products/components/honey-product-card"

export type DynamicProductSectionItem = {
  id: string
  title: string
  handle: string
  layout: "product_slider" | "product_grid"
  subtitle?: string
  description?: string
  viewAllHref?: string
  autoSlide?: boolean
  autoSlideIntervalMs?: number
  maxItems?: number
  order: number
  products: HoneyProductItem[]
}

/**
 * Renders a single dynamic Medusa collection section as either a responsive
 * ProductSlider ("product_slider") or ProductGrid ("product_grid").
 */
export function renderDynamicProductSection(
  section: DynamicProductSectionItem
): React.ReactNode {
  if (!section.products || section.products.length === 0) {
    return null
  }

  if (section.layout === "product_grid") {
    return (
      <ProductGrid
        key={`dyn-grid-${section.id}`}
        title={section.title}
        subtitle={section.subtitle}
        products={section.products}
        viewAllHref={section.viewAllHref || `/collections/${section.handle}`}
        maxItems={section.maxItems}
      />
    )
  }

  return (
    <ProductSlider
      key={`dyn-slider-${section.id}`}
      title={section.title}
      subtitle={section.subtitle}
      description={section.description}
      products={section.products}
      viewAllHref={section.viewAllHref || `/collections/${section.handle}`}
      autoSlide={Boolean(section.autoSlide)}
      autoSlideIntervalMs={section.autoSlideIntervalMs}
    />
  )
}

type DynamicProductSectionsProps = {
  sections?: DynamicProductSectionItem[]
}

export default function DynamicProductSections({
  sections = [],
}: DynamicProductSectionsProps) {
  if (!sections || sections.length === 0) {
    return null
  }

  return <>{sections.map((section) => renderDynamicProductSection(section))}</>
}
