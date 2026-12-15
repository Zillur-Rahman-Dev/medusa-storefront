"use client"

import React, { useEffect, useRef } from "react"
import { HttpTypes } from "@medusajs/types"
import { RotateCcw, X } from "lucide-react"
import { useCart } from "@lib/hooks/use-cart"
import EmptyCartMessage from "../components/empty-cart-message"
import { InlineSkeleton } from "../components/shared"
import ItemsTemplate from "./items"
import Summary from "./summary"

const CartTemplate = ({}: {
  initialCart?: HttpTypes.StoreCart | null
  customer?: HttpTypes.StoreCustomer | null
}) => {
  const {
    items,
    isInitialLoading,
    toastMessage,
    undoItem,
    dismissToast,
    dismissUndo,
    undoLastDelete,
    reconcileCartWithCloudflare,
  } = useCart()

  const didReconcileRef = useRef(false)

  // Check Cloudflare catalog for updated titles, prices, discounts, and stock when Cart Page opens
  useEffect(() => {
    if (isInitialLoading || didReconcileRef.current) return
    didReconcileRef.current = true
    if (items.length > 0) {
      void reconcileCartWithCloudflare()
    }
  }, [isInitialLoading, items.length, reconcileCartWithCloudflare])

  const hasItems = items.length > 0

  return (
    <div className="py-5 sm:py-10">
      <div className="content-container" data-testid="cart-container">
        {toastMessage && (
          <div className="mb-4 px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-200 text-xs sm:text-sm font-medium flex items-center justify-between gap-3">
            <span>⚠️ {toastMessage}</span>
            <button
              type="button"
              onClick={dismissToast}
              className="p-0.5 hover:opacity-75 cursor-pointer"
              aria-label="বার্তা বন্ধ করুন"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {undoItem && (
          <div className="mb-4 px-4 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-800 text-white text-xs sm:text-sm flex items-center justify-between gap-3">
            <span className="truncate">“{undoItem.title}” কার্ট থেকে সরানো হয়েছে</span>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={undoLastDelete}
                className="inline-flex items-center gap-1 text-orange-400 hover:text-orange-300 font-bold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                ফিরিয়ে আনুন
              </button>
              <button
                type="button"
                onClick={dismissUndo}
                className="text-zinc-400 hover:text-white cursor-pointer"
                aria-label="বন্ধ করুন"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {isInitialLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 lg:gap-10">
            <div className="space-y-4 py-4">
              <InlineSkeleton className="h-8 w-44 block" />
              {[1, 2, 3].map((k) => (
                <div key={k} className="flex items-center gap-4 py-3 border-b border-zinc-100 dark:border-zinc-800">
                  <InlineSkeleton className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl shrink-0" />
                  <div className="flex-1 space-y-2">
                    <InlineSkeleton className="h-4 w-2/3 block" />
                    <InlineSkeleton className="h-4 w-1/3 block" />
                  </div>
                  <InlineSkeleton className="h-5 w-20 shrink-0" />
                </div>
              ))}
            </div>
            <div className="py-4 space-y-4">
              <InlineSkeleton className="h-7 w-36 block" />
              <InlineSkeleton className="h-28 w-full rounded-xl block" />
              <InlineSkeleton className="h-12 w-full rounded-xl block" />
            </div>
          </div>
        ) : hasItems ? (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-5 lg:gap-8 items-start">
            <div className="flex flex-col bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-4 sm:p-6 gap-y-4">
              <ItemsTemplate items={items} />
            </div>

            <div className="relative">
              <div className="flex flex-col gap-y-6 lg:sticky lg:top-20 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-4 sm:p-6">
                <Summary />
              </div>
            </div>
          </div>
        ) : (
          <div>
            <EmptyCartMessage />
          </div>
        )}
      </div>
    </div>
  )
}

export default CartTemplate
