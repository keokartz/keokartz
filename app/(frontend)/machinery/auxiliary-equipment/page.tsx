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
  title: "Plastic Processing Auxiliary Equipment",
  description:
    "Explore auxiliary equipment at Keo Kartz, including supporting systems for plastic processing machinery and manufacturing operations.",
  alternates: {
    canonical: "/machinery/auxiliary-equipment",
  },
  openGraph: {
    title: "Auxiliary Equipment | Keo Kartz",
    description:
      "Discover supporting equipment and systems for plastic processing machinery. Explore available equipment at Keo Kartz.",
    url: "/machinery/auxiliary-equipment",
    type: "website",
    images: ["/images/Auxiliary-Equipment.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Auxiliary Equipment | Keo Kartz",
    description:
      "Explore auxiliary equipment and supporting systems at Keo Kartz.",
    images: ["/images/Auxiliary-Equipment.png"],
  },
};

async function MachineryProducts() {
  await connection();
  await dbConnect();

  const categoryInfo = machineryCategories["auxiliary-equipment"];

  const manualCategoryProducts =
    getManualProductsForCategory(categoryInfo.href);

  const productsFromDB = await Machinery.find({
    category: "auxiliary-equipment",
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