"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { HttpTypes } from "@medusajs/types"
import { WEIGHT_OPTIONS } from "../weight-filter"

export type StoreSortOption =
  | "default"
  | "created_at"
  | "latest"
  | "oldest"
  | "price_asc"
  | "price_desc"
  | "offer"

export function getProductMinPrice(product: HttpTypes.StoreProduct): number {
  if (!product.variants?.length) return 0
  const amounts = product.variants
    .map((v: any) => v.calculated_price?.calculated_amount)
    .filter((a): a is number => typeof a === "number" && !isNaN(a))
  return amounts.length ? Math.min(...amounts) : 0
}

export function getProductMaxPrice(product: HttpTypes.StoreProduct): number {
  if (!product.variants?.length) return 0
  const amounts = product.variants
    .map((v: any) => v.calculated_price?.calculated_amount)
    .filter((a): a is number => typeof a === "number" && !isNaN(a))
  return amounts.length ? Math.max(...amounts) : 0
}

export function isProductDiscounted(product: HttpTypes.StoreProduct): boolean {
  const meta = (product.metadata || {}) as Record<string, any>
  return Boolean(
    product.tags?.some(
      (t) =>
        t.value?.toLowerCase().includes("offer") ||
        t.value?.toLowerCase().includes("sale")
    ) ||
      product.variants?.some((v: any) => {
        const calc = v.calculated_price?.calculated_amount
        const orig = v.calculated_price?.original_amount
        return (orig && orig > calc) || v.calculated_price?.price_type === "sale"
      }) ||
      meta.discount ||
      meta.sale
  )
}

export function isProductInStock(product: HttpTypes.StoreProduct): boolean {
  return Boolean(
    product.variants?.some((v: any) => {
      if (v.manage_inventory === false || v.allow_backorder === true) return true
      return typeof v.inventory_quantity === "number"
        ? v.inventory_quantity > 0
        : true
    })
  )
}

const SORT_LABELS: Record<StoreSortOption, string> = {
  default: "সাজান",
  created_at: "সাজান",
  latest: "নতুন মধু",
  oldest: "পুরাতন",
  price_asc: "কম দাম",
  price_desc: "বেশি দাম",
  offer: "অফার",
}

const LIMIT_LABELS: Record<string, string> = {
  "16": "১৬টি",
  "20": "২০টি",
  "24": "২৪টি",
  "36": "৩৬টি",
  default: "সব মধু",
}

