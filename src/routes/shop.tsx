import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/site/ProductCard";
import { categories as defaultCategories } from "@/data/products";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

type Search = {
  category?: string | undefined;
  size?: string | undefined;
  sort?: "featured" | "newest" | "best" | "price-asc" | "price-desc" | undefined;
  inStock?: boolean | undefined;
  max?: number | undefined;
};

export const Route = createFileRoute("/shop")({
  validateSearch: (search: Record<string, unknown>): Search => ({
    category: typeof search["category"] === "string" ? search["category"] : undefined,
    size: typeof search["size"] === "string" ? search["size"] : undefined,
    sort: (["featured", "newest", "best", "price-asc", "price-desc"] as const).includes(
      search["sort"] as never,
    )
      ? (search["sort"] as Search["sort"])
      : "featured",
    inStock: search["inStock"] === true || search["inStock"] === "true",
    max: search["max"] ? Number(search["max"]) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Shop Streetwear — ILoveMyBlunts" },
      {
        name: "description",
        content:
          "Browse ILoveMyBlunts streetwear, including tracksuits, tees, polos and headwear. Filter by size, price and availability.",
      },
      { property: "og:title", content: "Shop Streetwear — ILoveMyBlunts" },
      {
        property: "og:description",
        content: "Durban streetwear, delivered nationwide across South Africa.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Shop,
});

const allSizes = ["S", "M", "L", "XL", "2XL", "One Size"];

function Shop() {
  const { catalog } = useStore();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/shop" });
  const [visible, setVisible] = useState(8);
  const sentinel = useRef<HTMLDivElement>(null);

  const updateSearch = (patch: Partial<Search>) => {
    navigate({ search: (previous) => ({ ...previous, ...patch }) });
  };

  // Dynamically compute all categories from catalog so custom categories appear
  const availableCategories = useMemo(() => {
    const set = new Set<string>(defaultCategories);
    catalog.forEach((product) => {
      if (product.category && product.category.trim()) {
        set.add(product.category.trim());
      }
    });
    return Array.from(set);
  }, [catalog]);

  const filtered = useMemo(() => {
    let list = catalog.filter((product) => {
      if (search.category && product.category !== search.category) return false;
      if (search.size && !product.sizes.includes(search.size)) return false;
      if (search.inStock && product.stock === 0) return false;
      if (search.max && product.price > search.max) return false;
      return true;
    });

    switch (search.sort) {
      case "newest":
        list = [...list].sort((a, b) => b.createdAt - a.createdAt);
        break;
      case "best":
        list = [...list].sort((a, b) => b.sold - a.sold);
        break;
      case "price-asc":
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      default:
        break;
    }
    return list;
  }, [search, catalog]);

  useEffect(() => setVisible(8), [search]);

  useEffect(() => {
    const element = sentinel.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) setVisible((current) => Math.min(current + 8, filtered.length));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [filtered.length]);

  return (
    <div className="mx-auto max-w-[1600px] px-5 pb-24 pt-28 sm:px-8 sm:pt-36 lg:px-10">
      <header className="grid gap-3 border-b border-border pb-8">
        <p className="eyebrow">{filtered.length} pieces</p>
        <h1 className="display-xl text-4xl sm:text-6xl lg:text-7xl">
          {search.category ?? "Shop all"}
        </h1>
      </header>

      <div className="sticky top-16 z-30 -mx-5 mt-4 flex items-center gap-2 overflow-x-auto bg-background/90 px-5 py-3 backdrop-blur sm:top-20 sm:mx-0 sm:px-0">
        <Chip active={!search.category} onClick={() => updateSearch({ category: undefined })}>
          All
        </Chip>
        {availableCategories.map((category) => (
          <Chip
            key={category}
            active={search.category === category}
            onClick={() => updateSearch({ category })}
          >
            {category}
          </Chip>
        ))}
        <span className="mx-1 h-6 w-px shrink-0 bg-border" />
        {allSizes.map((size) => (
          <Chip
            key={size}
            active={search.size === size}
            onClick={() => updateSearch({ size: search.size === size ? undefined : size })}
          >
            {size}
          </Chip>
        ))}
        <Chip
          active={Boolean(search.inStock)}
          onClick={() => updateSearch({ inStock: !search.inStock })}
        >
          In stock
        </Chip>
        <Chip
          active={search.max === 600}
          onClick={() => updateSearch({ max: search.max === 600 ? undefined : 600 })}
        >
          Under R600
        </Chip>
        <select
          aria-label="Sort products"
          value={search.sort ?? "featured"}
          onChange={(event) => updateSearch({ sort: event.target.value as Search["sort"] })}
          className="ml-auto h-10 shrink-0 rounded-full border border-border bg-background px-4 text-[10px] uppercase tracking-[0.1em] outline-none"
        >
          <option value="featured">Featured</option>
          <option value="newest">Newest</option>
          <option value="best">Best selling</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-3 lg:gap-x-7 xl:grid-cols-4">
        {filtered.slice(0, visible).map((product, index) => (
          <ProductCard key={product.id} product={product} priority={index < 4} />
        ))}
      </div>
      {filtered.length === 0 && (
        <p className="py-24 text-center text-sm text-muted-foreground">
          Nothing matches those filters yet.
        </p>
      )}
      <div ref={sentinel} className="h-8" aria-hidden="true" />
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button
      type="button"
      size="sm"
      variant={active ? "default" : "outline"}
      onClick={onClick}
      className={cn("h-9 shrink-0 px-4 text-[10px]", active && "border-primary")}
    >
      {children}
    </Button>
  );
}

