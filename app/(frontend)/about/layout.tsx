
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us | Industrial Machinery Solutions",
  description:
    "Learn about Keo Kartz, a provider of used plastic processing machinery, injection moulding machines, blow moulding equipment, auxiliary systems, automation components and industrial spare parts.",

  alternates: {
    canonical: "/about",
  },

  openGraph: {
    title: "About Keo Kartz | Industrial Machinery Solutions",
    description:
      "Discover Keo Kartz's approach to industrial machinery, plastic processing equipment, automation systems, quality components and technical support.",
    url: "/about",
    type: "website",
    images: [
      {
        url: "/images/keo-hero.jpg",
        alt: "Keo Kartz industrial machinery solutions",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "About Keo Kartz | Industrial Machinery Solutions",
    description:
      "Learn about Keo Kartz and our industrial machinery and plastic processing solutions.",
    images: ["/images/keo-hero.jpg"],
  },
};

export default function AboutLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
