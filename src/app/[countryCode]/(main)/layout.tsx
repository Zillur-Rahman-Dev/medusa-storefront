import { Metadata } from "next"
import { redirect } from "next/navigation"

import { getBaseURL } from "@lib/util/env"
import Footer from "@modules/layout/templates/footer"
import Nav from "@modules/layout/templates/nav"
import MobileBottomNav from "@modules/layout/components/mobile-bottom-nav"
import WhatsAppButton from "@modules/layout/components/whatsapp-button"
import { CartProvider } from "@lib/context/cart-context"

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
}

export default async function PageLayout(props: {
  children: React.ReactNode
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  if (countryCode && countryCode.toLowerCase() !== "bd") {
    redirect("/bd")
  }

  return (
    <CartProvider>
      <div className="min-h-screen flex flex-col bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors duration-300 pb-16 md:pb-0">
        <Nav />
        <main className="flex-1">{props.children}</main>
        <Footer />
        <MobileBottomNav />
        <WhatsAppButton />
      </div>
    </CartProvider>
  )
}
