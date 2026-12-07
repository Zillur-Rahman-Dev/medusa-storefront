"use client"

import React, { useState } from "react"
import { HttpTypes } from "@medusajs/types"
import { X, SlidersHorizontal, ListFilter, ArrowUpDown, Eye } from "lucide-react"

import ProductPreview from "@modules/products/components/product-preview"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ActiveFilterChips from "./active-filter-chips"
import StoreFilterSidebar from "./store-filter-sidebar"
import MobileFilterDrawer from "./mobile-filter-drawer"
import { StoreSortOption, useStoreFilters } from "./use-store-filters"

export type { StoreSortOption }

type ClientStoreViewProps = {
  products: HttpTypes.StoreProduct[]
  categories: HttpTypes.StoreProductCategory[]
  region: HttpTypes.StoreRegion
  countryCode: string
  title?: string
  breadcrumb?: string
}

export default function ClientStoreView({
  products,
  categories,
  region,
  countryCode,
  title,
  breadcrumb,
}: ClientStoreViewProps) {
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false)

  const {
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
    currentSortLabel,
    currentLimitLabel,
  } = useStoreFilters({ products, categories, countryCode })

  const sharedChipProps = {
    searchQuery,
    onClearSearch: () => setSearchQuery(""),
    isCategoryPage,
    activeCategoryName,
    onClearCategory: () => setSelectedCategory("all"),
    activeWeightName,
    onClearWeight: () => setSelectedWeight("all"),
    onlyDiscount,
    onClearDiscount: () => setOnlyDiscount(false),
    onlyInStock,
    onClearInStock: () => setOnlyInStock(false),
    priceRange,
    minPossiblePrice,
    maxPossiblePrice,
    onClearPrice: () => setPriceRange([minPossiblePrice, maxPossiblePrice]),
  }

  const sharedSidebarProps = {
    activeFiltersCount,
    onResetFilters: handleResetFilters,
    minPossiblePrice,
    maxPossiblePrice,
    priceRange,
    onChangePriceRange: setPriceRange,
    isCategoryPage,
    categories,
    selectedCategory,
    onChangeCategory: handleCategoryChange,
    categoryCounts,
    selectedWeight,
    onChangeWeight: setSelectedWeight,
    weightCounts,
    onlyDiscount,
    onChangeDiscount: setOnlyDiscount,
    onlyInStock,
    onChangeInStock: setOnlyInStock,
    discountCount,
    inStockCount,
  }

  return (
    <div className="bg-zinc-50/50 dark:bg-zinc-950 min-h-screen py-5 sm:py-8">
      <div className="content-container">
        {/* Breadcrumb & Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 sm:pb-4 text-xs text-zinc-500 border-b border-zinc-200 dark:border-zinc-800 mb-4">
          <h1 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            {title || "আমাদের সকল খাঁটি মধু"}
          </h1>
          <div className="flex items-center gap-1.5 text-xs sm:text-sm">
            <LocalizedClientLink href="/" className="hover:text-[#f26522] transition-colors">
              হোম
            </LocalizedClientLink>
            <span>&gt;</span>
            <span className="text-zinc-900 dark:text-zinc-100 font-semibold">
              {breadcrumb || title || "স্টোর"}
            </span>
          </div>
        </div>

        {/* MOBILE TOP CONTROLS BAR */}
        <div className="lg:hidden mb-3">
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setIsMobileDrawerOpen(true)}
              className="flex items-center justify-center gap-1 py-2 px-1.5 rounded-lg border-2 border-orange-500 bg-white dark:bg-zinc-900 text-orange-500 font-bold text-xs shadow-xs active:scale-95 transition-all cursor-pointer"
            >
              <ListFilter className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />
              <span className="truncate">ফিল্টার</span>
              {activeFiltersCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-orange-500 text-white text-[10px] flex items-center justify-center font-black shrink-0 ml-0.5">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as StoreSortOption)}
                className="absolute inset-0 w-full h-full opacity-0 z-10 cursor-pointer"
                aria-label="Sort products"
              >
                <option value="default">সাধারণ সাজান (Default)</option>
                <option value="latest">নতুন মধু (Latest)</option>
                <option value="oldest">পুরাতন মধু (Oldest)</option>
                <option value="price_asc">দাম: কম থেকে বেশি (Low to High)</option>
                <option value="price_desc">দাম: বেশি থেকে কম (High to Low)</option>
                <option value="offer">অফার প্রোডাক্ট (Offers)</option>
              </select>
              <div className="w-full h-full py-2 px-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-1 min-w-0 truncate">
                  <ArrowUpDown className="w-3 h-3 text-zinc-500 shrink-0" />
                  <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 truncate">
                    {currentSortLabel}
                  </span>
                </div>
                <span className="text-[9px] text-zinc-400 shrink-0 ml-0.5">▼</span>
              </div>
            </div>

            <div className="relative">
              <select
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(e.target.value)}
                className="absolute inset-0 w-full h-full opacity-0 z-10 cursor-pointer"
                aria-label="Products per page"
              >
                <option value="default">সব মধু দেখুন (All)</option>
                <option value="16">১৬টি করে দেখুন (16)</option>
                <option value="20">২০টি করে দেখুন (20)</option>
                <option value="24">২৪টি করে দেখুন (24)</option>
                <option value="36">৩৬টি করে দেখুন (36)</option>
              </select>
              <div className="w-full h-full py-2 px-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-1 min-w-0 truncate">
                  <Eye className="w-3 h-3 text-orange-500 shrink-0" />
                  <span className="text-xs font-bold text-orange-600 dark:text-orange-400 truncate">
                    {currentLimitLabel}
                  </span>
                </div>
                <span className="text-[9px] text-orange-500 shrink-0 ml-0.5">▼</span>
              </div>
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5 text-xs">
            <span className="text-zinc-600 dark:text-zinc-400 font-semibold">
              মোট <span className="font-extrabold text-orange-600">{filteredProducts.length}টি</span> মধু পাওয়া গেছে
            </span>
            {activeFiltersCount > 0 && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-red-600 font-bold text-xs hover:underline cursor-pointer"
              >
                রিসেট করুন
              </button>
            )}
          </div>
        </div>

        {/* DESKTOP TOP BAR */}
        <div className="hidden lg:flex items-center justify-between py-2.5 px-4 mb-4 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 shadow-sm">
          <div className="flex items-center gap-3 flex-wrap min-w-0">
            <span className="text-xs sm:text-sm font-bold text-zinc-800 dark:text-zinc-200 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 px-3 py-1 rounded-lg shrink-0">
              মোট {filteredProducts.length}টি মধু
            </span>
            {activeFiltersCount > 0 && (
              <ActiveFilterChips variant="desktop" {...sharedChipProps} />
            )}
          </div>

          <div className="flex items-center gap-4 shrink-0 ml-4">
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-semibold text-zinc-600 dark:text-zinc-300">
                সাজান :
              </span>
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as StoreSortOption)}
                  className="py-1.5 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/60 text-xs sm:text-sm font-semibold text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-orange-500 shadow-sm cursor-pointer"
                >
                  <option value="default">সাধারণ সাজান</option>
                  <option value="latest">নতুন মধু (সর্বশেষ)</option>
                  <option value="oldest">পুরাতন মধু</option>
                  <option value="price_asc">দাম: কম থেকে বেশি</option>
                  <option value="price_desc">দাম: বেশি থেকে কম</option>
                  <option value="offer">অফার প্রোডাক্ট</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-semibold text-zinc-600 dark:text-zinc-300">
                প্রদর্শন :
              </span>
              <div className="relative">
                <select
                  value={itemsPerPage}
                  onChange={(e) => setItemsPerPage(e.target.value)}
                  className="py-1.5 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs sm:text-sm font-bold text-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 shadow-sm cursor-pointer"
                >
                  <option value="default">সব মধু (সবগুলো)</option>
                  <option value="16">১৬টি করে</option>
                  <option value="20">২০টি করে</option>
                  <option value="24">২৪টি করে</option>
                  <option value="36">৩৬টি করে</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* MOBILE ACTIVE FILTER TAGS */}
        {activeFiltersCount > 0 && (
          <ActiveFilterChips variant="mobile" {...sharedChipProps} />
        )}

        {/* MAIN LAYOUT: Sidebar + Product Grid */}
        <div className="flex flex-col lg:flex-row lg:items-start gap-8">
          <aside className="hidden lg:block w-72 shrink-0 space-y-4 sticky top-20">
            <StoreFilterSidebar {...sharedSidebarProps} />
          </aside>

          <main className="flex-1 min-w-0">
            {displayedProducts.length === 0 ? (
              <div className="bg-white dark:bg-zinc-900 rounded-2xl p-8 sm:p-12 text-center border border-zinc-200 dark:border-zinc-800 shadow-sm max-w-lg mx-auto my-8">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-orange-50 dark:bg-orange-950/60 flex items-center justify-center text-orange-500">
                  <SlidersHorizontal className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                  কোনো মধু পাওয়া যায়নি
                </h3>
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-xs mx-auto">
                  আপনার নির্বাচিত ফিল্টার বা দামের সীমার সাথে মিল রেখে কোনো পণ্য পাওয়া যায়নি।
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#e52d27] hover:bg-[#c91f1a] text-white font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer"
                >
                  <X className="w-4 h-4 stroke-[3]" />
                  <span>সব ফিল্টার মুছুন</span>
                </button>
              </div>
            ) : (
              <ul
                className="grid grid-cols-2 sm:grid-cols-3 small:grid-cols-4 medium:grid-cols-4 gap-3 sm:gap-4"
                data-testid="products-list"
              >
                {displayedProducts.map((product) => (
                  <li key={product.id}>
                    <ProductPreview
                      product={product}
                      region={region}
                      selectedWeight={selectedWeight}
                    />
                  </li>
                ))}
              </ul>
            )}
          </main>
        </div>
      </div>

      <MobileFilterDrawer
        isOpen={isMobileDrawerOpen}
        onClose={() => setIsMobileDrawerOpen(false)}
        onResetFilters={handleResetFilters}
        filteredCount={filteredProducts.length}
      >
        <StoreFilterSidebar {...sharedSidebarProps} />
      </MobileFilterDrawer>
    </div>
  )
}
