"use client"

import { HoneyProductItem } from "@modules/products/components/honey-product-card"
import ProductSlider from "../product-slider"

const topSellingHoneys: HoneyProductItem[] = [
  {
    id: "top-1",
    title: "সুন্দরবনের খাঁটি খলিশা ফুলের মধু",
    handle: "sundarban-kholisha-honey",
    variantId: "variant_01M6T7P1X2GXF203D2N3YKY6KV",
    weight: "১ কেজি কাচের জার",
    price: 1350,
    rating: 5,
    reviewCount: 64,
    icon: "🌸",
    badge: "সেরা বিক্রি",
  },
  {
    id: "top-2",
    title: "খাঁটি সরিষা ফুলের প্রাকৃতিক মধু",
    handle: "mustard-flower-honey",
    variantId: "variant_01M6T7PWFFFFT9AVNKYCSWP601",
    weight: "১ কেজি কাচের জার",
    price: 750,
    rating: 5,
    reviewCount: 92,
    icon: "🌼",
    badge: "সেরা বিক্রি",
  },
  {
    id: "top-3",
    title: "কালোজিরা ফুলের ঔষধি মধু",
    handle: "black-seed-flower-honey",
    variantId: "variant_01M6T7PYQB451QEXYV8F07D3EV",
    weight: "১ কেজি কাচের জার",
    price: 1100,
    rating: 5,
    reviewCount: 58,
    icon: "🌿",
    badge: "সেরা বিক্রি",
  },
  {
    id: "top-4",
    title: "পাহাড়ে মৌচাকের বুনো মধু",
    handle: "hill-wild-honey",
    variantId: "variant_01M6T7Q7GE2EQJR2RCHV4XXZFX",
    weight: "১ কেজি কাচের জার",
    price: 1200,
    rating: 5,
    reviewCount: 46,
    icon: "⛰️",
    badge: "সেরা বিক্রি",
  },
  {
    id: "top-5",
    title: "লিচু ফুলের মিষ্টি মধু",
    handle: "litchi-flower-honey",
    variantId: "variant_01M6T7Q2TTB94FMQ7H2V3YWEDV",
    weight: "১ কেজি কাচের জার",
    price: 950,
    rating: 5,
    reviewCount: 54,
    icon: "🍯",
    badge: "সেরা বিক্রি",
  },
]

type TopSellingProps = {
  products?: HoneyProductItem[]
  viewAllHref?: string
  title?: string
  subtitle?: string
  autoSlide?: boolean
}

export default function TopSelling({
  products,
  viewAllHref = "/collections/top-selling",
  title = "সর্বাধিক বিক্রিত সেরা মধু",
  subtitle = "জনপ্রিয় পছন্দ",
  autoSlide = false,
}: TopSellingProps) {
  const displayProducts =
    products && products.length > 0 ? products : topSellingHoneys

  return (
    <ProductSlider
      title={title}
      subtitle={subtitle}
      products={displayProducts}
      viewAllHref={viewAllHref}
      autoSlide={autoSlide}
    />
  )
}
