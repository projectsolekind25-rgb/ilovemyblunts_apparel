import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  CATALOG_STORAGE_KEY,
  getCatalogProducts,
  products as defaultProducts,
  type Product,
} from "@/data/products";
import { externalSupabase } from "@/lib/supabase-external";

export type CartLine = {
  id: string;
  slug: string;
  size: string;
  qty: number;
};

type StoreValue = {
  lines: CartLine[];
  catalog: Product[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  add: (product: Product, size: string, qty?: number) => void;
  remove: (id: string, size: string) => void;
  setQty: (id: string, size: string, qty: number) => void;
  count: number;
  subtotal: number;
  wishlist: string[];
  toggleWishlist: (id: string) => void;
  refreshCatalog: () => void;
};

const StoreContext = createContext<StoreValue | null>(null);

function readArray<T>(key: string, fallback: T[]): T[] {
  if (typeof window === "undefined") return fallback;
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(key) ?? "null");
    return Array.isArray(value) ? (value as T[]) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [catalog, setCatalog] = useState<Product[]>(defaultProducts);
  const [cartOpen, setCartOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const refreshCatalog = useCallback(async () => {
    try {
      const { data, error } = await externalSupabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data && data.length > 0) {
        const mapped: Product[] = data.map((row) => ({
          id: row.id,
          slug: row.slug,
          name: row.name,
          price: Number(row.price),
          category: row.category,
          images: Array.isArray(row.images) ? row.images : [],
          badge: row.badge ?? undefined,
          sizes: Array.isArray(row.sizes) ? row.sizes : ["S", "M", "L", "XL"],
          stock: Number(row.stock ?? 0),
          description: row.description ?? "",
          createdAt: Number(row.created_at ?? Date.now()),
          sold: Number(row.sold ?? 0),
        }));
        setCatalog(mapped);
        window.localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(mapped));
        return;
      }
    } catch {
      // fallback to localStorage
    }
    setCatalog(getCatalogProducts());
  }, []);

  useEffect(() => {
    setLines(readArray<CartLine>("ao_cart", []));
    setWishlist(readArray<string>("ao_wishlist", []));
    setCatalog(getCatalogProducts());
    setHydrated(true);

    // Initial Supabase fetch
    void refreshCatalog();

    const handleStorage = (e: StorageEvent) => {
      if (e.key === CATALOG_STORAGE_KEY) {
        setCatalog(getCatalogProducts());
      }
    };
    window.addEventListener("storage", handleStorage);
    window.addEventListener("ilmb_catalog_updated", refreshCatalog);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("ilmb_catalog_updated", refreshCatalog);
    };
  }, [refreshCatalog]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem("ao_cart", JSON.stringify(lines));
    window.localStorage.setItem("ao_wishlist", JSON.stringify(wishlist));
  }, [hydrated, lines, wishlist]);

  const add = useCallback((product: Product, size: string, qty = 1) => {
    setLines((previous) => {
      const found = previous.find((line) => line.id === product.id && line.size === size);
      if (found) {
        return previous.map((line) =>
          line.id === product.id && line.size === size ? { ...line, qty: line.qty + qty } : line,
        );
      }
      return [...previous, { id: product.id, slug: product.slug, size, qty }];
    });
    setCartOpen(true);
  }, []);

  const remove = useCallback((id: string, size: string) => {
    setLines((previous) => previous.filter((line) => !(line.id === id && line.size === size)));
  }, []);

  const setQty = useCallback((id: string, size: string, qty: number) => {
    setLines((previous) =>
      qty <= 0
        ? previous.filter((line) => !(line.id === id && line.size === size))
        : previous.map((line) => (line.id === id && line.size === size ? { ...line, qty } : line)),
    );
  }, []);

  const toggleWishlist = useCallback((id: string) => {
    setWishlist((previous) =>
      previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id],
    );
  }, []);

  const { count, subtotal } = useMemo(() => {
    return lines.reduce(
      (totals, line) => {
        const product = catalog.find((item) => item.id === line.id);
        return {
          count: totals.count + line.qty,
          subtotal: totals.subtotal + (product ? product.price * line.qty : 0),
        };
      },
      { count: 0, subtotal: 0 },
    );
  }, [lines, catalog]);

  const value: StoreValue = {
    lines,
    catalog,
    cartOpen,
    setCartOpen,
    add,
    remove,
    setQty,
    count,
    subtotal,
    wishlist,
    toggleWishlist,
    refreshCatalog,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used inside StoreProvider");
  return context;
}