export function useStoreFilters({
  products,
  categories,
  countryCode,
}: {
  products: HttpTypes.StoreProduct[]
  categories: HttpTypes.StoreProductCategory[]
  countryCode: string
}) {
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()

  const { minPossiblePrice, maxPossiblePrice } = useMemo(() => {
    const min = 0
    let max = 3500

    products.forEach((p) => {
      p.variants?.forEach((v: any) => {
        const amt = v.calculated_price?.calculated_amount
        if (typeof amt === "number" && !isNaN(amt)) {
          if (amt > max) max = Math.ceil(amt / 100) * 100
        }
      })
    })

    return { minPossiblePrice: min, maxPossiblePrice: max }
  }, [products])

  const isCategoryPage = Boolean(pathname?.includes("/categories/"))

  const [searchQuery, setSearchQuery] = useState(searchParams?.get("q") || "")
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams?.get("category") || "all"
  )
  const [selectedWeight, setSelectedWeight] = useState(
    searchParams?.get("weight") || "all"
  )
  const [onlyDiscount, setOnlyDiscount] = useState(
    searchParams?.get("discount") === "true"
  )
  const [onlyInStock, setOnlyInStock] = useState(
    searchParams?.get("inStock") === "true"
  )
  const [priceRange, setPriceRange] = useState<[number, number]>([
    0,
    maxPossiblePrice,
  ])
  const [sortBy, setSortBy] = useState<StoreSortOption>(
    (searchParams?.get("sortBy") as StoreSortOption) || "default"
  )
  const [itemsPerPage, setItemsPerPage] = useState<string>("default")

  const initialQ = searchParams?.get("q") ?? ""
  const lastUrlQRef = useRef<string>(initialQ)
  const lastSyncedUrlRef = useRef<string | null>(null)

  useEffect(() => {
    const q = searchParams?.get("q") ?? ""
    if (q !== lastUrlQRef.current) {
      lastUrlQRef.current = q
      setSearchQuery(q)
    }
  }, [searchParams])

  // Silently sync URL params without triggering Next.js server reload or AppRouter replaceState loops
  useEffect(() => {
    if (typeof window === "undefined") return

    const params = new URLSearchParams()
    const trimmedQ = searchQuery.trim()
    if (trimmedQ) params.set("q", trimmedQ)
    if (!isCategoryPage && selectedCategory !== "all") {
      params.set("category", selectedCategory)
    }
    if (selectedWeight !== "all") params.set("weight", selectedWeight)
    if (onlyDiscount) params.set("discount", "true")
    if (onlyInStock) params.set("inStock", "true")
    if (priceRange[0] > minPossiblePrice) {
      params.set("minPrice", priceRange[0].toString())
    }
    if (priceRange[1] < maxPossiblePrice) {
      params.set("maxPrice", priceRange[1].toString())
    }
    if (sortBy !== "default" && sortBy !== "created_at") {
      params.set("sortBy", sortBy)
    }

    const queryStr = params.toString()
    const basePath = pathname || `/${countryCode}/store`
    const newUrl = queryStr ? `${basePath}?${queryStr}` : basePath

    const timer = setTimeout(() => {
      const currentFullUrl = window.location.pathname + window.location.search
      if (currentFullUrl !== newUrl && lastSyncedUrlRef.current !== newUrl) {
        lastSyncedUrlRef.current = newUrl
        lastUrlQRef.current = trimmedQ
        window.history.replaceState(null, "", newUrl)
      }
    }, 50)

    return () => clearTimeout(timer)
  }, [
    searchQuery,
    selectedCategory,
    selectedWeight,
    onlyDiscount,
    onlyInStock,
    priceRange,
    sortBy,
    isCategoryPage,
    countryCode,
    pathname,
    minPossiblePrice,
    maxPossiblePrice,
  ])

  const handleCategoryChange = (catIdOrHandle: string) => {
    if (pathname?.includes("/categories/")) {
      router.push(
        catIdOrHandle === "all"
          ? `/${countryCode}/store`
          : `/${countryCode}/categories/${catIdOrHandle}`
      )
      return
    }
    setSelectedCategory(catIdOrHandle)
  }

  const { categoryCounts, weightCounts, discountCount, inStockCount } = useMemo(() => {
    const catMap: Record<string, number> = { all: products.length }
    const weightMap: Record<string, number> = { all: products.length }
    let discCount = 0
    let stkCount = 0

    categories.forEach((c) => {
      catMap[c.id] = 0
      if (c.handle) catMap[c.handle] = 0
    })

    WEIGHT_OPTIONS.forEach((w) => {
      weightMap[w.id] = 0
    })

    products.forEach((p) => {
      p.categories?.forEach((c) => {
        catMap[c.id] = (catMap[c.id] || 0) + 1
        if (c.handle) catMap[c.handle] = (catMap[c.handle] || 0) + 1
      })

      WEIGHT_OPTIONS.forEach((w) => {
        if (w.id === "all") return
        const hasMatchingVariant = p.variants?.some((v) =>
          w.matches(
            v.title || "",
            (p.metadata?.weight as string) || (p.weight ? `${p.weight}g` : "")
          )
        )
        if (hasMatchingVariant) {
          weightMap[w.id] = (weightMap[w.id] || 0) + 1
        }
      })

      if (isProductDiscounted(p)) discCount++
      if (isProductInStock(p)) stkCount++
    })

    return {
      categoryCounts: catMap,
      weightCounts: weightMap,
      discountCount: discCount,
      inStockCount: stkCount,
    }
  }, [products, categories])

  const filteredProducts = useMemo(() => {
    const result = products.filter((product) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim()
        const matchesSearch =
          product.title?.toLowerCase().includes(q) ||
          product.description?.toLowerCase().includes(q) ||
          product.handle?.toLowerCase().includes(q) ||
          product.categories?.some((c) => c.name?.toLowerCase().includes(q))
        if (!matchesSearch) return false
      }

      if (!isCategoryPage && selectedCategory !== "all") {
        const matchesCategory = product.categories?.some(
          (c) => c.id === selectedCategory || c.handle === selectedCategory
        )
        if (!matchesCategory) return false
      }

      if (selectedWeight !== "all") {
        const opt = WEIGHT_OPTIONS.find((w) => w.id === selectedWeight)
        if (opt) {
          const hasVariant = product.variants?.some((v) =>
            opt.matches(
              v.title || "",
              (product.metadata?.weight as string) ||
                (product.weight ? `${product.weight}g` : "")
            )
          )
          if (!hasVariant) return false
        }
      }

      if (onlyDiscount && !isProductDiscounted(product)) return false
      if (onlyInStock && !isProductInStock(product)) return false

      const [currentMin, currentMax] = priceRange
      const hasPriceInRange = product.variants?.some((v: any) => {
        const amt = v.calculated_price?.calculated_amount
        if (typeof amt !== "number" || isNaN(amt)) return false
        return amt >= currentMin && amt <= currentMax
      })
      return Boolean(hasPriceInRange)
    })

    result.sort((a, b) => {
      if (sortBy === "price_asc") return getProductMinPrice(a) - getProductMinPrice(b)
      if (sortBy === "price_desc") return getProductMaxPrice(b) - getProductMaxPrice(a)
      if (sortBy === "oldest") {
        const dateA = a.created_at ? new Date(a.created_at).getTime() : 0
        const dateB = b.created_at ? new Date(b.created_at).getTime() : 0
        return dateA - dateB
      }
      if (sortBy === "offer") {
        const isOfferA =
          a.tags?.some((t) => t.value?.toLowerCase().includes("offer")) || false
        const isOfferB =
          b.tags?.some((t) => t.value?.toLowerCase().includes("offer")) || false
        return (isOfferB ? 1 : 0) - (isOfferA ? 1 : 0)
      }
      const dateA = a.created_at ? new Date(a.created_at).getTime() : 0
      const dateB = b.created_at ? new Date(b.created_at).getTime() : 0
      return dateB - dateA
    })

    return result
  }, [
    products,
    searchQuery,
    isCategoryPage,
    selectedCategory,
    selectedWeight,
    onlyDiscount,
    onlyInStock,
    priceRange,
    sortBy,
  ])

  const activeFiltersCount = useMemo(() => {
    let count = 0
    if (!isCategoryPage && selectedCategory !== "all") count++
    if (selectedWeight !== "all") count++
    if (onlyDiscount) count++
    if (onlyInStock) count++
    if (priceRange[0] > minPossiblePrice || priceRange[1] < maxPossiblePrice) count++
    if (searchQuery.trim()) count++
    return count
  }, [
    isCategoryPage,
    selectedCategory,
    selectedWeight,
    onlyDiscount,
    onlyInStock,
    priceRange,
    searchQuery,
    minPossiblePrice,
    maxPossiblePrice,
  ])

  const handleResetFilters = () => {
    setSelectedCategory("all")
    setSelectedWeight("all")
    setOnlyDiscount(false)
    setOnlyInStock(false)
    setPriceRange([minPossiblePrice, maxPossiblePrice])
    setSearchQuery("")
    setSortBy("default")
  }

  const activeCategoryName = useMemo(() => {
    if (selectedCategory === "all") return null
    const found = categories.find(
      (c) => c.id === selectedCategory || c.handle === selectedCategory
    )
    return found ? found.name?.trim() || null : selectedCategory
  }, [selectedCategory, categories])

  const activeWeightName = useMemo(() => {
    if (selectedWeight === "all") return null
    const found = WEIGHT_OPTIONS.find((w) => w.id === selectedWeight)
    return found ? found.label : selectedWeight
  }, [selectedWeight])

  const displayedProducts = useMemo(() => {
    if (itemsPerPage === "default") return filteredProducts
    const limit = parseInt(itemsPerPage, 10)
    return isNaN(limit) ? filteredProducts : filteredProducts.slice(0, limit)
  }, [filteredProducts, itemsPerPage])

  return {
    isCategoryPage,
    minPossiblePrice,
    maxPossiblePrice,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedWeight,
    setSelectedWeight,
    onlyDiscount,
    setOnlyDiscount,
    onlyInStock,
    setOnlyInStock,
    priceRange,
    setPriceRange,
    sortBy,
    setSortBy,
    itemsPerPage,
    setItemsPerPage,
    handleCategoryChange,
    handleResetFilters,
    categoryCounts,
    weightCounts,
    discountCount,
    inStockCount,
    filteredProducts,
    displayedProducts,
    activeFiltersCount,
    activeCategoryName,
    activeWeightName,
    currentSortLabel: SORT_LABELS[sortBy] || "সাজান",
    currentLimitLabel: LIMIT_LABELS[itemsPerPage] || "সব মধু",
  }
}
