import type { StorePromotion } from "@lib/data/promotions"
import type { HoneyProductItem } from "@modules/products/components/honey-product-card"
export { toBengaliDigits } from "@lib/util/money"

export type ComboKind = "combo_offer" | "custom_combo" | "buy_x_get_y"

/**
 * Classifies a Medusa promotion into `buy_x_get_y`, `custom_combo`, `combo_offer`, or null.
 * Inactive or draft promotions automatically return null so sections hide when deactivated in Admin.
 */
export function classifyComboPromotion(promo?: StorePromotion | null): ComboKind | null {
  if (!promo) return null
  if (promo.status && promo.status.toLowerCase() !== "active") {
    return null
  }

  const meta = (promo.metadata || {}) as Record<string, any>
  if (meta.active === false || meta.active === "false") {
    return null
  }

  const layout = String(meta.layout || "").toLowerCase().trim()

  if (
    layout === "buy_x_get_y" ||
    layout === "buyx_gety" ||
    layout === "bxgy" ||
    layout === "buy_get" ||
    (!layout && promo.type === "buyget")
  ) {
    return "buy_x_get_y"
  }

  if (
    layout === "custom_combo" ||
    layout === "mix_and_match" ||
    layout === "pick_any"
  ) {
    return "custom_combo"
  }

  if (
    layout === "combo_offer" ||
    layout === "combo_offter" ||
    layout === "bundle_combo" ||
    layout === "combo" ||
    (!layout && promo.code === "COMBO15")
  ) {
    return "combo_offer"
  }

  return null
}

/** Extracts rule values for a matching attribute substring (e.g. "product", "category", "collection"). */
function extractRuleValues(
  rules: Array<{ attribute?: string; values?: Array<any> }> | undefined,
  attributeMatch: string
): string[] {
  const ids: string[] = []
  rules?.forEach((rule) => {
    if (rule.attribute?.includes(attributeMatch) && Array.isArray(rule.values)) {
      rule.values.forEach((v: any) => {
        const val = typeof v === "string" ? v : v?.value
        if (val && !ids.includes(val)) ids.push(val)
      })
    }
  })
  return ids
}

/** Resolves eligible HoneyProductItems matching promotion rules (product, category, or collection). */
export function resolveRuleProducts(
  rules: Array<{ attribute?: string; values?: Array<any> }> | undefined,
  rawProducts: Array<any>,
  allHoneyItems: HoneyProductItem[],
  metadataProductIds?: string[]
): HoneyProductItem[] {
  const productIds = extractRuleValues(rules, "product")
  const categoryIds = extractRuleValues(rules, "categor")
  const collectionIds = extractRuleValues(rules, "collection")

  if (Array.isArray(metadataProductIds)) {
    metadataProductIds.forEach((pid) => {
      if (pid && !productIds.includes(pid)) productIds.push(pid)
    })
  }

  // Exact product IDs take priority in configured order
  if (productIds.length > 0 && categoryIds.length === 0 && collectionIds.length === 0) {
    return productIds
      .map((id) => allHoneyItems.find((p) => p.id === id))
      .filter((p): p is HoneyProductItem => Boolean(p))
  }

  if (productIds.length === 0 && categoryIds.length === 0 && collectionIds.length === 0) {
    return []
  }

  const matchedIds = new Set<string>(productIds)
  for (const raw of rawProducts) {
    if (!raw?.id) continue
    const matchesCategory =
      categoryIds.length > 0 &&
      raw.categories?.some((c: any) => categoryIds.includes(c.id))
    const matchesCollection =
      collectionIds.length > 0 &&
      raw.collection?.id &&
      collectionIds.includes(raw.collection.id)
    if (matchesCategory || matchesCollection) {
      matchedIds.add(raw.id)
    }
  }

  return allHoneyItems.filter((item) => matchedIds.has(item.id))
}

/** Extracts target product IDs from a promotion's target_rules and optional metadata.product_ids. */
export function extractPromoTargetProductIds(promo?: StorePromotion | null): string[] {
  if (!promo) return []
  const meta = (promo.metadata || {}) as Record<string, any>
  const targetIds = extractRuleValues(promo.application_method?.target_rules, "product")

  if (Array.isArray(meta.product_ids)) {
    meta.product_ids.forEach((pid: string) => {
      if (pid && !targetIds.includes(pid)) {
        targetIds.push(pid)
      }
    })
  }

  return targetIds
}

/** Resolves the required item selection count for a combo promotion (prefers application_method.max_quantity). */
export function getComboSelectionCount(promo?: StorePromotion | null): number {
  if (!promo) return 3
  const meta = (promo.metadata || {}) as Record<string, any>
  const raw =
    promo.application_method?.max_quantity ??
    meta.min_select ??
    meta.box_size ??
    3
  const parsed = Number(raw)
  return Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : 3
}

