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
  title: "Used Injection Moulding Machines",
  description:
    "Explore used injection moulding machines at Keo Kartz. View available machinery, specifications and equipment for different plastic manufacturing applications.",
  alternates: {
    canonical: "/machinery/injection-moulding",
  },
  openGraph: {
    title: "Injection Moulding Machines | Keo Kartz",
    description:
      "Discover injection moulding machinery for plastic component manufacturing. Explore equipment details and enquire with Keo Kartz.",
    url: "/machinery/injection-moulding",
    type: "website",
    images: ["/images/Injection-Moulding.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Injection Moulding Machines | Keo Kartz",
    description:
      "Explore injection moulding machinery and specifications at Keo Kartz.",
    images: ["/images/Injection-Moulding.png"],
  },
};

async function MachineryProducts() {
  await connection();
  await dbConnect();

  const categoryInfo = machineryCategories["injection-moulding"];

  const manualCategoryProducts =
    getManualProductsForCategory(categoryInfo.href);

  const productsFromDB = await Machinery.find({
    category: "injection-moulding",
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