"use client"

import { Badge, Heading, Input, Label, Text } from "@medusajs/ui"
import React, { useState, useTransition, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

import { applyPromotions } from "@lib/data/cart"
import { useQueryClient } from "@tanstack/react-query"
import { CART_QUERY_KEY } from "@lib/context/cart-context"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import Trash from "@modules/common/icons/trash"

type DiscountCodeProps = {
  cart: HttpTypes.StoreCart & {
    promotions: HttpTypes.StorePromotion[]
  }
}

const DiscountCode: React.FC<DiscountCodeProps> = ({ cart }) => {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [isPending, startTransition] = useTransition()
  const [isOpen, setIsOpen] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [codeValue, setCodeValue] = useState("")
  const [isApplying, setIsApplying] = useState(false)
  const [removingCode, setRemovingCode] = useState<string | null>(null)

  const [promotionsList, setPromotionsList] = useState<HttpTypes.StorePromotion[]>(() => {
    return cart?.promotions || []
  })

  const wasPendingRef = useRef(false)
  const pendingPromotionsRef = useRef<HttpTypes.StorePromotion[] | null>(null)

  // Strict Sequential Lock & Mutex:
  // If ANY operation (applying or removing) is active or transition is pending, lock everything!
  const isPromoBusy = isApplying || Boolean(removingCode) || isPending
  const isApplyLoading = isApplying || (isPending && !removingCode)
  const isRemoveLoading = (code: string) => removingCode === code

  // Broadcast promo busy state across components so checkout submit button is locked until promo finishes
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("checkout:promo-busy", {
          detail: { busy: isPromoBusy },
        })
      )
    }
  }, [isPromoBusy])

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("checkout:promo-busy", {
            detail: { busy: false },
          })
        )
      }
    }
  }, [])

  // Sync with Server Component cart promotions when NOT in the middle of a user action
  useEffect(() => {
    if (!isPromoBusy) {
      setPromotionsList(cart?.promotions || [])
    }
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("purehoney_promotions")
      } catch {}
    }
  }, [cart?.promotions, isPromoBusy])

  // Listen to broadcast events from other components
  useEffect(() => {
    const handlePromoUpdated = (e: Event) => {
      const detail = (e as CustomEvent).detail
      if (detail && Array.isArray(detail.promotions) && !isPromoBusy) {
        setPromotionsList(detail.promotions)
      }
    }
    window.addEventListener("cart:promo-updated", handlePromoUpdated)
    return () => window.removeEventListener("cart:promo-updated", handlePromoUpdated)
  }, [isPromoBusy])

  // Track startTransition(() => router.refresh()) completion:
  // ONLY release lock and clear loading states when router.refresh() has fully settled & committed to DOM!
  useEffect(() => {
    if (isPending) {
      wasPendingRef.current = true
    } else if (wasPendingRef.current) {
      wasPendingRef.current = false
      if (pendingPromotionsRef.current !== null) {
        setPromotionsList(pendingPromotionsRef.current)
        pendingPromotionsRef.current = null
      }
      setIsApplying(false)
      setRemovingCode(null)
      setIsOpen(false)
    }
  }, [isPending])

  // Safety timer: Never leave user locked out if transition never fires or network hangs
  useEffect(() => {
    if (isApplying || removingCode) {
      const timer = setTimeout(() => {
        setIsApplying(false)
        setRemovingCode(null)
      }, 8000)
      return () => clearTimeout(timer)
    }
  }, [isApplying, removingCode])

  const removePromotionCode = async (code: string) => {
    if (isPromoBusy) return // STRICT SEQUENTIAL LOCK: only one add or remove action at a time!
    setRemovingCode(code)
    setErrorMessage("")

    const validPromotions = promotionsList.filter(
      (promotion) => promotion.code !== code
    )

    try {
      const res = await applyPromotions(
        validPromotions.filter((p) => p.code !== undefined).map((p) => p.code!)
      )
      if (res && !res.success) {
        setErrorMessage(res.error || "প্রোমো কোড মুছতে সমস্যা হয়েছে।")
        setRemovingCode(null)
      } else {
        const updatedPromos = res?.cart?.promotions ?? validPromotions
        const updatedDiscountTotal = res?.cart?.discount_total ?? 0
        if (res?.cart) {
          queryClient.setQueryData(CART_QUERY_KEY, res.cart)
        }

        // 1. Instantly broadcast calculated discount & totals to CheckoutSummary
        window.dispatchEvent(
          new CustomEvent("cart:promo-updated", {
            detail: {
              promotions: updatedPromos,
              discount_total: updatedDiscountTotal,
              subtotal: res?.cart?.subtotal,
              total: res?.cart?.total,
            },
          })
        )

        // 2. Queue updated promotions to commit only after server refresh settles
        pendingPromotionsRef.current = updatedPromos

        // 3. Keep spinner "মুছছে..." spinning until server component renders new DOM
        startTransition(() => {
          router.refresh()
        })
      }
    } catch (e: any) {
      setErrorMessage("প্রোমো কোড মুছতে সমস্যা হয়েছে।")
      setRemovingCode(null)
    }
  }

  const handleApplyPromotion = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isPromoBusy) return // STRICT SEQUENTIAL LOCK: only one add or remove action at a time!
    setErrorMessage("")

    const cleanCode = codeValue.trim()
    if (!cleanCode) {
      setErrorMessage("দয়া করে একটি সঠিক প্রোমো কোড লিখুন।")
      return
    }

    if (promotionsList.some((p) => p.code?.toLowerCase() === cleanCode.toLowerCase())) {
      setErrorMessage("এই প্রোমো কোডটি ইতিমধ্যে প্রয়োগ করা হয়েছে।")
      return
    }

    const currentCodes = promotionsList
      .filter((p) => p.code !== undefined)
      .map((p) => p.code!)
    const updatedCodes = [...currentCodes, cleanCode]

    setIsApplying(true)

    try {
      const res = await applyPromotions(updatedCodes)
      if (res && !res.success) {
        setErrorMessage(
          res.error ||
            "প্রোমো কোডটি সঠিক নয় বা এর মেয়াদ শেষ হয়ে গেছে। দয়া করে সঠিক কোড দিন।"
        )
        setIsApplying(false)
      } else {
        const updatedPromos = res?.cart?.promotions || []
        const updatedDiscountTotal = res?.cart?.discount_total ?? 0
        if (res?.cart) {
          queryClient.setQueryData(CART_QUERY_KEY, res.cart)
        }

        // 1. Instantly broadcast calculated discount & totals to CheckoutSummary
        window.dispatchEvent(
          new CustomEvent("cart:promo-updated", {
            detail: {
              promotions: updatedPromos,
              discount_total: updatedDiscountTotal,
              subtotal: res?.cart?.subtotal,
              total: res?.cart?.total,
            },
          })
        )

        // 2. Queue updated promotions to commit only after server refresh settles
        pendingPromotionsRef.current = updatedPromos
        setCodeValue("")
        setErrorMessage("")

        // 3. Keep spinner "প্রয়োগ হচ্ছে..." spinning until server component renders new DOM
        startTransition(() => {
          router.refresh()
        })
      }
    } catch (err: any) {
      setErrorMessage(
        "প্রোমো কোডটি সঠিক নয় বা এর মেয়াদ শেষ হয়ে গেছে। দয়া করে সঠিক কোড দিন।"
      )
      setIsApplying(false)
    }
  }

  return (
    <div className="w-full bg-white dark:bg-zinc-900 flex flex-col">
      <div className="txt-medium">
        <form onSubmit={handleApplyPromotion} className="w-full mb-5">
          <Label className="flex gap-x-1 my-2 items-center">
            <button
              onClick={() => {
                if (!isPromoBusy) setIsOpen(!isOpen)
              }}
              type="button"
              disabled={isPromoBusy}
              className="txt-medium text-amber-700 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300 font-semibold hover:underline flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none"
              data-testid="add-discount-button"
            >
              <span>🏷️</span>
              <span>প্রোমো কোড যোগ করুন</span>
            </button>
          </Label>

          {isOpen && (
            <>
              <div className="flex w-full gap-x-2 mt-2">
                <Input
                  className="size-full"
                  id="promotion-input"
                  name="code"
                  type="text"
                  value={codeValue}
                  onChange={(e) => {
                    setCodeValue(e.target.value)
                    if (errorMessage) setErrorMessage("")
                  }}
                  disabled={isPromoBusy}
                  placeholder="কুপন বা প্রোমো কোড লিখুন"
                  autoFocus={false}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  data-testid="discount-input"
                />
                <button
                  type="submit"
                  disabled={isPromoBusy || !codeValue.trim()}
                  className="h-10 px-5 rounded-lg bg-stone-800 hover:bg-stone-900 text-white font-medium text-sm flex items-center justify-center gap-1.5 shrink-0 transition-colors disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                  data-testid="discount-apply-button"
                >
                  {isApplyLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>প্রয়োগ হচ্ছে...</span>
                    </>
                  ) : (
                    <span>প্রয়োগ করুন</span>
                  )}
                </button>
              </div>

              {errorMessage && (
                <div
                  className="mt-2.5 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-xs font-medium flex items-center gap-2"
                  data-testid="discount-error-message"
                >
                  <span className="text-sm shrink-0">⚠️</span>
                  <span className="leading-relaxed">{errorMessage}</span>
                </div>
              )}
            </>
          )}
        </form>

        {promotionsList.length > 0 && (
          <div className="w-full flex items-center">
            <div className="flex flex-col w-full">
              <Heading className="txt-medium mb-2 font-semibold text-gray-800 dark:text-zinc-200">
                প্রোমো কোড যুক্ত হয়েছে:
              </Heading>

              {promotionsList.map((promotion) => {
                const isThisRemoving = isRemoveLoading(promotion.code || "")

                return (
                  <div
                    key={promotion.id || promotion.code}
                    className="flex items-center justify-between w-full max-w-full mb-2 bg-emerald-50 dark:bg-emerald-950/40 p-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800"
                    data-testid="discount-row"
                  >
                    <Text className="flex gap-x-1 items-baseline txt-small-plus w-4/5 pr-1 text-emerald-900 dark:text-emerald-200">
                      <span className="truncate flex items-center gap-2" data-testid="discount-code">
                        <Badge
                          color={promotion.is_automatic ? "green" : "grey"}
                          size="small"
                        >
                          {promotion.code}
                        </Badge>{" "}
                        (
                        {promotion.application_method?.value !== undefined &&
                          promotion.application_method.currency_code !==
                            undefined && (
                            <>
                              {promotion.application_method.type ===
                              "percentage"
                                ? `${promotion.application_method.value}%`
                                : convertToLocale({
                                    amount: +promotion.application_method.value,
                                    currency_code:
                                      promotion.application_method
                                        .currency_code,
                                  })}
                            </>
                          )}
                        )
                      </span>
                    </Text>
                    {!promotion.is_automatic && (
                      <div className="shrink-0 flex items-center">
                        {isThisRemoving ? (
                          <div className="flex items-center gap-1.5 text-red-600 dark:text-red-400 font-semibold text-xs px-2 py-1 bg-red-50 dark:bg-red-950/60 rounded-md">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-red-600 shrink-0" />
                            <span>মুছছে...</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="flex items-center gap-1 text-red-600 hover:text-red-700 dark:text-red-400 px-2 py-1 rounded-md hover:bg-red-100/60 dark:hover:bg-red-950/60 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer text-xs font-semibold"
                            disabled={isPromoBusy}
                            onClick={() => {
                              if (!promotion.code || isPromoBusy) return
                              removePromotionCode(promotion.code)
                            }}
                            data-testid="remove-discount-button"
                            title="প্রোমো কোড মুছুন"
                          >
                            <Trash size={14} />
                            <span>মুছুন</span>
                            <span className="sr-only">
                              Remove discount code from order
                            </span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default DiscountCode
