import type { Metadata, Viewport } from "next";
import { Playfair_Display, Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/common/Providers";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-heading",
  display: "swap",
  preload: true,
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-heading-alt",
  display: "swap",
  preload: true,
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  title: {
    default: "BIS-mitra — Your Guide to Indian Standards & BIS Services",
    template: "%s | BIS-mitra",
  },
  description: "Ask about Indian Standards, certification, testing labs, Quality Control Orders, and hallmarking. BIS-mitra helps MSMEs, consumers, and students navigate BIS services with official citations.",
  keywords: [
    "BIS", "Indian Standards", "ISI Mark", "CRS", "Hallmarking",
    "Certification", "Testing Labs", "Quality Control Orders", "QCO",
    "BIS-mitra", "Consumer Affairs"
  ],
  authors: [{ name: "Department of Consumer Affairs" }],
  creator: "BIS-mitra",
  publisher: "Department of Consumer Affairs, Ministry of Consumer Affairs, Food and Public Distribution, Government of India",
  robots: "index, follow",
  openGraph: {
    type: "website",
    locale: "en_IN",
    alternateLocale: ["hi_IN", "bn_IN", "ta_IN", "te_IN", "gu_IN", "kn_IN", "ml_IN", "pa_IN", "or_IN", "ur_IN"],
    siteName: "BIS-mitra",
    title: "BIS-mitra — Your Guide to Indian Standards & BIS Services",
    description: "Ask about Indian Standards, certification, testing labs, and Quality Control Orders.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "BIS-mitra — Traditional Indian design with diya and checkmark logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "BIS-mitra — Your Guide to Indian Standards & BIS Services",
    description: "Ask about Indian Standards, certification, testing labs, and Quality Control Orders.",
    images: ["/og-image.jpg"],
  },
  verification: {
    google: "google-site-verification-code",
  },
};

export const viewport: Viewport = {
  themeColor: "#B58A43",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${cormorant.variable} ${inter.variable} antialiased`}
      dir="ltr"
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/logo/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/logo/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className="min-h-screen bg-background font-body">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}