"use client"

import React from "react"
import { ListFilter, X } from "lucide-react"

type MobileFilterDrawerProps = {
  isOpen: boolean
  onClose: () => void
  onResetFilters: () => void
  filteredCount: number
  children: React.ReactNode
}

export default function MobileFilterDrawer({
  isOpen,
  onClose,
  onResetFilters,
  filteredCount,
  children,
}: MobileFilterDrawerProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 lg:hidden flex justify-start">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />

      <div className="relative w-[85%] max-w-[320px] bg-white dark:bg-zinc-900 h-full overflow-y-auto p-4 shadow-2xl flex flex-col justify-between z-10 animate-in slide-in-from-left duration-250">
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <ListFilter className="w-4 h-4 text-orange-500 stroke-[2.5]" />
              <span className="font-extrabold text-sm sm:text-base text-zinc-900 dark:text-zinc-100 uppercase tracking-wide">
                FILTERS
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-full text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
              aria-label="Close filters drawer"
            >
              <X className="w-5 h-5 stroke-[2.5]" />
            </button>
          </div>

          {children}
        </div>

        <div className="pt-4 mt-6 border-t border-zinc-200 dark:border-zinc-800 flex items-center gap-2 sticky bottom-0 bg-white dark:bg-zinc-900 pb-2">
          <button
            type="button"
            onClick={onResetFilters}
            className="flex-1 py-2.5 px-3 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-bold text-xs cursor-pointer"
          >
            রিসেট
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-2 py-2.5 px-4 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-md cursor-pointer"
          >
            {filteredCount}টি মধু দেখুন
          </button>
        </div>
      </div>
    </div>
  )
}