/** Returns minimum required matching quantity for non-automatic standard combo code enforcement (0 if unrestricted or buyget). */
export function getRequiredComboMinQuantity(promo?: StorePromotion | null): number {
  if (!promo || promo.is_automatic) return 0
  const kind = classifyComboPromotion(promo)
  // BuyGet promotions natively enforce buy_rules_min_quantity on the Medusa server
  if (!kind || kind === "buy_x_get_y") return 0
  const count = getComboSelectionCount(promo)
  return count >= 2 ? count : 0
}

/** Counts total quantity of cart line items eligible for a promotion's target product rules. */
export function countMatchingPromoCartQuantity(
  items: Array<any> = [],
  promo?: StorePromotion | null
): number {
  const targetIds = extractPromoTargetProductIds(promo)
  return items.reduce((sum, item) => {
    const qty = Number(item?.quantity || 0)
    if (qty <= 0) return sum
    if (targetIds.length === 0) return sum + qty
    const pid =
      item?.product_id ||
      item?.product?.id ||
      item?.variant?.product_id ||
      item?.variant?.product?.id
    return pid && targetIds.includes(pid) ? sum + qty : sum
  }, 0)
}

export type PromotionScheduleInfo = {
  mode: "always" | "scheduled" | "weekly"
  status: "active" | "coming_soon" | "expired"
  startsAt?: string | null
  endsAt?: string | null
  weeklyDays?: number[]
  activeDaysLabel?: string
}

const DAY_NAME_TO_INDEX: Record<string, number> = {
  "0": 0, sun: 0, sunday: 0, রবিবার: 0, রবি: 0,
  "1": 1, mon: 1, monday: 1, সোমবার: 1, সোম: 1,
  "2": 2, tue: 2, tues: 2, tuesday: 2, মঙ্গলবার: 2, মঙ্গল: 2,
  "3": 3, wed: 3, wednesday: 3, বুধবার: 3, বুধ: 3,
  "4": 4, thu: 4, thur: 4, thurs: 4, thursday: 4, বৃহস্পতিবার: 4, বৃহস্পতি: 4,
  "5": 5, fri: 5, friday: 5, শুক্রবার: 5, শুক্র: 5,
  "6": 6, sat: 6, saturday: 6, শনিবার: 6, শনি: 6,
}

const BENGALI_WEEKDAY_NAMES: Record<number, string> = {
  0: "রবিবার",
  1: "সোমবার",
  2: "মঙ্গলবার",
  3: "বুধবার",
  4: "বৃহস্পতিবার",
  5: "শুক্রবার",
  6: "শনিবার",
}

const BDT_OFFSET_MS = 6 * 60 * 60 * 1000

function parseWeeklyDays(raw: unknown): number[] {
  if (!raw) return []
  const tokens = Array.isArray(raw)
    ? raw.map((v) => String(v))
    : String(raw).split(/[,|;\s]+/)
  const days: number[] = []
  for (const token of tokens) {
    const clean = token.trim().toLowerCase()
    if (!clean) continue
    const idx = DAY_NAME_TO_INDEX[clean]
    if (typeof idx === "number" && !days.includes(idx)) {
      days.push(idx)
    }
  }
  return days.sort((a, b) => a - b)
}

function formatBengaliDayList(days: number[]): string {
  const names = days.map((d) => BENGALI_WEEKDAY_NAMES[d]).filter(Boolean)
  if (names.length === 0) return ""
  if (names.length === 1) return `প্রতি ${names[0]}`
  return `প্রতি ${names.slice(0, -1).join(", ")} ও ${names[names.length - 1]}`
}

/**
 * Resolves campaign / weekly schedule status for a promotion using Bangladesh time (UTC+6).
 * Supports `campaign.starts_at`/`ends_at` as well as `metadata.weekly_days` (e.g. "thursday,friday").
 */
