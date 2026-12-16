"use client"

import { HoneyProductItem } from "@modules/products/components/honey-product-card"
import ProductSlider from "../product-slider"

export type HoneyShelfSection = {
  title: string
  subtitle?: string
  eyebrow?: string
  handle?: string
  autoSlide?: boolean
  products: HoneyProductItem[]
}

const shelvesData: HoneyShelfSection[] = [
  {
    title: "সুন্দরবন ও ম্যানগ্রোভের খাঁটি মধু",
    subtitle: "সুন্দরবনের গভীর ম্যানগ্রোভ ও বুনো মৌচাকের ১০০% খাঁটি কাঁচা মধু",
    handle: "sundarban-honey",
    products: [
      {
        id: "sh-1",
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
        id: "sh-2",
        title: "বনের খাঁটি মধু (সুন্দরবনের মধু)",
        handle: "wild-sundarban-forest-honey",
        variantId: "variant_01M6T7QCP8C5N2HWG0JD2DBWJD",
        weight: "১ কেজি কাচের জার",
        price: 1250,
        rating: 5,
        reviewCount: 42,
        icon: "🌳",
        badge: "১০০% বুনো",
      },
      {
        id: "sh-3",
        title: "সুন্দরবনের খাঁটি খলিশা মধু (৫০০ গ্রাম)",
        handle: "sundarban-kholisha-honey",
        variantId: "variant_01M6T7P1X2GXF203D2N3YKY6KV",
        weight: "৫০০ গ্রাম কাচের জার",
        price: 720,
        rating: 5,
        reviewCount: 38,
        icon: "🌸",
        badge: "জনপ্রিয়",
      },
      {
        id: "sh-4",
        title: "বনের খাঁটি মধু (৫০০ গ্রাম)",
        handle: "wild-sundarban-forest-honey",
        variantId: "variant_01M6T7QCP8C5N2HWG0JD2DBWJD",
        weight: "৫০০ গ্রাম কাচের জার",
        price: 680,
        rating: 5,
        reviewCount: 29,
        icon: "🌳",
        badge: "ন্যাচারাল",
      },
      {
        id: "sh-4b",
        title: "সুন্দরবনের প্রাকৃতিক বনমধু",
        handle: "wild-sundarban-forest-honey",
        variantId: "variant_01M6T7QCP8C5N2HWG0JD2DBWJD",
        weight: "১ কেজি কাচের জার",
        price: 1250,
        rating: 5,
        reviewCount: 35,
        icon: "🌳",
        badge: "১০০% খাঁটি",
      },
    ],
  },
  {
    title: "ফুলভিত্তিক প্রাকৃতিক মধু",
    subtitle: "সরিষা, লিচু, কালোজিরা ও ধনে ফুলের প্রাকৃতিক মধু",
    handle: "flower-honey",
    products: [
      {
        id: "sh-5",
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
        id: "sh-6",
        title: "কালোজিরা ফুলের ঔষধি মধু",
        handle: "black-seed-flower-honey",
        variantId: "variant_01M6T7PYQB451QEXYV8F07D3EV",
        weight: "১ কেজি কাচের জার",
        price: 1100,
        rating: 5,
        reviewCount: 58,
        icon: "🌿",
        badge: "ঔষধি গুণ",
      },
      {
        id: "sh-7",
        title: "লিচু ফুলের মিষ্টি মধু",
        handle: "litchi-flower-honey",
        variantId: "variant_01M6T7Q2TTB94FMQ7H2V3YWEDV",
        weight: "১ কেজি কাচের জার",
        price: 950,
        rating: 5,
        reviewCount: 51,
        icon: "🍯",
        badge: "বাচ্চাদের প্রিয়",
      },
      {
        id: "sh-8",
        title: "ধনে ফুলের সুবাসিত মধু",
        handle: "coriander-flower-honey",
        variantId: "variant_01M6T7Q5EXN9XCHW9K53SAD4KT",
        weight: "১ কেজি কাচের জার",
        price: 980,
        rating: 5,
        reviewCount: 36,
        icon: "🌱",
        badge: "হজমবান্ধব",
      },
      {
        id: "sh-8b",
        title: "কুসুম ও সূর্যমুখী ফুলের মধু",
        handle: "sunflower-kusum-honey",
        variantId: "variant_01M6T7QB6DG33BBCNXXPRW9SW7",
        weight: "১ কেজি কাচের জার",
        price: 900,
        rating: 5,
        reviewCount: 31,
        icon: "🌻",
        badge: "প্রাকৃতিক",
      },
    ],
  },
  {
    title: "পাহাড়ি ও বুনো মৌচাকের মধু",
    subtitle: "পাহাড়ের মৌচাক, বাবলা-কুল এবং কুসুম ও সূর্যমুখী ফুল",
    handle: "wild-hill-honey",
    products: [
      {
        id: "sh-9",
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
        id: "sh-10",
        title: "বাবলা ও কুল (বরই) ফুলের মধু",
        handle: "babla-kool-flower-honey",
        variantId: "variant_01M6T7Q95Z9P7TAKDJZB8C05PY",
        weight: "১ কেজি কাচের জার",
        price: 950,
        rating: 5,
        reviewCount: 34,
        icon: "🍒",
        badge: "গাঢ় লালচে",
      },
      {
        id: "sh-11",
        title: "কুসুম, তিসি ও সূর্যমুখী ফুল",
        handle: "sunflower-kusum-honey",
        variantId: "variant_01M6T7QB6DG33BBCNXXPRW9SW7",
        weight: "১ কেজি কাচের জার",
        price: 900,
        rating: 5,
        reviewCount: 28,
        icon: "🌻",
        badge: "অ্যান্টিঅক্সিডেন্ট",
      },
      {
        id: "sh-12",
        title: "বুনো ফুলের শত পরাগের মধু",
        handle: "wildflower-honey",
        variantId: "variant_01M6T7QE2CE9N5DTSG5G1S78NP",
        weight: "১ কেজি কাচের জার",
        price: 850,
        rating: 5,
        reviewCount: 41,
        icon: "🌾",
        badge: "শতফুল",
      },
      {
        id: "sh-12b",
        title: "কালোজিরা ও বুনো ফুলের মধু",
        handle: "black-seed-flower-honey",
        variantId: "variant_01M6T7PYQB451QEXYV8F07D3EV",
        weight: "১ কেজি কাচের জার",
        price: 1100,
        rating: 5,
        reviewCount: 44,
        icon: "🌿",
        badge: "ঔষধি গুণ",
      },
    ],
  },
]

type HoneyShelvesProps = {
  shelves?: HoneyShelfSection[]
}

export default function HoneyShelves({ shelves }: HoneyShelvesProps) {
  const displayShelves = shelves && shelves.length > 0 ? shelves : shelvesData

  return (
    <div className="py-4 sm:py-6 bg-white dark:bg-zinc-950 transition-colors">
      {displayShelves.map((shelf, shelfIdx) => (
        <ProductSlider
          key={shelf.handle || shelfIdx}
          title={shelf.title}
          subtitle={shelf.eyebrow}
          description={shelf.subtitle}
          products={shelf.products}
          viewAllHref={shelf.handle ? `/categories/${shelf.handle}` : "/store"}
          autoSlide={Boolean(shelf.autoSlide)}
          sectionClassName="py-6 sm:py-8"
        />
      ))}
    </div>
  )
}
