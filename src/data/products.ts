export type Product = {
  id: string;
  slug: string;
  name: string;
  price: number;
  category: string;
  images: string[];
  badge?: "New" | "Best Seller" | "Low Stock";
  sizes: string[];
  stock: number;
  description: string;
  createdAt: number;
  sold: number;
};

export const products: Product[] = [
  {
    id: "1",
    slug: "atelier-tracksuit",
    name: "Atelier Tracksuit",
    price: 1290,
    category: "Tracksuits",
    images: [],
    badge: "New",
    sizes: ["S", "M", "L", "XL", "2XL"],
    stock: 14,
    description:
      "Black zip-up tracksuit with contrast white stripes. Made for movement, finished clean.",
    createdAt: 5,
    sold: 210,
  },
  {
    id: "2",
    slug: "core-boxy-tee",
    name: "Core Boxy Tee",
    price: 490,
    category: "Tees",
    images: [],
    badge: "Best Seller",
    sizes: ["S", "M", "L", "XL"],
    stock: 42,
    description:
      "Cream boxy jersey with a relaxed drop shoulder. Soft heavyweight cotton with a structured finish.",
    createdAt: 4,
    sold: 640,
  },
  {
    id: "3",
    slug: "green-polo",
    name: "Green Polo",
    price: 550,
    category: "Polos",
    images: [],
    sizes: ["S", "M", "L", "XL", "2XL"],
    stock: 9,
    description:
      "Forest-green polo with a contrast ivory collar. A relaxed cut with clean finishing.",
    createdAt: 3,
    sold: 180,
  },
  {
    id: "4",
    slug: "monogram-cap",
    name: "Monogram Cap",
    price: 390,
    category: "Headwear",
    images: [],
    badge: "Low Stock",
    sizes: ["One Size"],
    stock: 4,
    description:
      "A clean six-panel cap. Everyday shape with a structured crown.",
    createdAt: 2,
    sold: 320,
  },
  {
    id: "5",
    slug: "shadow-longsleeve",
    name: "Shadow Long-Sleeve",
    price: 790,
    category: "Tracksuits",
    images: [],
    sizes: ["S", "M", "L", "XL"],
    stock: 21,
    description:
      "A black long-sleeve layer with subtle contrast details. An easy staple for any rotation.",
    createdAt: 1,
    sold: 140,
  },
  {
    id: "6",
    slug: "west-street-polo",
    name: "Main Street Polo",
    price: 520,
    category: "Polos",
    images: [],
    badge: "New",
    sizes: ["S", "M", "L", "XL", "2XL"],
    stock: 33,
    description:
      "A forest-green polo with a contrast collar. Built for the everyday pace of the city.",
    createdAt: 6,
    sold: 95,
  },
  {
    id: "7",
    slug: "yaconsa-striped-polo",
    name: "Yaconsa Striped Polo",
    price: 650,
    category: "Polos",
    images: [],
    sizes: ["S", "M", "L", "XL"],
    stock: 7,
    description:
      "A black-and-cream striped polo with classic collar detail. A statement piece with a relaxed fit.",
    createdAt: 2,
    sold: 76,
  },
  {
    id: "8",
    slug: "encircled-a-bucket-hat",
    name: "Bucket Hat",
    price: 320,
    category: "Headwear",
    images: [],
    sizes: ["One Size"],
    stock: 0,
    description: "A lightweight cotton bucket hat with a structured brim and clean lines.",
    createdAt: 1,
    sold: 260,
  },
];

export const DEFAULT_CATEGORIES = ["Tracksuits", "Tees", "Polos", "Headwear"] as const;
export const categories = DEFAULT_CATEGORIES;

export const CATALOG_STORAGE_KEY = "ilmb_catalog_products";

/**
 * Reads products saved from the Admin dashboard, falling back to initial catalog
 */
export function getCatalogProducts(): Product[] {
  if (typeof window === "undefined") return products;
  try {
    const saved = window.localStorage.getItem(CATALOG_STORAGE_KEY);
    if (saved) {
      const parsed: unknown = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as Product[];
      }
    }
  } catch {
    // fallback to static products
  }
  return products;
}

export const findProduct = (slug: string) => {
  const all = getCatalogProducts();
  return all.find((product) => product.slug === slug);
};

export const formatPrice = (value: number) =>
  new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    maximumFractionDigits: 0,
  }).format(value);

export const WHATSAPP = "+27 69 430 8483";
export const WHATSAPP_LINK = "https://wa.me/27694308483";
export const INSTAGRAM_HANDLE = "ilovemyblunts_apparel";
export const INSTAGRAM_LINK = "https://instagram.com/ilovemyblunts_apparel";



