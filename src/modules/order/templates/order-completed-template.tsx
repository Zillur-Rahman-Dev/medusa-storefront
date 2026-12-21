import { Heading } from "@medusajs/ui"
import { cookies as nextCookies } from "next/headers"

import CartTotals from "@modules/common/components/cart-totals"
import Help from "@modules/order/components/help"
import Items from "@modules/order/components/items"
import OnboardingCta from "@modules/order/components/onboarding-cta"
import OrderDetails from "@modules/order/components/order-details"
import ShippingDetails from "@modules/order/components/shipping-details"
import PaymentDetails from "@modules/order/components/payment-details"
import ClearCartOnMount from "@modules/order/components/clear-cart-on-mount"
import OrderPurchaseTracker from "@modules/order/components/order-purchase-tracker"
import { HttpTypes } from "@medusajs/types"

type OrderCompletedTemplateProps = {
  order: HttpTypes.StoreOrder
}

export default async function OrderCompletedTemplate({
  order,
}: OrderCompletedTemplateProps) {
  const cookies = await nextCookies()

  const isOnboarding = cookies.get("_medusa_onboarding")?.value === "true"
  const orderItems = (order.items || []).map((item) => ({
    item_id: item.product_id || item.variant_id || item.id,
    item_name: item.product_title || item.title || "খাঁটি প্রাকৃতিক মধু",
    item_variant: item.variant_title || undefined,
    price: Number(item.unit_price || 0),
    quantity: Number(item.quantity || 1),
  }))
  const orderCoupons = ((order as any).promotions || [])
    .map((p: any) => p?.code)
    .filter(Boolean)
    .join(",")

  return (
    <div className="py-6 min-h-[calc(100vh-64px)]">
      <ClearCartOnMount />
      <OrderPurchaseTracker
        orderId={order.id}
        total={Number(order.total ?? order.item_total ?? 0)}
        shippingTotal={Number(order.shipping_total ?? 0)}
        coupon={orderCoupons || undefined}
        items={orderItems}
      />
      <div className="content-container flex flex-col justify-center items-center gap-y-10 max-w-4xl h-full w-full">
        {isOnboarding && <OnboardingCta orderId={order.id} />}
        <div
          className="flex flex-col gap-4 max-w-4xl h-full bg-white w-full py-10"
          data-testid="order-complete-container"
        >
          <Heading
            level="h1"
            className="flex flex-col gap-y-2 text-ui-fg-base text-3xl mb-4 text-emerald-800"
          >
            <span className="flex items-center gap-2">🎉 ধন্যবাদ!</span>
            <span className="text-xl font-medium text-gray-700">আপনার অর্ডারটি সফলভাবে সম্পন্ন হয়েছে।</span>
          </Heading>
          <OrderDetails order={order} />
          <Heading level="h2" className="flex flex-row text-2xl-regular font-bold text-gray-900 mt-4">
            অর্ডারের সারসংক্ষেপ
          </Heading>
          <Items order={order} />
          <CartTotals totals={order} />
          <ShippingDetails order={order} />
          <PaymentDetails order={order} />
          <Help />
        </div>
      </div>
    </div>
  )
}
