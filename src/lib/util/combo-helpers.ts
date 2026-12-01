import type { StorePromotion } from "@lib/data/promotions"

const BN_DIGITS: Record<string, string> = {
  "0": "০",
  "1": "১",
  "2": "২",
  "3": "৩",
  "4": "৪",
  "5": "৫",
  "6": "৬",
  "7": "৭",
  "8": "৮",
  "9": "৯",
}

/** Converts ASCII digits in a string or number to Bengali numerals. */
export function toBengaliDigits(value: number | string): string {
  return String(value).replace(/[0-9]/g, (d) => BN_DIGITS[d] || d)
}

export type ComboKind = "combo_offer" | "custom_combo"

/** Classifies a Medusa promotion into fixed combo (`combo_offer`), customer-pickable (`custom_combo`), or null. */
export function classifyComboPromotion(promo?: StorePromotion | null): ComboKind | null {
  if (!promo) return null
  const meta = (promo.metadata || {}) as Record<string, any>
  if (
    meta.active === false ||
    meta.active === "false" ||
    promo.status === "inactive"
  ) {
    return null
  }

  const layout = String(meta.layout || "").toLowerCase().trim()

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

/** Extracts target product IDs from a promotion's target_rules and optional metadata.product_ids. */
export function extractPromoTargetProductIds(promo?: StorePromotion | null): string[] {
  if (!promo) return []
  const meta = (promo.metadata || {}) as Record<string, any>
  const targetIds: string[] = []

  promo.application_method?.target_rules?.forEach((rule) => {
    if (rule.attribute?.includes("product") && Array.isArray(rule.values)) {
      rule.values.forEach((v: any) => {
        const pid = typeof v === "string" ? v : v?.value
        if (pid && !targetIds.includes(pid)) {
          targetIds.push(pid)
        }
      })
    }
  })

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

/** Returns minimum required matching quantity for non-automatic combo code enforcement (0 if unrestricted). */
export function getRequiredComboMinQuantity(promo?: StorePromotion | null): number {
  if (!promo || promo.is_automatic) return 0
  const kind = classifyComboPromotion(promo)
  if (!kind) return 0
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