export function resolvePromotionSchedule(
  promo?: StorePromotion | null,
  nowMs: number = Date.now()
): PromotionScheduleInfo {
  if (!promo) return { mode: "always", status: "active" }

  const meta = (promo.metadata || {}) as Record<string, any>
  const rawStartsAt = promo.campaign?.starts_at || meta.campaign_starts_at || meta.starts_at || null
  const rawEndsAt = promo.campaign?.ends_at || meta.campaign_ends_at || meta.ends_at || null
  const startsMs = rawStartsAt ? new Date(rawStartsAt).getTime() : null
  const endsMs = rawEndsAt ? new Date(rawEndsAt).getTime() : null

  if (endsMs && !isNaN(endsMs) && nowMs > endsMs) {
    return {
      mode: "scheduled",
      status: "expired",
      startsAt: rawStartsAt,
      endsAt: rawEndsAt,
    }
  }

  if (startsMs && !isNaN(startsMs) && nowMs < startsMs) {
    return {
      mode: "scheduled",
      status: "coming_soon",
      startsAt: rawStartsAt,
      endsAt: rawEndsAt,
    }
  }

  const weeklyDays = parseWeeklyDays(
    meta.weekly_days ?? meta.offer_days ?? meta.campaign_days ?? meta.active_days
  )

  if (weeklyDays.length > 0 && weeklyDays.length < 7) {
    const bdtNow = new Date(nowMs + BDT_OFFSET_MS)
    const today = bdtNow.getUTCDay()
    const y = bdtNow.getUTCFullYear()
    const m = bdtNow.getUTCMonth()
    const d = bdtNow.getUTCDate()
    const activeDaysLabel = formatBengaliDayList(weeklyDays)

    if (weeklyDays.includes(today)) {
      let endOffsetDays = 0
      while (
        endOffsetDays < 6 &&
        weeklyDays.includes((today + endOffsetDays + 1) % 7)
      ) {
        endOffsetDays += 1
      }
      const windowEndMs =
        Date.UTC(y, m, d + endOffsetDays, 23, 59, 59, 999) - BDT_OFFSET_MS
      const cappedEndMs =
        endsMs && !isNaN(endsMs) ? Math.min(windowEndMs, endsMs) : windowEndMs
      return {
        mode: "weekly",
        status: "active",
        endsAt: new Date(cappedEndMs).toISOString(),
        weeklyDays,
        activeDaysLabel,
      }
    }

    let daysUntil = 1
    while (daysUntil <= 7 && !weeklyDays.includes((today + daysUntil) % 7)) {
      daysUntil += 1
    }
    const nextStartMs =
      Date.UTC(y, m, d + daysUntil, 0, 0, 0, 0) - BDT_OFFSET_MS
    if (endsMs && !isNaN(endsMs) && nextStartMs > endsMs) {
      return { mode: "weekly", status: "expired", weeklyDays, activeDaysLabel }
    }
    return {
      mode: "weekly",
      status: "coming_soon",
      startsAt: new Date(nextStartMs).toISOString(),
      weeklyDays,
      activeDaysLabel,
    }
  }

  const requireSchedule =
    meta.require_schedule === true ||
    meta.require_schedule === "true" ||
    meta.require_campaign_time === true ||
    meta.require_campaign_time === "true"

  if (rawStartsAt || rawEndsAt) {
    return {
      mode: "scheduled",
      status: "active",
      startsAt: rawStartsAt,
      endsAt: rawEndsAt,
    }
  }

  if (requireSchedule) {
    return { mode: "scheduled", status: "expired" }
  }

  return { mode: "always", status: "active" }
}

/**
 * Detects which product IDs are covered by an active Medusa Free Shipping promotion.
 */
export function resolveFreeShippingCoverage(
  promotions: StorePromotion[] = [],
  rawProducts: Array<any> = [],
  nowMs: number = Date.now()
): { hasGlobalFreeShipping: boolean; productIds: string[] } {
  const matchedProductIds = new Set<string>()
  let hasGlobalFreeShipping = false

  for (const promo of promotions) {
    if (!promo) continue
    if (promo.status && promo.status.toLowerCase() !== "active") continue
    const meta = (promo.metadata || {}) as Record<string, any>
    if (meta.active === false || meta.active === "false") continue

    const isShippingTarget =
      promo.application_method?.target_type === "shipping_methods"
    const isFreeValue =
      promo.application_method?.type === "percentage" &&
      Number(promo.application_method?.value || 0) >= 100
    const isFreeShippingPromo =
      (isShippingTarget && isFreeValue) ||
      meta.free_shipping === true ||
      meta.free_shipping === "true"

    if (!isFreeShippingPromo) continue

    const schedule = resolvePromotionSchedule(promo, nowMs)
    if (schedule.status !== "active") continue

    const productRuleIds = [
      ...extractRuleValues(promo.application_method?.buy_rules, "product"),
      ...extractRuleValues(promo.application_method?.target_rules, "product"),
      ...(Array.isArray(meta.product_ids) ? meta.product_ids.map(String) : []),
      ...(Array.isArray(meta.free_shipping_product_ids)
        ? meta.free_shipping_product_ids.map(String)
        : []),
    ]
    const categoryRuleIds = [
      ...extractRuleValues(promo.application_method?.buy_rules, "categor"),
      ...extractRuleValues(promo.application_method?.target_rules, "categor"),
    ]
    const collectionRuleIds = [
      ...extractRuleValues(promo.application_method?.buy_rules, "collection"),
      ...extractRuleValues(promo.application_method?.target_rules, "collection"),
    ]

    if (
      productRuleIds.length === 0 &&
      categoryRuleIds.length === 0 &&
      collectionRuleIds.length === 0
    ) {
      if (isShippingTarget && isFreeValue) {
        hasGlobalFreeShipping = true
      }
      continue
    }

    productRuleIds.forEach((id) => matchedProductIds.add(id))

    for (const prod of rawProducts) {
      if (!prod?.id) continue
      const inCat =
        categoryRuleIds.length > 0 &&
        prod.categories?.some((c: any) => categoryRuleIds.includes(c.id))
      const inCol =
        collectionRuleIds.length > 0 &&
        prod.collection?.id &&
        collectionRuleIds.includes(prod.collection.id)
      if (inCat || inCol) {
        matchedProductIds.add(prod.id)
      }
    }
  }

  return {
    hasGlobalFreeShipping,
    productIds: Array.from(matchedProductIds),
  }
}
