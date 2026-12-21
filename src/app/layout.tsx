import { getBaseURL } from "@lib/util/env"
import { Metadata } from "next"
import Script from "next/script"
import "styles/globals.css"
import QueryProvider from "@modules/common/components/query-provider"

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
  title: {
    default: "Pure Honey BD - ১০০% খাঁটি প্রাকৃতিক মধু অনলাইন শপ",
    template: "%s | Pure Honey BD",
  },
  description:
    "সুন্দরবন ও গ্রামবাংলার মৌচাক থেকে সরাসরি সংগৃহীত ১০০% খাঁটি কাঁচা মধু। Buy 100% pure raw honey in Bangladesh with cash on delivery.",
  keywords: [
    "pure honey bd",
    "raw honey bangladesh",
    "সুন্দরবনের মধু",
    "খাঁটি মধু",
    "মধু",
    "মধু কিনুন",
    "মধু দাম কত",
  ],
  openGraph: {
    title: "Pure Honey BD - ১০০% খাঁটি প্রাকৃতিক মধু",
    description:
      "সুন্দরবন ও গ্রামবাংলার মৌচাক থেকে সরাসরি সংগৃহীত ১০০% খাঁটি কাঁচা মধু। Buy 100% pure raw honey in Bangladesh with cash on delivery.",
    type: "website",
    locale: "bn_BD",
    siteName: "Pure Honey BD",
  },
}

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html lang="bn" data-mode="light">
      <head>
        {/* Google Analytics 4 (GA4) */}
        <Script
          strategy="afterInteractive"
          src="https://www.googletagmanager.com/gtag/js?id=G-7HT0CN4KSK"
        />
        <Script
          id="google-analytics"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-7HT0CN4KSK', {
                page_path: window.location.pathname,
              });
            `,
          }}
        />

        {/* Google Tag Manager (GTM) */}
        <Script
          id="google-tag-manager"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','GTM-KN46JPF4');
            `,
          }}
        />

        {/* Microsoft Clarity (Session Recording & Heatmaps - deferred for LCP speed) */}
        <Script
          id="microsoft-clarity"
          strategy="lazyOnload"
          dangerouslySetInnerHTML={{
            __html: `
              (function(c,l,a,r,i,t,y){
                  c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                  t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                  y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
              })(window, document, "clarity", "script", "zckt7q0rlv");
            `,
          }}
        />
      </head>
      <body>
        <QueryProvider>
          <main className="relative">{props.children}</main>
        </QueryProvider>
      </body>
    </html>
  )
}
