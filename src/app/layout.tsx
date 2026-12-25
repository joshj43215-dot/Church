import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import type { ReactNode } from "react";
import { EB_Garamond, Source_Sans_3 } from "next/font/google";
import { AccessibilityToolbar } from "@/components/ui/accessibility-toolbar";
import { SeasonTheme } from "@/components/ui/season-theme";
import { SeasonThemeSync } from "@/components/ui/season-theme-sync";
import { RouteWash } from "@/components/ui/route-wash";
import { GlassPointer } from "@/components/ui/glass-pointer";
import { SmoothScroll } from "@/components/ui/smooth-scroll";
import { ScrollProgress } from "@/components/ui/scroll-progress";
import { FirstLoadIntro } from "@/components/ui/first-load-intro";
import { LanguageProvider } from "@/lib/i18n";
import "lenis/dist/lenis.css";
import "./globals.css";

const ebGaramond = EB_Garamond({
  variable: "--font-eb-garamond",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const sourceSans = Source_Sans_3({
  variable: "--font-source-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const siteTitle = "St. Benedict Mission | Malayalam Qurbana in Birmingham";
const siteDescription =
  "St. Benedict Mission is a Syro-Malabar Catholic mission in Saltley, Birmingham, with Malayalam Qurbana every Sunday at 11:00 am.";

export const metadata: Metadata = {
  metadataBase: new URL("https://st-benedict-mission.vercel.app"),
  title: siteTitle,
  description: siteDescription,
  applicationName: "St. Benedict Mission",
  keywords: ["St. Benedict Mission", "Syro-Malabar Catholic", "Malayalam Qurbana", "Saltley", "Birmingham"],
  manifest: "/manifest.webmanifest",
  alternates: {
    canonical: "/",
  },
  verification: {
    google: "RNcylxtYj_4Bm9arlbMcwV3Eq8Rw1FM3QMEW1tkdPsU",
  },
  appleWebApp: {
    capable: true,
    title: "St. Benedict",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    type: "website",
    url: "/",
    siteName: "St. Benedict Mission",
    locale: "en_GB",
    images: [
      {
        url: "/images/og.jpg?v=2",
        width: 1200,
        height: 630,
        alt: "St. Benedict Mission, Saltley, Birmingham",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/images/og.jpg?v=2"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#18202C" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${ebGaramond.variable} ${sourceSans.variable} h-full antialiased`}
    >
      <head>
        <style
          dangerouslySetInnerHTML={{
            __html:
              "@media (max-width:767px),(max-width:1024px) and (max-height:540px){html{scrollbar-width:none}*{scrollbar-width:none!important}*::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}}",
          }}
        />
        <link rel="preconnect" href="https://impro.usercontent.one" crossOrigin="" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(()=>{try{const root=document.documentElement;root.classList.add('js');const stored=localStorage.getItem('sbm-accessibility');let pref=null;try{pref=stored?JSON.parse(stored):null}catch{}const t=pref&&pref.theme;const dark=t==='dark'||(t!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);root.classList.toggle('dark',dark);root.dataset.theme=dark?'dark':'light';}catch(e){document.documentElement.classList.add('js');}})();`,
          }}
        />
        <SeasonTheme />
      </head>
      <body className="min-h-full overflow-x-hidden">
        <a
          href="#main-content"
          className="sr-only text-white focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-forest focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-white"
        >
          <span className="skip-en">Skip to main content</span>
          <span className="skip-ml">പ്രധാന ഉള്ളടക്കത്തിലേക്ക് പോകുക</span>
        </a>
        <LanguageProvider>
          <SmoothScroll />
          <SeasonThemeSync />
          <FirstLoadIntro />
          <GlassPointer />
          <ScrollProgress />
          <RouteWash />
          <div className="grain-overlay" aria-hidden />
          <AccessibilityToolbar />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Church",
                name: "St. Benedict Mission",
                description: siteDescription,
                url: "https://st-benedict-mission.vercel.app/",
                address: {
                  "@type": "PostalAddress",
                  streetAddress: "141 Parkfield Road, Saltley",
                  addressLocality: "Birmingham",
                  postalCode: "B8 3BB",
                  addressCountry: "GB",
                },
                sameAs: [
                  "https://www.instagram.com/saltleymission",
                  "https://www.facebook.com/profile.php?id=100080294977617",
                ],
              }),
            }}
          />
          {children}
          <Analytics />
        </LanguageProvider>
      </body>
    </html>
  );
}
