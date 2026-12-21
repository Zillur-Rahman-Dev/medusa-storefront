"use client"

import { HttpTypes } from "@medusajs/types"
import Divider from "@modules/common/components/divider"
import OptionSelect from "@modules/products/components/product-actions/option-select"
import { isEqual } from "lodash"
import { useParams, usePathname, useSearchParams } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import ProductPrice from "../product-price"
import StockNotifyBox from "../stock-notify-box"
import { t } from "@lib/locales"
import {
  ShoppingBag,
  Truck,
  PhoneCall,
  ShieldCheck,
  RefreshCw,
  Loader2,
  Package,
  MessageCircle,
  ShoppingCart,
} from "lucide-react"
import { useCartItem } from "@lib/hooks/use-cart-item"
import { useCart } from "@lib/hooks/use-cart"
import { formatSize, formatSizeInBengali } from "@lib/util/money"

type ProductActionsProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  disabled?: boolean
}

const MAX_ITEM_QUANTITY = 20

const optionsAsKeymap = (
  variantOptions: HttpTypes.StoreProductVariant["options"]
) => {
  return variantOptions?.reduce((acc: Record<string, string>, varopt: any) => {
    acc[varopt.option_id] = varopt.value
    return acc
  }, {})
}

export default function ProductActions({
  product,
  disabled,
}: ProductActionsProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [options, setOptions] = useState<Record<string, string | undefined>>(
    () => {
      const urlVariantId = searchParams.get("v_id")
      const targetVariant =
        product.variants?.find((variant) => variant.id === urlVariantId) ||
        product.variants?.[0]

      return targetVariant ? optionsAsKeymap(targetVariant.options) ?? {} : {}
    }
  )
  const [isOrdering, setIsOrdering] = useState(false)
  const countryCode = (useParams().countryCode as string) || "bd"

  // Pre-select variant: Default to the 1st variant (or variant from URL `?v_id=...`)
  useEffect(() => {
    if (!product.variants || product.variants.length === 0) return

    const urlVariantId = searchParams.get("v_id")
    const targetVariant =
      product.variants.find((v) => v.id === urlVariantId) || product.variants[0]

    if (targetVariant) {
      const variantOptions = optionsAsKeymap(targetVariant.options) ?? {}
      setOptions((prev) =>
        isEqual(prev, variantOptions) ? prev : variantOptions
      )
    }
  }, [product.variants, searchParams])

  const selectedVariant = useMemo(() => {
    if (!product.variants || product.variants.length === 0) {
      return
    }

    return product.variants.find((v) => {
      const variantOptions = optionsAsKeymap(v.options)
      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  const { quantity } = useCartItem(selectedVariant?.id, product.handle)
  const { addItem, updateItemQuantity, deleteItem, flushSync, toastMessage, dismissToast } = useCart()

  // update the options when a variant is selected
  const setOptionValue = (optionId: string, value: string) => {
    setOptions((prev) => ({
      ...prev,
      [optionId]: value,
    }))
  }

  // check if the selected options produce a valid variant
  const isValidVariant = useMemo(() => {
    return product.variants?.some((v) => {
      const variantOptions = optionsAsKeymap(v.options)
      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString())
    const value = isValidVariant ? selectedVariant?.id : null

    if (params.get("v_id") === value) {
      return
    }

    if (value) {
      params.set("v_id", value)
    } else {
      params.delete("v_id")
    }

    window.history.replaceState(null, "", pathname + "?" + params.toString())
  }, [selectedVariant, isValidVariant])

  // check if the selected variant is in stock
  const inStock = useMemo(() => {
    if (selectedVariant && !selectedVariant.manage_inventory) {
      return true
    }

    if (selectedVariant?.allow_backorder) {
      return true
    }

    if (
      selectedVariant?.manage_inventory &&
      (selectedVariant?.inventory_quantity || 0) > 0
    ) {
      return true
    }

    return false
  }, [selectedVariant])

  // 1. Add to Cart with instant Optimistic UI feedback & Stepper transform
  const handleAddToCart = () => {
    if (!selectedVariant?.id || isOrdering) return null

    addItem({
      variantId: selectedVariant.id,
      productId: product.id,
      quantity: 1,
      title: product.title,
      variantTitle: selectedVariant.title || undefined,
      price: rawPrice,
      originalPrice: regularPrice,
      thumbnail: selectedVariant.thumbnail || product.thumbnail || product.images?.[0]?.url,
      handle: product.handle,
      openDrawer: false,
    })
  }

  // 2. Increment Stepper [ + ]
  const handleIncrement = () => {
    if (!selectedVariant?.id || isOrdering) return null
    if (quantity >= MAX_ITEM_QUANTITY) return null
    updateItemQuantity(
      selectedVariant.id,
      Math.min(MAX_ITEM_QUANTITY, quantity + 1)
    )
  }

  // 3. Decrement Stepper [ - ]
  const handleDecrement = () => {
    if (!selectedVariant?.id || isOrdering) return null
    if (quantity > 1) {
      updateItemQuantity(selectedVariant.id, quantity - 1)
    } else {
      deleteItem(selectedVariant.id)
    }
  }

  // direct checkout: immediate feedback and fast route to /checkout with full sync
  const handleDirectCheckout = async () => {
    if (!selectedVariant?.id || isOrdering) return
    setIsOrdering(true)

    if (quantity === 0) {
      addItem({
        variantId: selectedVariant.id,
        productId: product.id,
        quantity: 1,
        title: product.title,
        variantTitle: selectedVariant.title || undefined,
        price: rawPrice,
        originalPrice: regularPrice,
        thumbnail: selectedVariant.thumbnail || product.thumbnail || product.images?.[0]?.url,
        handle: product.handle,
        openDrawer: false,
      })
    }

    // Flush and await full cart sync to Medusa (Render) before navigating to Checkout
    let synced = false
    try {
      synced = await flushSync()
    } catch (err) {
      console.warn("Direct checkout flush error:", err)
    }

    if (!synced) {
      setIsOrdering(false)
      return
    }

    window.location.href = `/${countryCode}/checkout`
    setIsOrdering(false)
  }

  const rawPrice =
    selectedVariant?.calculated_price?.calculated_amount ??
    product.variants?.[0]?.calculated_price?.calculated_amount ??
    750

  const regularPrice = useMemo(() => {
    const v = selectedVariant || product.variants?.[0]
    const origAmt = Number(v?.calculated_price?.original_amount || 0)
    const metaReg = Number(
      (v?.metadata as Record<string, any>)?.regular_price ||
        (v?.metadata as Record<string, any>)?.original_price ||
        (product.metadata as Record<string, any>)?.regular_price ||
        (product.metadata as Record<string, any>)?.original_price ||
        0
    )
    if (origAmt > rawPrice) return origAmt
    if (metaReg > rawPrice) return metaReg
    return undefined
  }, [selectedVariant, product.variants, product.metadata, rawPrice])

  const packagingText = useMemo(() => {
    const metaPackaging =
      (selectedVariant?.metadata as Record<string, any>)?.packaging ||
      (product?.metadata as Record<string, any>)?.packaging
    if (metaPackaging) return metaPackaging

    if (selectedVariant?.material?.trim()) {
      return selectedVariant.material.trim()
    }

    const currentTitle =
      selectedVariant?.title || product.variants?.[0]?.title || ""

    // Check if the product or variant indicates size/weight
    const hasSizeOption =
      product.options?.some((opt) =>
        ["size", "ওজন", "সাইজ", "ওজন/সাইজ"].includes(
          opt.title?.toLowerCase() || ""
        )
      ) || /\d+\s*(kg|g|gm|ml|কেজি|গ্রাম|লিটার)/i.test(currentTitle)

    // If no size option and no explicit packaging note, hide the badge
    if (!hasSizeOption) {
      return null
    }

    const sizeBn = formatSizeInBengali(currentTitle) || "১ কেজি"
    return `১টি একক ${sizeBn} ফুড-গ্রেড পাত্র`
  }, [selectedVariant, product])

  return (
    <>
      <div className="flex flex-col gap-y-4">
        {/* Variant / Weight Selector (Shows even if 1 variant for design consistency) */}
        <div className="order-2 lg:order-1">
          {(product.options || []).some(
            (opt) =>
              opt.title?.toLowerCase() !== "default option" &&
              !opt.values?.some((v) => v.value === "Default Option Value")
          ) && (
            <div className="flex flex-col gap-y-4">
              {(product.options || []).map((option) => {
                if (
                  option.title?.toLowerCase() === "default option" ||
                  option.values?.some((v) => v.value === "Default Option Value")
                ) {
                  return null
                }

                return (
                  <div key={option.id}>
                    <OptionSelect
                      option={option}
                      current={options[option.id]}
                      updateOption={setOptionValue}
                      title={option.title ?? ""}
                      data-testid="product-options"
                      disabled={!!disabled}
                    />
                  </div>
                )
              })}
            </div>
          )}

          {/* Dynamic Packaging Badge (Compact & Sleek) */}
          {packagingText && (
            <div className="mt-2 py-1.5 px-3 rounded-lg bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 flex items-center gap-2 text-xs text-amber-950 dark:text-amber-200 shadow-sm transition-all">
              <Package className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span className="leading-snug">
                <strong className="text-amber-800 dark:text-amber-300">
                  প্যাকেজিং:
                </strong>{" "}
                {packagingText}
              </span>
            </div>
          )}

          <div className="mt-2.5">
            <Divider />
          </div>
        </div>

        {/* Product Price */}
        <div className="order-1 py-1 lg:order-2">
          <ProductPrice product={product} variant={selectedVariant} />
        </div>

        {/* 4-Button Grid (2 columns on both mobile & desktop) */}
        <div className="order-3 grid grid-cols-2 gap-2 pt-1 sm:gap-2.5">
          {!inStock && !!selectedVariant && isValidVariant ? (
            <StockNotifyBox
              productId={product.id}
              productTitle={product.title}
              productHandle={product.handle}
              variantId={selectedVariant.id}
              variantTitle={
                selectedVariant.title &&
                !["default variant", "default option", "ডিফল্ট"].includes(
                  selectedVariant.title.toLowerCase().trim()
                )
                  ? formatSizeInBengali(selectedVariant.title)
                  : undefined
              }
            />
          ) : (
            <>
              {/* 1. Add To Cart Button (Transforms to Stepper when quantity > 0) */}
              {quantity > 0 ? (
                <div className="w-full h-11 sm:h-12 flex items-center rounded-[4px] overflow-hidden border border-[#f26522] shadow-2xs bg-white dark:bg-zinc-900">
                  <button
                    type="button"
                    onClick={handleDecrement}
                    disabled={isOrdering}
                    className="w-12 h-full flex items-center justify-center bg-[#f26522] hover:bg-[#0d2e26] active:scale-95 text-white font-bold text-lg select-none transition-colors duration-150 cursor-pointer"
                    aria-label="পরিমাণ কমান"
                  >
                    -
                  </button>
                  <span className="flex-1 h-full flex items-center justify-center bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 font-bold text-sm sm:text-base select-none border-x border-[#f26522]/30">
                    {formatSize(String(quantity))}
                  </span>
                  <button
                    type="button"
                    onClick={handleIncrement}
                    disabled={isOrdering || quantity >= MAX_ITEM_QUANTITY}
                    className="w-12 h-full flex items-center justify-center bg-[#f26522] hover:bg-[#0d2e26] active:scale-95 text-white font-bold text-lg select-none transition-colors duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="পরিমাণ বাড়ান"
                    title={
                      quantity >= MAX_ITEM_QUANTITY
                        ? "সর্বোচ্চ ২০টি পণ্য যোগ করা যাবে"
                        : "পরিমাণ বাড়ান"
                    }
                  >
                    +
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={
                    !inStock ||
                    !selectedVariant ||
                    !!disabled ||
                    isOrdering ||
                    !isValidVariant
                  }
                  className="w-full h-11 sm:h-12 px-4 rounded-[4px] font-semibold text-sm sm:text-base border border-[#f26522] bg-white dark:bg-zinc-900 text-[#f26522] hover:bg-[#f26522] hover:text-white transition-colors duration-150 flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-60 cursor-pointer shadow-2xs"
                >
                  <ShoppingCart className="w-5 h-5 text-inherit" />
                  <span>কার্টে যোগ করুন</span>
                </button>
              )}

              {/* 2. Direct Order Button (Top-Right: Warm Amber matching "পণ্যের বিবরণ ও তথ্য" tab) */}
              <button
                type="button"
                onClick={handleDirectCheckout}
                disabled={!inStock || !selectedVariant || isOrdering}
                className="w-full h-11 sm:h-12 px-4 rounded-[4px] font-semibold text-sm sm:text-base bg-[#f26522] hover:bg-[#d9531e] text-white shadow-xs transition-colors flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-60 cursor-pointer"
              >
                {isOrdering ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>চেকআউটে নেওয়া হচ্ছে...</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 text-white" />
                    <span>অর্ডার করুন</span>
                  </>
                )}
              </button>
            </>
          )}

          {/* 3. WhatsApp Order Button (Bottom-Left: WhatsApp Vibrant Green) */}
          <a
            href={`https://wa.me/8801999602203?text=আসসালামু%20আলাইকুম,%20আমি%20${encodeURIComponent(
              product.title
            )}%20(${selectedVariant?.title || ""})%20অর্ডার%20করতে%20চাই।`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-11 sm:h-12 px-2.5 sm:px-4 rounded-[4px] font-semibold text-xs sm:text-sm bg-[#25D366] hover:bg-[#20ba59] text-white shadow-xs transition-colors flex items-center justify-center gap-1.5 sm:gap-2 active:scale-[0.98] cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 fill-white shrink-0" />
            <span className="sm:hidden">হোয়াটসঅ্যাপ</span>
            <span className="hidden sm:inline">হোয়াটসঅ্যাপে অর্ডার করুন</span>
          </a>

          {/* 4. Call Order Button (Bottom-Right: White with black border) */}
          <a
            href={`tel:${
              (product.metadata as Record<string, any>)?.call_phone ||
              t.globalPolicies.hotline
            }`}
            className="w-full h-11 sm:h-12 px-2.5 sm:px-4 rounded-[4px] font-semibold text-xs sm:text-sm bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 border border-zinc-900 dark:border-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors flex items-center justify-center gap-1.5 sm:gap-2 active:scale-[0.98] cursor-pointer"
          >
            <PhoneCall className="w-4 h-4 text-zinc-900 dark:text-zinc-100 shrink-0" />
            <span className="sm:hidden">কল অর্ডার</span>
            <span className="hidden sm:inline">
              কল অর্ডার:{" "}
              {(product.metadata as Record<string, any>)?.call_phone ||
                t.globalPolicies.hotline}
            </span>
          </a>
        </div>

        {/* Delivery & Trust Box (Global Store Policy with product-level override capability) */}
        {toastMessage && (
          <div className="order-3 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-200 text-xs font-semibold flex items-center justify-between gap-2">
            <span>⚠️ {toastMessage}</span>
            <button
              type="button"
              onClick={dismissToast}
              className="text-xs font-bold underline cursor-pointer shrink-0"
            >
              বন্ধ করুন
            </button>
          </div>
        )}

        <div className="order-4 space-y-2.5 rounded-2xl border border-zinc-200/80 bg-zinc-50 p-4 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300">
          <div className="flex items-center gap-2.5">
            <Truck className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              <strong>ডেলিভারি চার্জ:</strong>{" "}
              {(product.metadata as Record<string, any>)?.delivery_charge ||
                t.globalPolicies.deliveryNote}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span>
              <strong>১০০% ক্যাশ অন ডেলিভারি:</strong>{" "}
              {(product.metadata as Record<string, any>)?.cod_note ||
                t.globalPolicies.codNote}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <RefreshCw className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span>
              <strong>রিটার্ন ও রিপ্লেসমেন্ট:</strong>{" "}
              {(product.metadata as Record<string, any>)?.return_policy ||
                t.globalPolicies.returnPolicy}
            </span>
          </div>
        </div>
      </div>
    </>
  )
}
