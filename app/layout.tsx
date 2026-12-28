
import type { Metadata } from "next";
import localFont from "next/font/local";
import { Sora, Montserrat, Inter } from "next/font/google";

import "./globals.css";

const signord = localFont({
  src: "./fonts/signord.otf",
  variable: "--font-signord-local",
  display: "swap",
  weight: "400",
});

const sora = Sora({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-sora",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-montserrat",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl = "https://keokartz.vercel.app";

const siteName = "Keo Kartz";

const siteDescription =
  "Explore industrial machinery solutions from Keo Kartz, including injection moulding machines, blow moulding machines, PET moulding equipment, auxiliary equipment and genuine spare parts.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  applicationName: siteName,

  title: {
    default: "Keo Kartz | Industrial Machinery Solutions",
    template: "%s | Keo Kartz",
  },

  description: siteDescription,

 keywords: [
  "Keo Kartz",
  "industrial machinery supplier",
  "used industrial machinery",
  "used plastic processing machinery",
  "used injection moulding machines",
  "injection moulding machinery",
  "used blow moulding machines",
  "blow moulding machinery",
  "PET blowing machines",
  "PET bottle blowing machinery",
  "plastic processing equipment",
  "plastic machinery auxiliary equipment",
  "industrial automation systems",
  "PLC systems",
  "servo systems",
  "industrial machinery spare parts",
  "genuine machinery spare parts",
  "plastic manufacturing equipment",
  "industrial machinery solutions",
],

  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName,
    title: "Keo Kartz | Industrial Machinery Solutions",
    description: siteDescription,
    images: [
      {
        url: "/images/keo-hero.jpg",
        alt: "Keo Kartz - Industrial Machinery Solutions",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Keo Kartz | Industrial Machinery Solutions",
    description: siteDescription,
    images: [
      {
        url: "/images/keo-hero.jpg",
        alt: "Keo Kartz - Industrial Machinery Solutions",
      },
    ],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  category: "business",
};

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteName,
    url: siteUrl,
    description: siteDescription,
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteName,
    url: siteUrl,
    inLanguage: "en-IN",
  },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body
        className={`${signord.variable} ${sora.variable} ${montserrat.variable} ${inter.variable}`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData),
          }}
        />

        {children}
      </body>
    </html>
  );
}
