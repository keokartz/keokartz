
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

const sharedProductImage = "/images/featured-1.jpg";

// MANUAL PRODUCTS
// These products exist only in frontend code.
// featured: true  -> category page + Featured Equipment
// featured: false -> category page only

export const manualProducts: MachineryProduct[] = [
  {
    id: "manual-001",
    name: "Haitian MA2000",
    description: "Injection moulding equipment for plastic component manufacturing.",
    category: "Injection Moulding",
    categoryHref: "/machinery/injection-moulding",
    image: sharedProductImage,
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
    description: "Injection moulding machinery for higher clamping-force applications.",
    category: "Injection Moulding",
    categoryHref: "/machinery/injection-moulding",
    image: sharedProductImage,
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
  {
    id: "manual-003",
    name: "Haitian Mars Series",
    description: "Injection moulding machinery for consistent plastic production.",
    category: "Injection Moulding",
    categoryHref: "/machinery/injection-moulding",
    image: sharedProductImage,
    price: 2100000,
    status: "available",
    featured: true,
    specifications: [
      { label: "Clamping Force", value: "250 Ton" },
      { label: "Shot Weight", value: "850 g" },
      { label: "Screw Diameter", value: "65 mm" },
      { label: "Motor Type", value: "Servo" },
    ],
  },
  {
    id: "manual-004",
    name: "Bekum Blow Moulder",
    description: "Blow moulding equipment for hollow plastic packaging applications.",
    category: "Blow Moulding",
    categoryHref: "/machinery/blow-moulding",
    image: sharedProductImage,
    price: 950000,
    status: "available",
    featured: true,
    specifications: [
      { label: "Bottle Capacity", value: "5000 ml" },
      { label: "Output", value: "800 Bottles/hr" },
      { label: "Controller", value: "PLC" },
      { label: "Machine Type", value: "Hydraulic" },
    ],
  },
  {
    id: "manual-005",
    name: "Extrusion Blow Moulding Machine",
    description: "Automated equipment for extrusion blow moulding and container production.",
    category: "Blow Moulding",
    categoryHref: "/machinery/blow-moulding",
    image: sharedProductImage,
    price: 1250000,
    status: "available",
    featured: true,
    specifications: [
      { label: "Bottle Capacity", value: "2 L" },
      { label: "Output", value: "400 Bottles/hr" },
      { label: "Controller", value: "PLC" },
      { label: "Operation", value: "Automatic" },
    ],
  },
  {
    id: "manual-006",
    name: "Sidel PET Blower SBO8",
    description: "PET bottle production equipment for high-output manufacturing lines.",
    category: "PET Moulding",
    categoryHref: "/machinery/pet-moulding",
    image: sharedProductImage,
    price: 3200000,
    status: "available",
    featured: true,
    specifications: [
      { label: "Bottle Capacity", value: "2 L" },
      { label: "Output", value: "8000 Bottles/hr" },
      { label: "Cavity Count", value: "8" },
      { label: "Operation", value: "Automatic" },
    ],
  },
  {
    id: "manual-007",
    name: "PET Stretch Blow Moulding",
    description: "PET stretch blow moulding equipment for bottle manufacturing.",
    category: "PET Moulding",
    categoryHref: "/machinery/pet-moulding",
    image: sharedProductImage,
    price: 1800000,
    status: "available",
    featured: true,
    specifications: [
      { label: "Bottle Capacity", value: "1.5 L" },
      { label: "Output", value: "3000 Bottles/hr" },
      { label: "Cavity Count", value: "4" },
      { label: "Operation", value: "Semi-auto" },
    ],
  },
  {
    id: "manual-008",
    name: "Atlas Copco GA37 Compressor",
    description: "Supporting compressed-air equipment for plastics processing environments.",
    category: "Auxiliary Equipment",
    categoryHref: "/machinery/auxiliary-equipment",
    image: sharedProductImage,
    price: 320000,
    status: "available",
    featured: true,
    specifications: [
      { label: "Capacity", value: "210 CFM" },
      { label: "Pressure", value: "8 Bar" },
      { label: "Compressor Type", value: "Screw" },
      { label: "Motor Power", value: "37 kW" },
    ],
  },
  {
    id: "manual-009",
    name: "Dimplex 10TR Chiller",
    description: "Process cooling equipment for temperature management in manufacturing.",
    category: "Auxiliary Equipment",
    categoryHref: "/machinery/auxiliary-equipment",
    image: sharedProductImage,
    price: 280000,
    status: "available",
    featured: true,
    specifications: [
      { label: "Cooling Capacity", value: "10 TR" },
      { label: "Water Tank", value: "300 L" },
      { label: "Flow Rate", value: "120 LPM" },
      { label: "Temp. Range", value: "7–35°C" },
    ],
  },
  {
    id: "manual-010",
    name: "Industrial Machine Spare Parts",
    description: "Genuine replacement parts for supported industrial machinery.",
    category: "Genuine Parts",
    categoryHref: "/machinery/genuine-parts",
    image: sharedProductImage,
    price: 45000,
    status: "available",
    featured: true,
    specifications: [
      { label: "Part Type", value: "Genuine" },
      { label: "Compatibility", value: "Multiple Models" },
      { label: "Condition", value: "New" },
      { label: "Availability", value: "In Stock" },
    ],
  },
  
  {
    id: "manual-011",
    name: "Haitian MA1600",
    description: "Compact injection moulding machinery for precision plastic component production.",
    category: "Injection Moulding",
    categoryHref: "/machinery/injection-moulding",
    image: sharedProductImage,
    price: 1450000,
    status: "available",
    featured: false,
    specifications: [
      { label: "Clamping Force", value: "160 Ton" },
      { label: "Shot Weight", value: "450 g" },
      { label: "Screw Diameter", value: "50 mm" },
      { label: "Motor Type", value: "Servo" },
    ],
  },
  {
    id: "manual-012",
    name: "Windsor 250T Injection",
    description: "Industrial injection moulding equipment for medium-scale manufacturing.",
    category: "Injection Moulding",
    categoryHref: "/machinery/injection-moulding",
    image: sharedProductImage,
    price: 1950000,
    status: "available",
    featured: false,
    specifications: [
      { label: "Clamping Force", value: "250 Ton" },
      { label: "Shot Weight", value: "750 g" },
      { label: "Controller", value: "PLC" },
      { label: "Motor Type", value: "Servo" },
    ],
  },
  {
    id: "manual-013",
    name: "Automatic Extrusion Blow Moulder",
    description: "Automatic blow moulding equipment for industrial plastic container production.",
    category: "Blow Moulding",
    categoryHref: "/machinery/blow-moulding",
    image: sharedProductImage,
    price: 1550000,
    status: "available",
    featured: false,
    specifications: [
      { label: "Bottle Capacity", value: "5 L" },
      { label: "Output", value: "600 Bottles/hr" },
      { label: "Controller", value: "PLC" },
      { label: "Operation", value: "Automatic" },
    ],
  },
  {
    id: "manual-014",
    name: "Double Station Blow Moulding Machine",
    description: "Dual-station blow moulding equipment for efficient container manufacturing.",
    category: "Blow Moulding",
    categoryHref: "/machinery/blow-moulding",
    image: sharedProductImage,
    price: 1850000,
    status: "available",
    featured: false,
    specifications: [
      { label: "Bottle Capacity", value: "10 L" },
      { label: "Output", value: "500 Bottles/hr" },
      { label: "Station Count", value: "2" },
      { label: "Operation", value: "Automatic" },
    ],
  },
  {
    id: "manual-015",
    name: "Automatic PET Bottle Blowing Machine",
    description: "Automated PET bottle production equipment for beverage packaging applications.",
    category: "PET Moulding",
    categoryHref: "/machinery/pet-moulding",
    image: sharedProductImage,
    price: 2250000,
    status: "available",
    featured: false,
    specifications: [
      { label: "Bottle Capacity", value: "2 L" },
      { label: "Output", value: "4000 Bottles/hr" },
      { label: "Cavity Count", value: "6" },
      { label: "Operation", value: "Automatic" },
    ],
  },
  {
    id: "manual-016",
    name: "Semi Automatic PET Blower",
    description: "Semi-automatic PET bottle moulding equipment for small and medium production units.",
    category: "PET Moulding",
    categoryHref: "/machinery/pet-moulding",
    image: sharedProductImage,
    price: 950000,
    status: "available",
    featured: false,
    specifications: [
      { label: "Bottle Capacity", value: "1.5 L" },
      { label: "Output", value: "1200 Bottles/hr" },
      { label: "Cavity Count", value: "2" },
      { label: "Operation", value: "Semi-auto" },
    ],
  },
  {
    id: "manual-017",
    name: "Industrial Plastic Granulator",
    description: "Granulating equipment for recycling and processing plastic production waste.",
    category: "Auxiliary Equipment",
    categoryHref: "/machinery/auxiliary-equipment",
    image: sharedProductImage,
    price: 185000,
    status: "available",
    featured: false,
    specifications: [
      { label: "Capacity", value: "200 kg/hr" },
      { label: "Motor Power", value: "15 kW" },
      { label: "Blade Type", value: "Rotary" },
      { label: "Operation", value: "Automatic" },
    ],
  },
  {
    id: "manual-018",
    name: "Industrial Hopper Dryer",
    description: "Material drying equipment for moisture control before plastic processing.",
    category: "Auxiliary Equipment",
    categoryHref: "/machinery/auxiliary-equipment",
    image: sharedProductImage,
    price: 95000,
    status: "available",
    featured: false,
    specifications: [
      { label: "Capacity", value: "100 kg" },
      { label: "Heating Power", value: "6 kW" },
      { label: "Material", value: "Stainless Steel" },
      { label: "Operation", value: "Automatic" },
    ],
  },
  {
    id: "manual-019",
    name: "Injection Moulding Screw Assembly",
    description: "Replacement screw and barrel assembly for compatible injection moulding machines.",
    category: "Genuine Parts",
    categoryHref: "/machinery/genuine-parts",
    image: sharedProductImage,
    price: 65000,
    status: "available",
    featured: false,
    specifications: [
      { label: "Part Type", value: "Screw Assembly" },
      { label: "Material", value: "Alloy Steel" },
      { label: "Compatibility", value: "Selected Models" },
      { label: "Condition", value: "New" },
    ],
  },
  {
    id: "manual-020",
    name: "Hydraulic Pump Assembly",
    description: "Replacement hydraulic pump assembly for compatible industrial machinery.",
    category: "Genuine Parts",
    categoryHref: "/machinery/genuine-parts",
    image: sharedProductImage,
    price: 85000,
    status: "available",
    featured: false,
    specifications: [
      { label: "Part Type", value: "Hydraulic Pump" },
      { label: "Application", value: "Industrial Machinery" },
      { label: "Compatibility", value: "Selected Models" },
      { label: "Condition", value: "New" },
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
    image: "/images/keo-hero.jpg",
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
    image: "/images/keo-hero.jpg",
    imageAlt: "Industrial machinery at Keo Kartz",
    href: "/machinery/blow-moulding",
    intro:
      "Explore our blow moulding machinery collection. Review equipment details and specifications to identify the right solution for your manufacturing needs.",
    products: [],
  },

  "pet-moulding": {
    name: "PET Moulding",
    eyebrow: "PET Bottle Production",
    description:
      "Explore our PET moulding machinery for the production of PET preforms and bottles. Find equipment designed to deliver reliable performance and support different production requirements.",
    image: "/images/keo-hero.jpg",
    imageAlt: "Industrial machinery at Keo Kartz",
    href: "/machinery/pet-moulding",
    intro:
      "Browse our PET moulding machinery collection. Compare product specifications and explore equipment for your PET manufacturing requirements.",
    products: [],
  },

  "auxiliary-equipment": {
    name: "Auxiliary Equipment",
    eyebrow: "Supporting Systems & Equipment",
    description:
      "Explore our range of auxiliary equipment, including essential supporting systems for plastic processing machinery. Find solutions that help improve production efficiency and support smooth day-to-day operations.",
    image: "/images/keo-hero.jpg",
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
    image: "/images/keo-hero.jpg",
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
