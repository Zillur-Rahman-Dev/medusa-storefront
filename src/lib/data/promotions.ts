"use server"

import { sdk } from "@lib/config"
import { getCacheOptions } from "./cookies"

export type StorePromotion = {
  id: string
  code?: string
  is_automatic?: boolean
  type?: string
  status?: string
  metadata?: Record<string, any> | null
  campaign_id?: string | null
  campaign?: {
    id: string
    name: string
    starts_at?: string
    ends_at?: string
  } | null
  application_method?: {
    id: string
    type: "percentage" | "fixed"
    value: number
    currency_code?: string | null
    max_quantity?: number | null
    apply_to_quantity?: number | null
    buy_rules_min_quantity?: number | null
    target_type?: string
    allocation?: string
    target_rules?: Array<{
      id: string
      attribute: string
      operator: string
      values?: Array<{
        id: string
        value: string
      }>
    }>
    buy_rules?: Array<any>
  } | null
}

export const listPromotions = async (
  queryParams: Record<string, string> = {}
): Promise<{ promotions: StorePromotion[] }> => {
  const next = {
    ...(await getCacheOptions("promotions")),
    revalidate: 10,
  }

  queryParams.fields =
    queryParams.fields ||
    "*application_method,*application_method.target_rules,*application_method.target_rules.values,*application_method.buy_rules,*application_method.buy_rules.values,*campaign,+metadata"

  return sdk.client
    .fetch<{ promotions: StorePromotion[] }>("/store/promotions", {
      query: queryParams,
      next,
      cache: "force-cache",
    })
    .catch((err) => {
      console.warn("Failed to fetch store promotions:", err?.message || err)
      return { promotions: [] }
    })
}
