
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us | Industrial Machinery Enquiries",

  description:
    "Contact Keo Kartz for enquiries about used injection moulding machines, blow moulding machines, PET blowing equipment, auxiliary machinery, genuine spare parts and industrial solutions.",

  alternates: {
    canonical: "/contact",
  },

  openGraph: {
    type: "website",
    url: "/contact",
    title: "Contact Keo Kartz | Industrial Machinery Enquiries",
    description:
      "Get in touch with Keo Kartz for industrial machinery, plastic processing equipment, automation systems, spare parts and technical support.",
    images: [
      {
        url: "/images/keo-hero.jpg",
        alt: "Industrial machinery solutions at Keo Kartz",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Contact Keo Kartz | Industrial Machinery Enquiries",
    description:
      "Contact Keo Kartz to discuss your industrial machinery and plastic processing requirements.",
    images: ["/images/keo-hero.jpg"],
  },
};

export default function ContactLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
