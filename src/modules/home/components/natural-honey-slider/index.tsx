"use client"

import { HoneyProductItem } from "@modules/products/components/honey-product-card"
import ProductSlider from "../product-slider"

const naturalHoneyProducts: HoneyProductItem[] = [
  {
    id: "nat-1",
    title: "কালোজিরা ফুলের ঔষধি মধু",
    handle: "black-seed-flower-honey",
    variantId: "variant_01M6T7PYQB451QEXYV8F07D3EV",
    weight: "১ কেজি কাচের জার",
    price: 1100,
    rating: 5,
    reviewCount: 68,
    icon: "🌿",
    badge: "ঔষধি মধু",
  },
  {
    id: "nat-2",
    title: "লিচু ফুলের মিষ্টি মধু",
    handle: "litchi-flower-honey",
    variantId: "variant_01M6T7Q2TTB94FMQ7H2V3YWEDV",
    weight: "১ কেজি কাচের জার",
    price: 950,
    rating: 5,
    reviewCount: 54,
    icon: "🍯",
    badge: "প্রাকৃতিক",
  },
  {
    id: "nat-3",
    title: "বনের খাঁটি মধু (সুন্দরবনের মধু)",
    handle: "wild-sundarban-forest-honey",
    variantId: "variant_01M6T7QCP8C5N2HWG0JD2DBWJD",
    weight: "১ কেজি কাচের জার",
    price: 1250,
    rating: 5,
    reviewCount: 47,
    icon: "🌳",
    badge: "সেরা বিক্রি",
  },
  {
    id: "nat-4",
    title: "সুন্দরবনের খাঁটি খলিশা ফুলের মধু",
    handle: "sundarban-kholisha-honey",
    variantId: "variant_01M6T7P1X2GXF203D2N3YKY6KV",
    weight: "১ কেজি কাচের জার",
    price: 1350,
    rating: 5,
    reviewCount: 82,
    icon: "🌸",
    badge: "নতুন মধু",
  },
  {
    id: "nat-5",
    title: "খাঁটি সরিষা ফুলের প্রাকৃতিক মধু",
    handle: "mustard-flower-honey",
    variantId: "variant_01M6T7PWFFFFT9AVNKYCSWP601",
    weight: "১ কেজি কাচের জার",
    price: 750,
    rating: 5,
    reviewCount: 96,
    icon: "🌼",
    badge: "জনপ্রিয়",
  },
  {
    id: "nat-6",
    title: "পাহাড়ে মৌচাকের বুনো মধু",
    handle: "hill-wild-honey",
    variantId: "variant_01M6T7Q7GE2EQJR2RCHV4XXZFX",
    weight: "১ কেজি কাচের জার",
    price: 1200,
    rating: 5,
    reviewCount: 46,
    icon: "⛰️",
    badge: "বিশেষ বাছাই",
  },
  {
    id: "nat-7",
    title: "ধনে ফুলের সুবাসিত মধু",
    handle: "coriander-flower-honey",
    variantId: "variant_01M6T7Q5EXN9XCHW9K53SAD4KT",
    weight: "১ কেজি কাচের জার",
    price: 980,
    rating: 5,
    reviewCount: 39,
    icon: "🌱",
    badge: "১০০% খাঁটি",
  },
  {
    id: "nat-8",
    title: "বাবলা ও কুল (বরই) ফুলের মধু",
    handle: "babla-kool-flower-honey",
    variantId: "variant_01M6T7Q95Z9P7TAKDJZB8C05PY",
    weight: "১ কেজি কাচের জার",
    price: 950,
    rating: 5,
    reviewCount: 31,
    icon: "🐝",
    badge: "মৌসুমী মধু",
  },
]

type NaturalHoneySliderProps = {
  products?: HoneyProductItem[]
  viewAllHref?: string
  title?: string
  subtitle?: string
  autoSlide?: boolean
}

export default function NaturalHoneySlider({
  products,
  viewAllHref = "/collections/featured-honey",
  title = "১০০% খাঁটি ও প্রাকৃতিক মধু",
  subtitle = "প্রকৃতির সেরা উপহার",
  autoSlide = false,
}: NaturalHoneySliderProps) {
  const displayProducts =
    products && products.length > 0 ? products : naturalHoneyProducts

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
