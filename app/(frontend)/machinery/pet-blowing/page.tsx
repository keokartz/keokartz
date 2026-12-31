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
  title: "PET Bottle Blowing Machines",
  description:
    "Explore PET blowing machines at Keo Kartz for producing plastic bottles and containers from PET preforms. View machinery details and specifications.",
  alternates: {
    canonical: "/machinery/pet-blowing",
  },
  openGraph: {
    title: "PET Blowing Machines | Keo Kartz",
    description:
      "Discover PET blowing machinery for bottle and container production. Explore equipment details and enquire with Keo Kartz.",
    url: "/machinery/pet-blowing",
    type: "website",
    images: ["/images/PET-Blowing.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "PET Blowing Machines | Keo Kartz",
    description:
      "Explore PET bottle blowing machinery and specifications at Keo Kartz.",
    images: ["/images/PET-Blowing.png"],
  },
};

async function MachineryProducts() {
  await connection();
  await dbConnect();

  const categoryInfo = machineryCategories["pet-blowing"];

  const manualCategoryProducts = getManualProductsForCategory(
    categoryInfo.href,
  );

  const productsFromDB = await Machinery.find({
    category: "pet-blowing",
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
        }),
      ),
    }),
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
