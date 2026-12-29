"use client"

import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

export const REVIEW_STORE_STORAGE_KEY = "purehoney_review_store_v1"

export type SubmittedReviewRecord = {
  submittedAt: number
  status: "pending" | "submitted"
}

type ReviewStoreState = {
  reviewedProducts: Record<string, SubmittedReviewRecord>
  _hasHydrated: boolean
  setHasHydrated: (hydrated: boolean) => void
  markProductReviewed: (productId: string) => void
  hasReviewedProduct: (productId?: string) => boolean
}

export const useReviewStore = create<ReviewStoreState>()(
  persist(
    (set, get) => ({
      reviewedProducts: {},
      _hasHydrated: false,
      setHasHydrated: (hydrated) => set({ _hasHydrated: hydrated }),
      markProductReviewed: (productId) => {
        if (!productId) return
        set((state) => ({
          reviewedProducts: {
            ...state.reviewedProducts,
            [productId]: {
              submittedAt: Date.now(),
              status: "pending",
            },
          },
        }))
      },
      hasReviewedProduct: (productId) => {
        if (!productId) return false
        return Boolean(get().reviewedProducts[productId])
      },
    }),
    {
      name: REVIEW_STORE_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        reviewedProducts: state.reviewedProducts,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    }
  )
)
