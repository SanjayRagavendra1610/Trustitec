import type { Metadata } from "next";
import Script from "next/script";
import { SiteMediaProvider } from "@/components/SiteMediaProvider";
import SiteShell from "@/components/SiteShell";
import { getSiteMediaMap } from "@/lib/media";

export const dynamic = "force-dynamic";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.globaltrustitec.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "TrustITec Global IT Solutions – Mortgage & IT Services",
    template: "%s | TrustITec Global IT Solutions",
  },
  description:
    "TrustITec Global IT Solutions Pvt Ltd delivers integrated technology solutions, end-to-end US mortgage operations support, AI data services and intelligent business-process services with 99.9% Quality Commitment and Strict TAT Adherence.",
  keywords: [
    "US mortgage outsourcing services",
    "mortgage processing support",
    "title search services USA",
    "pre-closing post-closing mortgage audit",
    "property preservation support USA",
    "IT services and software development",
    "AI data annotation services",
    "cloud solutions",
    "SaaS development",
    "digital marketing",
    "TrustITec Global IT Solutions",
  ],
  alternates: {
    canonical: "./",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "TrustITec Global IT Solutions Pvt Ltd",
    title: "TrustITec Global IT Solutions – US Mortgage & IT Services",
    description:
      "99.9% Quality Commitment | Strict TAT Adherence. End-to-end US mortgage operations support, IT & digital transformation, AI/LLM data services, cloud and SaaS solutions.",
    images: [
      {
        url: "/images/trustitec-hero.jpg",
        width: 1200,
        height: 630,
        alt: "TrustITec Global IT Solutions – Technology, US Mortgage Operations & AI Services",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TrustITec Global IT Solutions – US Mortgage & IT Services",
    description:
      "End-to-end US mortgage operations support, custom IT solutions, AI data annotation, cloud & SaaS products with 99.9% Quality Commitment.",
    images: ["/images/trustitec-hero.jpg"],
  },
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "TrustITec Global IT Solutions Pvt Ltd",
  url: SITE_URL,
  logo: `${SITE_URL}/images/trustitec-logo-official.png`,
  email: "contact@globaltrustitec.com",
  foundingDate: "2019",
  slogan: "Quality Powered by Intelligence — 99.9% Quality Commitment | Strict TAT Adherence",
  contactPoint: [
    {
      "@type": "ContactPoint",
      telephone: "+1-904-593-8545",
      contactType: "sales",
      areaServed: "US",
      availableLanguage: ["English"],
    },
    {
      "@type": "ContactPoint",
      telephone: "+91-99449-09049",
      contactType: "customer service",
      areaServed: ["IN", "US", "GB"],
      availableLanguage: ["English"],
    },
  ],
  address: [
    {
      "@type": "PostalAddress",
      streetAddress: "12220 Atlantic Blvd, Suite 130, #1048",
      addressLocality: "Jacksonville",
      addressRegion: "FL",
      postalCode: "32225",
      addressCountry: "US",
    },
    {
      "@type": "PostalAddress",
      streetAddress: "SF.No. 376/1D, SIPCOT SEZ, Near CRI Pump, Vannakattu Thottam, Perundurai",
      addressLocality: "Erode",
      addressRegion: "Tamil Nadu",
      postalCode: "638052",
      addressCountry: "IN",
    },
    {
      "@type": "PostalAddress",
      streetAddress: "2nd Floor, Mayflower Valencia, 3B, Avinashi Road, Near NAVA India",
      addressLocality: "Coimbatore",
      addressRegion: "Tamil Nadu",
      postalCode: "641037",
      addressCountry: "IN",
    },
  ],
};

const themeInitScript = `
(function(){
  try {
    var saved = localStorage.getItem("trustitec-theme");
    if (saved === "light") {
      document.documentElement.classList.add("tt-light");
      document.documentElement.setAttribute("data-theme", "light");
    } else {
      document.documentElement.classList.remove("tt-light");
      document.documentElement.setAttribute("data-theme", "dark");
    }
  } catch(e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const mediaMap = getSiteMediaMap();
  const faviconUrl = mediaMap.byKey["site_logo"] || "/images/trustitec-logo-official.png";
  const heroBgOverride = mediaMap.overrides["/images/home-2/hero/hero-bg.png"];

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href={faviconUrl} />
        <link rel="shortcut icon" href={faviconUrl} />
        <link href="/css/bootstrap.min.css" rel="stylesheet" />
        <link href="/css/style.css" rel="stylesheet" />
        <link href="/css/responsive.css" rel="stylesheet" />
        <link href="/css/trustitec-duotone.css?v=41" rel="stylesheet" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        {heroBgOverride && (
          <style
            dangerouslySetInnerHTML={{
              __html: `body.trustitec-duotone .hero-2 { background-image: linear-gradient(135deg, rgba(8, 20, 48, 0.90) 0%, rgba(13, 31, 77, 0.76) 55%, rgba(8, 20, 48, 0.92) 100%), url("${heroBgOverride}") !important; }`,
            }}
          />
        )}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="section-bg-3 trustitec-duotone" suppressHydrationWarning>
        <SiteMediaProvider initialMedia={mediaMap}>
          <SiteShell>{children}</SiteShell>
        </SiteMediaProvider>

        <Script src="/js/gsap.js" strategy="afterInteractive" />
        <Script src="/js/gsap-scroll-trigger.js" strategy="afterInteractive" />
        <Script src="/js/gsap-split-text.js" strategy="afterInteractive" />
        <Script src="/js/swiper.min.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
