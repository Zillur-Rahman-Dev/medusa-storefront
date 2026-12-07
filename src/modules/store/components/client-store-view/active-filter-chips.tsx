"use client"

import React from "react"
import { X } from "lucide-react"
import { formatPrice } from "@lib/util/money"

type ActiveFilterChipsProps = {
  variant: "desktop" | "mobile"
  searchQuery: string
  onClearSearch: () => void
  isCategoryPage: boolean
  activeCategoryName: string | null
  onClearCategory: () => void
  activeWeightName: string | null
  onClearWeight: () => void
  onlyDiscount: boolean
  onClearDiscount: () => void
  onlyInStock: boolean
  onClearInStock: () => void
  priceRange: [number, number]
  minPossiblePrice: number
  maxPossiblePrice: number
  onClearPrice: () => void
}

type ChipSpec = {
  key: string
  label: string
  ariaLabel: string
  tone: "amber" | "orange" | "emerald"
  onClear: () => void
}

const TONE_CLASSES: Record<ChipSpec["tone"], string> = {
  amber:
    "bg-amber-50/90 dark:bg-amber-950/60 text-amber-950 dark:text-amber-200 border-amber-300 dark:border-amber-800",
  orange:
    "bg-orange-50 dark:bg-orange-950/60 text-orange-900 dark:text-orange-200 border-orange-300 dark:border-orange-800",
  emerald:
    "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border-emerald-300 dark:border-emerald-800",
}

export default function ActiveFilterChips({
  variant,
  searchQuery,
  onClearSearch,
  isCategoryPage,
  activeCategoryName,
  onClearCategory,
  activeWeightName,
  onClearWeight,
  onlyDiscount,
  onClearDiscount,
  onlyInStock,
  onClearInStock,
  priceRange,
  minPossiblePrice,
  maxPossiblePrice,
  onClearPrice,
}: ActiveFilterChipsProps) {
  const chips: ChipSpec[] = []

  if (searchQuery) {
    chips.push({
      key: "search",
      label: `সার্চ: “${searchQuery}”`,
      ariaLabel: "Remove search filter",
      tone: "amber",
      onClear: onClearSearch,
    })
  }
  if (!isCategoryPage && activeCategoryName) {
    chips.push({
      key: "category",
      label: `ক্যাটেগরি: ${activeCategoryName}`,
      ariaLabel: "Remove category filter",
      tone: "amber",
      onClear: onClearCategory,
    })
  }
  if (activeWeightName) {
    chips.push({
      key: "weight",
      label: `ওজন: ${activeWeightName}`,
      ariaLabel: "Remove weight filter",
      tone: "amber",
      onClear: onClearWeight,
    })
  }
  if (onlyDiscount) {
    chips.push({
      key: "discount",
      label: "অফার: ছাড়যুক্ত মধু",
      ariaLabel: "Remove discount filter",
      tone: "orange",
      onClear: onClearDiscount,
    })
  }
  if (onlyInStock) {
    chips.push({
      key: "stock",
      label: "প্রাপ্যতা: রেডি স্টক",
      ariaLabel: "Remove in stock filter",
      tone: "emerald",
      onClear: onClearInStock,
    })
  }
  if (priceRange[0] > minPossiblePrice || priceRange[1] < maxPossiblePrice) {
    chips.push({
      key: "price",
      label: `দাম: ${formatPrice(priceRange[0])} - ${formatPrice(priceRange[1])}`,
      ariaLabel: "Remove price filter",
      tone: "amber",
      onClear: onClearPrice,
    })
  }

  if (chips.length === 0) return null

  const isDesktop = variant === "desktop"

  return (
    <div
      className={
        isDesktop
          ? "flex items-center gap-2 flex-wrap border-l border-zinc-200 dark:border-zinc-800 pl-3"
          : "lg:hidden mb-3 flex flex-wrap items-center gap-1.5 text-xs"
      }
    >
      <span
        className={
          isDesktop
            ? "text-xs text-zinc-500 font-medium shrink-0"
            : "text-zinc-500 font-medium"
        }
      >
        সক্রিয় ফিল্টার:
      </span>

      {chips.map((chip) => (
        <span
          key={chip.key}
          className={`inline-flex items-center rounded-full text-xs font-semibold border ${
            isDesktop ? "gap-1.5 px-3 py-1 shadow-sm" : "gap-1 px-2.5 py-1"
          } ${TONE_CLASSES[chip.tone]}`}
        >
          <span>{chip.label}</span>
          <button
            type="button"
            onClick={chip.onClear}
            className="hover:text-red-500 p-0.5 cursor-pointer"
            aria-label={chip.ariaLabel}
          >
            <X className="w-3 h-3 stroke-[2.5]" />
          </button>
        </span>
      ))}
    </div>
  )
}
