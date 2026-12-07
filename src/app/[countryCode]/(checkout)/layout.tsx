import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ChevronDown from "@modules/common/icons/chevron-down"

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="w-full bg-white relative small:min-h-screen">
      <div className="h-16 bg-white border-b ">
        <nav className="flex h-full items-center content-container justify-between gap-2">
          <LocalizedClientLink
            href="/cart"
            className="text-xs sm:text-sm text-ui-fg-base flex items-center gap-x-1.5 sm:flex-1 sm:basis-0"
            data-testid="back-to-cart-link"
          >
            <ChevronDown className="rotate-90 text-zinc-600 shrink-0" size={16} />
            <span className="mt-px font-semibold text-zinc-600 hover:text-zinc-900 transition-colors whitespace-nowrap">
              কার্ট পেজে ফিরুন
            </span>
          </LocalizedClientLink>
          <LocalizedClientLink
            href="/"
            className="text-sm sm:txt-compact-xlarge-plus text-amber-600 hover:text-amber-700 font-bold uppercase tracking-wider flex items-center gap-1.5 shrink-0"
            data-testid="store-link"
          >
            <span className="text-lg sm:text-xl">🍯</span> PURE HONEY
          </LocalizedClientLink>
          <div className="hidden sm:block sm:flex-1 sm:basis-0" />
        </nav>
      </div>
      <div className="relative" data-testid="checkout-container">{children}</div>
    </div>
  )
}
