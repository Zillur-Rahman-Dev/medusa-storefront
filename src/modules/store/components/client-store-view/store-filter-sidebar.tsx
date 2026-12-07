"use client"

import React from "react"
import { HttpTypes } from "@medusajs/types"
import { X } from "lucide-react"
import PriceRangeSlider from "../price-range-slider"
import WeightFilter from "../weight-filter"
import CategoryFilter from "../category-filter"
import OfferAvailabilityFilter from "../offer-availability-filter"

type StoreFilterSidebarProps = {
  activeFiltersCount: number
  onResetFilters: () => void
  minPossiblePrice: number
  maxPossiblePrice: number
  priceRange: [number, number]
  onChangePriceRange: (val: [number, number]) => void
  isCategoryPage: boolean
  categories: HttpTypes.StoreProductCategory[]
  selectedCategory: string
  onChangeCategory: (cat: string) => void
  categoryCounts: Record<string, number>
  selectedWeight: string
  onChangeWeight: (w: string) => void
  weightCounts: Record<string, number>
  onlyDiscount: boolean
  onChangeDiscount: (val: boolean) => void
  onlyInStock: boolean
  onChangeInStock: (val: boolean) => void
  discountCount: number
  inStockCount: number
}

export default function StoreFilterSidebar({
  activeFiltersCount,
  onResetFilters,
  minPossiblePrice,
  maxPossiblePrice,
  priceRange,
  onChangePriceRange,
  isCategoryPage,
  categories,
  selectedCategory,
  onChangeCategory,
  categoryCounts,
  selectedWeight,
  onChangeWeight,
  weightCounts,
  onlyDiscount,
  onChangeDiscount,
  onlyInStock,
  onChangeInStock,
  discountCount,
  inStockCount,
}: StoreFilterSidebarProps) {
  return (
    <>
      {activeFiltersCount > 0 && (
        <button
          type="button"
          onClick={onResetFilters}
          className="w-full py-2.5 px-4 rounded-lg bg-[#e52d27] hover:bg-[#c91f1a] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all duration-200 uppercase tracking-wide cursor-pointer"
        >
          <X className="w-4 h-4 stroke-[3]" />
          <span>সব ফিল্টার মুছুন</span>
        </button>
      )}

      <PriceRangeSlider
        min={minPossiblePrice}
        max={maxPossiblePrice}
        value={priceRange}
        onChange={onChangePriceRange}
        step={50}
      />

      {!isCategoryPage && (
        <CategoryFilter
          categories={categories}
          selectedCategory={selectedCategory}
          onChange={onChangeCategory}
          productCounts={categoryCounts}
        />
      )}

      <WeightFilter
        selectedWeight={selectedWeight}
        onChange={onChangeWeight}
        productCounts={weightCounts}
      />

      <OfferAvailabilityFilter
        onlyDiscount={onlyDiscount}
        onChangeDiscount={onChangeDiscount}
        onlyInStock={onlyInStock}
        onChangeInStock={onChangeInStock}
        discountCount={discountCount}
        inStockCount={inStockCount}
      />
    </>
  )
}
