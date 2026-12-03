import type { StorePromotion } from "@lib/data/promotions"
import type { HoneyProductItem } from "@modules/products/components/honey-product-card"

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
