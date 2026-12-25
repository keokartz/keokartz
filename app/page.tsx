
import { Suspense } from "react";
import { connection } from "next/server";

import dbConnect from "@/lib/mongodb";
import Machinery from "@/models/Machinery";
import {
  machineryCategories,
  manualProducts,
  featuredAdminProductIds,
} from "@/data/machinery";

import FeaturedEquipment from "@/components/home/FeaturedEquipment";
import Hero from "@/components/home/Hero";
import HowItWorks from "@/components/home/HowItWorks";
import MachineryCategories from "@/components/home/MachineryCategories";
import WhoWeAre from "@/components/home/WhoWeAre";
import WhyChooseUs from "@/components/home/WhyChooseUs";

const FEATURED_LIMIT = 10;

async function FeaturedEquipmentData() {
  await connection();
  await dbConnect();

  // 1. MANUAL FEATURED PRODUCTS
  // Only products marked featured: true are included.
  const manualFeaturedProducts = manualProducts
    .filter(
      (product) =>
        product.featured === true && product.status === "available"
    )
    .slice(0, FEATURED_LIMIT);

  const manualMachines = manualFeaturedProducts.map((product) => ({
    id: String(product.id),
    name: product.name,
    category: product.category,
    categoryHref: product.categoryHref,
    image: product.image,
    price: product.price,
    specifications: product.specifications,
  }));

  // Remaining slots after manual products.
  const remainingAfterManual =
    FEATURED_LIMIT - manualMachines.length;

 // 2. ADMIN-SELECTED DATABASE PRODUCTS
// Fetch all selected IDs first, then filter valid products.
// This prevents invalid or unavailable IDs from consuming slots.

const selectedAdminProducts =
  featuredAdminProductIds.length > 0
    ? await Machinery.find({
        _id: { $in: featuredAdminProductIds },
        status: "available",
      }).lean()
    : [];

// Preserve the order defined in featuredAdminProductIds.
const adminProductMap = new Map(
  selectedAdminProducts.map((product) => [
    product._id.toString(),
    product,
  ])
);

const orderedAdminProducts = featuredAdminProductIds
  .map((id) => adminProductMap.get(id))
  .filter(
    (product) =>
      product !== undefined &&
      Boolean(machineryCategories[product.category])
  )
  .slice(0, remainingAfterManual);

const adminMachines = orderedAdminProducts.map((product) => {
  const categoryInfo = machineryCategories[product.category];

  return {
    id: product._id.toString(),
    name: product.name,
    category: categoryInfo.name,
    categoryHref: categoryInfo.href,
    image: product.image.url,
    price: product.price,
    specifications: product.specifications.map(
      (spec: { label: string; value: string }) => ({
        label: spec.label,
        value: spec.value,
      })
    ),
  };
});

  // 3. FILL REMAINING SLOTS WITH NEWEST DATABASE PRODUCTS
  const selectedDatabaseIds = orderedAdminProducts.map(
    (product) => product._id
  );

  const remainingAfterAdmin =
    FEATURED_LIMIT - manualMachines.length - adminMachines.length;

  const latestProducts =
    remainingAfterAdmin > 0
      ? await Machinery.find({
          status: "available",
          ...(selectedDatabaseIds.length > 0
            ? { _id: { $nin: selectedDatabaseIds } }
            : {}),
        })
          .sort({ createdAt: -1 })
          .limit(remainingAfterAdmin)
          .lean()
      : [];

  const latestMachines = latestProducts
    .map((product) => {
      const categoryInfo = machineryCategories[product.category];

      // Skip products with an unknown category.
      if (!categoryInfo) return null;

      return {
        id: product._id.toString(),
        name: product.name,
        category: categoryInfo.name,
        categoryHref: categoryInfo.href,
        image: product.image.url,
        price: product.price,
        specifications: product.specifications.map(
          (spec: { label: string; value: string }) => ({
            label: spec.label,
            value: spec.value,
          })
        ),
      };
    })
    .filter((product) => product !== null);

  // 4. COMBINE EVERYTHING (MAXIMUM 10)
  const machines = [
    ...manualMachines,
    ...adminMachines,
    ...latestMachines,
  ].slice(0, FEATURED_LIMIT);

  if (machines.length === 0) return null;

  return <FeaturedEquipment machines={machines} />;
}

export default function Home() {
  return (
    <main>
      <Hero />
      <WhoWeAre />
      <MachineryCategories />

      <Suspense fallback={null}>
        <FeaturedEquipmentData />
      </Suspense>

      <WhyChooseUs />
      <HowItWorks />
    </main>
  );
}
