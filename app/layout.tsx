import type { Metadata } from "next";
import "./globals.css";
import MotionSettings from "@/components/MotionSettings";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SeasonalEffect from "@/components/SeasonalEffect";
import { CONTACT } from "@/lib/contact";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Property for Sale & Rent in Srinagar, Kashmir - Cloud Seven Realty",
  description:
    "Houses, land, shops and commercial space for sale and rent in Srinagar and across Jammu & Kashmir. Verified titles, on-ground team, and WhatsApp support.",
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_IN",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
};

// Business details in the format Google reads
const businessJsonLd = {
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  image: `${SITE_URL}/og-image.jpg`,
  telephone: `+91${CONTACT.phones[0]}`,
  email: CONTACT.emails[0],
  address: {
    "@type": "PostalAddress",
    addressLocality: "Srinagar",
    addressRegion: "Jammu & Kashmir",
    addressCountry: "IN",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const GA_MEASUREMENT_ID = process.env.GA_MEASUREMENT_ID;

  return (
    <html lang="en">
      <head>
        {/* Fonts */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@400;700&display=swap"
          rel="stylesheet"
        />

        {/* Google Analytics */}
        {GA_MEASUREMENT_ID && (
          <>
            <script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
            />
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${GA_MEASUREMENT_ID}');
                `,
              }}
            />
          </>
        )}
      </head>

      <body className="font-sans antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(businessJsonLd) }}
        />
        <MotionSettings>
          <Navbar />

          {/* ✅ Default site background (AUTO) */}
          <main className="min-h-screen bg-neutral-100">
            {children}
          </main>

          <Footer />
          <SeasonalEffect />
        </MotionSettings>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
