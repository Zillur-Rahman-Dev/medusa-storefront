"use client"

import React, { useEffect, useState } from "react"
import { Clock, Truck } from "lucide-react"
import { PromotionScheduleInfo, toBengaliDigits } from "@lib/util/combo-helpers"

type CountdownParts = {
  days: number
  hours: number
  minutes: number
  seconds: number
}

function computeRemaining(targetIso?: string | null): CountdownParts | null {
  if (!targetIso) return null
  const diff = new Date(targetIso).getTime() - Date.now()
  if (isNaN(diff) || diff <= 0) return null
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
    minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: Math.floor((diff % (1000 * 60)) / 1000),
  }
}

const padBn = (n: number) => toBengaliDigits(String(n).padStart(2, "0"))

export default function CampaignTimerBanner({
  schedule,
  hasFreeShipping,
}: {
  schedule?: PromotionScheduleInfo
  hasFreeShipping?: boolean
}) {
  const targetIso =
    schedule?.status === "coming_soon" ? schedule.startsAt : schedule?.endsAt
  const [remaining, setRemaining] = useState<CountdownParts | null>(() =>
    computeRemaining(targetIso)
  )

  useEffect(() => {
    if (!targetIso) {
      setRemaining(null)
      return
    }
    setRemaining(computeRemaining(targetIso))
    const timer = setInterval(() => {
      setRemaining(computeRemaining(targetIso))
    }, 1000)
    return () => clearInterval(timer)
  }, [targetIso])

  const showTimer = Boolean(
    schedule &&
      (schedule.mode === "scheduled" || schedule.mode === "weekly") &&
      remaining
  )

  if (!showTimer && !hasFreeShipping && !schedule?.activeDaysLabel) {
    return null
  }

  const isComingSoon = schedule?.status === "coming_soon"

  return (
    <div className="flex flex-wrap items-center gap-2">
      {hasFreeShipping && (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300 border border-sky-200/80 dark:border-sky-800/60 text-[11px] font-bold">
          <Truck className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
          <span>ফ্রি ডেলিভারি প্রযোজ্য</span>
        </span>
      )}

      {(showTimer || schedule?.activeDaysLabel) && (
        <div
          className={`inline-flex items-center gap-2 px-3 py-1 rounded-xl border text-[11px] font-bold ${
            isComingSoon
              ? "bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-300 border-amber-300/80 dark:border-amber-700/60"
              : "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-700/60"
          }`}
        >
          <Clock
            className={`w-3.5 h-3.5 shrink-0 ${
              isComingSoon
                ? "text-amber-600 dark:text-amber-400"
                : "text-emerald-600 dark:text-emerald-400 animate-pulse"
            }`}
          />
          <span>
            {isComingSoon
              ? schedule?.activeDaysLabel
                ? `আসছে শীঘ্রই (${schedule.activeDaysLabel})`
                : "আসছে শীঘ্রই"
              : "অফার শেষ হতে বাকি:"}
          </span>
          {remaining && (
            <span className="font-mono font-black tracking-tight tabular-nums">
              {remaining.days > 0 ? `${padBn(remaining.days)}দিন ` : ""}
              {padBn(remaining.hours)}:{padBn(remaining.minutes)}:
              {padBn(remaining.seconds)}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
