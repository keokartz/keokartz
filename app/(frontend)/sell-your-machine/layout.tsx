import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sell Your Used Machinery | Submit a Machine Enquiry",
  description:
    "Looking to sell used plastic processing machinery or industrial equipment? Submit your machine details to Keo Kartz, including its model, condition and location.",
  alternates: {
    canonical: "/sell-your-machine",
  },
  openGraph: {
    type: "website",
    url: "/sell-your-machine",
    title: "Sell Your Used Machinery | Keo Kartz",
    description:
      "Have used injection moulding, blow moulding or other industrial machinery to sell? Share your machine details with Keo Kartz.",
    images: [
      {
        url: "/images/sell-your-machine.jpg",
        alt: "Industrial machinery available for selling enquiries at Keo Kartz",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sell Your Used Machinery | Keo Kartz",
    description:
      "Submit your used machinery details to Keo Kartz and enquire about selling your industrial equipment.",
    images: ["/images/sell-your-machine.jpg`"],
  },
};

export default function SellYourMachineLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}