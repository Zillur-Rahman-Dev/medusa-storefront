"use client"

import { HoneyProductItem } from "@modules/products/components/honey-product-card"
import ProductGrid from "../product-grid"

const justForYouProducts: HoneyProductItem[] = [
  {
    id: "jfy-1",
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
    id: "jfy-2",
    title: "খাঁটি সরিষা ফুলের প্রাকৃতিক মধু",
    handle: "mustard-flower-honey",
    variantId: "variant_01M6T7PWFFFFT9AVNKYCSWP601",
    weight: "১ কেজি কাচের জার",
    price: 750,
    rating: 5,
    reviewCount: 92,
    icon: "🌼",
    badge: "জনপ্রিয়",
  },
  {
    id: "jfy-3",
    title: "কালোজিরা ফুলের ঔষধি মধু",
    handle: "black-seed-flower-honey",
    variantId: "variant_01M6T7PYQB451QEXYV8F07D3EV",
    weight: "১ কেজি কাচের জার",
    price: 1100,
    rating: 5,
    reviewCount: 58,
    icon: "🌿",
    badge: "পছন্দের",
  },
  {
    id: "jfy-4",
    title: "লিচু ফুলের মিষ্টি মধু",
    handle: "litchi-flower-honey",
    variantId: "variant_01M6T7Q2TTB94FMQ7H2V3YWEDV",
    weight: "১ কেজি কাচের জার",
    price: 950,
    rating: 5,
    reviewCount: 51,
    icon: "🍯",
    badge: "মিষ্টি স্বাদ",
  },
  {
    id: "jfy-5",
    title: "পাহাড়ে মৌচাকের বুনো মধু",
    handle: "hill-wild-honey",
    variantId: "variant_01M6T7Q7GE2EQJR2RCHV4XXZFX",
    weight: "১ কেজি কাচের জার",
    price: 1200,
    rating: 5,
    reviewCount: 46,
    icon: "⛰️",
    badge: "হট আইটেম",
  },
  {
    id: "jfy-6",
    title: "বনের খাঁটি মধু (সুন্দরবনের মধু)",
    handle: "wild-sundarban-forest-honey",
    variantId: "variant_01M6T7QCP8C5N2HWG0JD2DBWJD",
    weight: "১ কেজি কাচের জার",
    price: 1250,
    rating: 5,
    reviewCount: 42,
    icon: "🌳",
    badge: "১০০% খাঁটি",
  },
  {
    id: "jfy-7",
    title: "বাবলা ও কুল (বরই) ফুলের মধু",
    handle: "babla-kool-flower-honey",
    variantId: "variant_01M6T7Q95Z9P7TAKDJZB8C05PY",
    weight: "১ কেজি কাচের জার",
    price: 950,
    rating: 5,
    reviewCount: 34,
    icon: "🍒",
    badge: "বিশেষ",
  },
  {
    id: "jfy-8",
    title: "ধনে ফুলের সুবাসিত মধু",
    handle: "coriander-flower-honey",
    variantId: "variant_01M6T7Q5EXN9XCHW9K53SAD4KT",
    weight: "১ কেজি কাচের জার",
    price: 980,
    rating: 5,
    reviewCount: 36,
    icon: "🌱",
    badge: "১০০% খাঁটি",
  },
]

type AllHoneyGridProps = {
  products?: HoneyProductItem[]
  title?: string
  subtitle?: string
  viewAllHref?: string
}

export default function AllHoneyGrid({
  products,
  title = "আপনার জন্য বিশেষ বাছাই",
  subtitle = "সম্পূর্ণ মধুর সমাহার",
  viewAllHref = "/store",
}: AllHoneyGridProps) {
  const displayProducts =
    products && products.length > 0 ? products : justForYouProducts

  return (
    <ProductGrid
      title={title}
      subtitle={subtitle}
      products={displayProducts}
      viewAllHref={viewAllHref}
    />
  )
}
