import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import dbConnect from "@/lib/mongodb";
import Machinery from "@/models/Machinery";
import MachineryCategoryPage from "@/components/machinery/MachineryCategoryPage";
import {
  machineryCategories,
  getManualProductsForCategory,
  type MachineryProduct,
} from "@/data/machinery";

export const metadata: Metadata = {
  title: "Industrial Machinery Genuine Parts & Spares",
  description:
    "Explore genuine machinery parts and spare components at Keo Kartz for plastic processing machines and auxiliary equipment.",
  alternates: {
    canonical: "/machinery/genuine-parts",
  },
  openGraph: {
    title: "Genuine Machinery Parts | Keo Kartz",
    description:
      "Browse genuine industrial machinery parts and spare components. Contact Keo Kartz for equipment compatibility enquiries.",
    url: "/machinery/genuine-parts",
    type: "website",
    images: ["/images/Genuine-Parts.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Genuine Machinery Parts | Keo Kartz",
    description:
      "Explore genuine machinery parts and spare components at Keo Kartz.",
    images: ["/images/Genuine-Parts.png"],
  },
};

async function MachineryProducts() {
  await connection();
  await dbConnect();

  const categoryInfo = machineryCategories["genuine-parts"];

  const manualCategoryProducts =
    getManualProductsForCategory(categoryInfo.href);

  const productsFromDB = await Machinery.find({
    category: "genuine-parts",
  })
    .sort({ status: 1, createdAt: -1 })
    .lean();

  const databaseProducts: MachineryProduct[] = productsFromDB.map(
    (product) => ({
      id: product._id.toString(),
      name: product.name,
      description: "",
      category: categoryInfo.name,
      categoryHref: categoryInfo.href,
      image: product.image.url,
      price: product.price,
      status: product.status,
      specifications: product.specifications.map(
        (spec: { label: string; value: string }) => ({
          label: spec.label,
          value: spec.value,
        })
      ),
    })
  );

  const products: MachineryProduct[] = [
    ...manualCategoryProducts,
    ...databaseProducts,
  ];

  return (
    <MachineryCategoryPage
      category={{
        ...categoryInfo,
        products,
      }}
    />
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <MachineryProducts />
    </Suspense>
  );
}