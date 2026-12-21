"use client"

import React, { useEffect, useState } from "react"
import { BellRing, CheckCircle2, Loader2 } from "lucide-react"

type StockNotifyBoxProps = {
  productId: string
  productTitle: string
  productHandle?: string
  variantId?: string
  variantTitle?: string
}

const STORAGE_PREFIX = "ph_stock_alert_"

export default function StockNotifyBox({
  productId,
  productTitle,
  productHandle,
  variantId,
  variantTitle,
}: StockNotifyBoxProps) {
  const storageKey = `${STORAGE_PREFIX}${variantId || productId}`
  const [phone, setPhone] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [savedPhone, setSavedPhone] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window === "undefined") return
    try {
      const stored = window.localStorage.getItem(storageKey)
      setSavedPhone(stored || null)
    } catch {
      setSavedPhone(null)
    }
    setErrorMsg(null)
  }, [storageKey])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSubmitting) return

    const trimmed = phone.trim()
    if (!trimmed) {
      setErrorMsg("অনুগ্রহ করে আপনার মোবাইল নম্বর লিখুন।")
      return
    }

    setIsSubmitting(true)
    setErrorMsg(null)

    try {
      const res = await fetch("/api/stock-alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          productTitle,
          productHandle,
          variantId,
          variantTitle,
          phone: trimmed,
        }),
      })

      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.success) {
        setErrorMsg(
          data?.error ||
            "অনুগ্রহ করে সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন (যেমন: 017xxxxxxxx)।"
        )
        return
      }

      const confirmedPhone = data.phone || trimmed
      setSavedPhone(confirmedPhone)
      setPhone("")
      try {
        window.localStorage.setItem(storageKey, confirmedPhone)
      } catch {
        // Ignore storage errors
      }
    } catch {
      setErrorMsg("নেটওয়ার্ক সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      id="stock-notify-box"
      className="col-span-2 rounded-xl border border-amber-300/90 bg-amber-50/80 p-3.5 shadow-2xs dark:border-amber-700/60 dark:bg-amber-950/30"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-md bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-700 dark:bg-rose-950/70 dark:text-rose-300">
          সাময়িকভাবে স্টক শেষ
        </span>
        {variantTitle && (
          <span className="truncate text-[11px] font-semibold text-amber-900/80 dark:text-amber-300">
            {variantTitle}
          </span>
        )}
      </div>

      {savedPhone ? (
        <div className="flex items-start gap-2 rounded-lg bg-emerald-50 px-3 py-2.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>
            ধন্যবাদ! নতুন স্টক এলেই আপনার{" "}
            <strong className="font-bold">{savedPhone}</strong> নম্বরে জানানো হবে।
          </span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-2">
          <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
            নতুন মধু স্টকে এলেই সবার আগে জানতে মোবাইল / WhatsApp নম্বর দিন:
          </p>
          <div className="flex items-center gap-2">
            <input
              type="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value)
                if (errorMsg) setErrorMsg(null)
              }}
              placeholder="যেমন: 017xxxxxxxx"
              aria-label="মোবাইল নম্বর"
              className="h-10 min-w-0 flex-1 rounded-[4px] border border-amber-300 bg-white px-3 text-xs font-medium text-zinc-900 placeholder:text-zinc-400 focus:border-[#f26522] focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 sm:text-sm"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-[4px] bg-[#f26522] px-3.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#d9531e] active:scale-[0.98] disabled:opacity-60 cursor-pointer sm:text-sm"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>পাঠানো হচ্ছে...</span>
                </>
              ) : (
                <>
                  <BellRing className="h-3.5 w-3.5" />
                  <span>জানান আমাকে</span>
                </>
              )}
            </button>
          </div>
          {errorMsg && (
            <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
              {errorMsg}
            </p>
          )}
        </form>
      )}
    </div>
  )
}
