
export type ProductStatus = "available" | "out-of-stock";

export type MachineryProduct = {
  id: string | number;
  name: string;
  description: string;
  category: string;
  categoryHref: string;
  image: string;
  price: string | number;
  status: ProductStatus;
  featured?: boolean;
  specifications: {
    label: string;
    value: string;
  }[];
};

export type MachineryCategory = {
  name: string;
  eyebrow: string;
  description: string;
  image: string;
  imageAlt: string;
  href: string;
  intro: string;
  products: MachineryProduct[];
};

// MANUAL PRODUCTS
// These products exist only in frontend code.
// featured: true  -> category page + Featured Equipment
// featured: false -> category page only

export const manualProducts: MachineryProduct[] = [
  {
    id: "manual-001",
    name: "Haitian MA2000",
    description:
      "Injection moulding equipment for plastic component manufacturing.",
    category: "Injection Moulding",
    categoryHref: "/machinery/injection-moulding",
    image: "/images/Contact.jpg",
    price: 1850000,
    status: "available",
    featured: true,
    specifications: [
      { label: "Clamping Force", value: "200 Ton" },
      { label: "Shot Weight", value: "680 g" },
      { label: "Screw Diameter", value: "60 mm" },
      { label: "Motor Type", value: "Servo" },
    ],
  },
  {
    id: "manual-002",
    name: "Windsor 300T Injection",
    description:
      "Injection moulding machinery for higher clamping-force applications.",
    category: "Injection Moulding",
    categoryHref: "/machinery/injection-moulding",
    image: "/images/Contact.jpg",
    price: 2400000,
    status: "available",
    featured: true,
    specifications: [
      { label: "Clamping Force", value: "300 Ton" },
      { label: "Shot Weight", value: "1100 g" },
      { label: "Controller", value: "PLC" },
      { label: "Motor Type", value: "Induction" },
    ],
  },
];

// CATEGORY DEFINITIONS

export const machineryCategories: Record<string, MachineryCategory> = {
  "injection-moulding": {
    name: "Injection Moulding",
    eyebrow: "Precision Plastic Processing",
    description:
      "Explore our injection moulding machinery, designed for precision plastic processing and the efficient production of high-quality components. Discover equipment suited to a wide range of manufacturing applications.",
    image: "/images/Injection-Moulding.png",
    imageAlt: "Industrial machinery at Keo Kartz",
    href: "/machinery/injection-moulding",
    intro:
      "Discover our injection moulding machinery collection. Explore product details, compare specifications and find equipment suited to your production requirements.",
    products: [],
  },

  "blow-moulding": {
    name: "Blow Moulding",
    eyebrow: "Hollow Plastic Manufacturing",
    description:
      "Discover our blow moulding machinery for producing hollow plastic products, bottles and containers. Explore equipment designed to support consistent output and efficient manufacturing operations.",
    image: "/images/Blow-Moulding.png",
    imageAlt: "Industrial machinery at Keo Kartz",
    href: "/machinery/blow-moulding",
    intro:
      "Explore our blow moulding machinery collection. Review equipment details and specifications to identify the right solution for your manufacturing needs.",
    products: [],
  },

  "pet-blowing": {
  name: "PET Blowing",
  eyebrow: "PET Bottle Manufacturing",
 description:
  "Explore our PET blowing machinery for producing plastic bottles and containers from PET preforms, supporting consistent quality and reliable production.",
  image: "/images/PET-Blowing.png",
  imageAlt: "PET bottle blowing machinery for plastic bottle production",
  href: "/machinery/pet-blowing",
  intro:
  "Explore our PET blowing machinery collection. Review equipment details and specifications for your bottle production requirements.",
  products: [],
},

  "auxiliary-equipment": {
    name: "Auxiliary Equipment",
    eyebrow: "Supporting Systems & Equipment",
    description:
      "Explore our range of auxiliary equipment, including essential supporting systems for plastic processing machinery. Find solutions that help improve production efficiency and support smooth day-to-day operations.",
    image: "/images/Auxiliary-Equipment.png",
    imageAlt: "Industrial machinery at Keo Kartz",
    href: "/machinery/auxiliary-equipment",
    intro:
      "Explore our auxiliary equipment collection, including supporting systems for plastics processing and production environments.",
    products: [],
  },

  "genuine-parts": {
    name: "Genuine Parts",
    eyebrow: "Reliable Components & Spares",
    description:
      "Browse our collection of genuine machinery parts and components. Find reliable spares designed to support equipment maintenance, compatibility and long-term operating performance.",
    image: "/images/Genuine-Parts.png",
    imageAlt: "Industrial machinery at Keo Kartz",
    href: "/machinery/genuine-parts",
    intro:
      "Browse our genuine parts collection. Explore component details and contact our team to check compatibility with your machinery.",
    products: [],
  },
};

// Used by category pages to include every manual product,
// regardless of its featured setting.
export function getManualProductsForCategory(categoryHref: string) {
  return manualProducts.filter(
    (product) => product.categoryHref === categoryHref
  );
}

// Admin-uploaded products selected for Featured Equipment.
// Add actual MongoDB product IDs here.
export const featuredAdminProductIds: string[] = [
  // "YOUR_MONGODB_PRODUCT_ID",
  // "YOUR_ANOTHER_MONGODB_PRODUCT_ID",
];
