import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Heart, Minus, Plus, Star, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/site/ProductCard";
import { Reveal } from "@/components/site/Reveal";
import { findProduct, formatPrice, type Product } from "@/data/products";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/product/$slug")({
  loader: ({ params }) => {
    const product = findProduct(params.slug);
    if (!product) throw notFound();
    return product;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.name ?? "Product"} — ILoveMyBlunts` },
      {
        name: "description",
        content: loaderData?.description ?? "Shop ILoveMyBlunts, crafted in Durban.",
      },
      { property: "og:title", content: `${loaderData?.name ?? "Product"} — ILoveMyBlunts` },
      {
        property: "og:description",
        content: loaderData?.description ?? "Durban streetwear, delivered nationwide.",
      },
      { property: "og:type", content: "product" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProductPage,
  errorComponent: () => <p className="px-5 py-40 text-center">Product unavailable.</p>,
  notFoundComponent: () => <p className="px-5 py-40 text-center">Product not found.</p>,
});

function ProductPage() {
  const product = Route.useLoaderData();
  const { catalog, add, setCartOpen, wishlist, toggleWishlist } = useStore();
  const navigate = useNavigate();
  const [size, setSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    setSize(null);
    setQuantity(1);
    setActiveImage(0);
    try {
      const raw = window.localStorage.getItem("ao_recent");
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      const list = Array.isArray(parsed)
        ? parsed.filter((value): value is string => typeof value === "string")
        : [];
      setRecent(list.filter((slug) => slug !== product.slug));
      const next = [product.slug, ...list.filter((slug) => slug !== product.slug)].slice(0, 6);
      window.localStorage.setItem("ao_recent", JSON.stringify(next));
    } catch {
      setRecent([]);
    }
  }, [product.slug]);

  const liked = wishlist.includes(product.id);
  const soldOut = product.stock === 0;
  const related = catalog
    .filter((item) => item.id !== product.id && item.category === product.category)
    .slice(0, 4);
  const recentProducts = recent
    .map((slug) => findProduct(slug))
    .filter((item): item is Product => Boolean(item))
    .slice(0, 4);
  const currentImage = product.images[activeImage] ?? product.images[0] ?? "";

  const buyNow = () => {
    if (!size) {
      toast.error("Select a size first.");
      return;
    }
    add(product, size, quantity);
    setCartOpen(false);
    void navigate({ to: "/checkout" });
  };

  return (
    <div className="mx-auto max-w-[1600px] px-5 pb-24 pt-24 sm:px-8 sm:pt-32 lg:px-10">
      <nav
        aria-label="Breadcrumb"
        className="mb-7 text-[10px] uppercase tracking-[0.14em] text-muted-foreground"
      >
        <Link to="/shop" className="link-underline">
          Shop
        </Link>
        <span className="px-2">/</span>
        <span>{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div className="grid gap-3">
          <div
            className="relative overflow-hidden rounded-xl bg-surface"
            onMouseMove={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              setZoom({
                x: ((event.clientX - rect.left) / rect.width) * 100,
                y: ((event.clientY - rect.top) / rect.height) * 100,
              });
            }}
            onMouseLeave={() => setZoom(null)}
          >
            {currentImage ? (
              <img
                src={currentImage}
                alt={product.name}
                width={1024}
                height={1536}
                className="aspect-[4/5] w-full object-cover transition-transform duration-300"
                style={
                  zoom
                    ? { transform: "scale(1.6)", transformOrigin: `${zoom.x}% ${zoom.y}%` }
                    : undefined
                }
              />
            ) : (
              <div className="flex aspect-[4/5] w-full items-center justify-center text-xs text-muted-foreground/60">
                No image preview available
              </div>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-3 gap-3">
              {product.images.map((image, index) => (
                <Button
                  key={`${image}-${index}`}
                  type="button"
                  variant="ghost"
                  aria-label={`View image ${index + 1}`}
                  onClick={() => setActiveImage(index)}
                  className={cn(
                    "h-auto overflow-hidden rounded-lg border-2 bg-surface p-0",
                    activeImage === index ? "border-foreground" : "border-transparent",
                  )}
                >
                  <img
                    src={image}
                    alt=""
                    loading="lazy"
                    width={1024}
                    height={1536}
                    className="aspect-square w-full object-cover"
                  />
                </Button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-28 lg:self-start">
          {product.badge && !soldOut && <p className="eyebrow">{product.badge}</p>}
          <h1 className="display-xl mt-3 text-4xl sm:text-5xl">{product.name}</h1>
          <p className="mt-4 text-xl font-semibold">{formatPrice(product.price)}</p>
          <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
            <span className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star key={index} className="h-3 w-3 fill-current" />
              ))}
            </span>
            <span>{product.sold} sold</span>
          </div>
          <p className="mt-7 max-w-prose text-sm leading-relaxed text-muted-foreground">
            {product.description}
          </p>

          <div className="mt-8">
            <p className="eyebrow">Size</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.sizes.map((itemSize) => (
                <Button
                  key={itemSize}
                  type="button"
                  variant={size === itemSize ? "default" : "outline"}
                  onClick={() => setSize(itemSize)}
                  className="h-12 min-w-14 px-5"
                >
                  {itemSize}
                </Button>
              ))}
            </div>
          </div>

          <div className="mt-7 flex items-center gap-4">
            <div className="flex items-center rounded-full border border-border">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-8 text-center text-sm">{quantity}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Increase quantity"
                onClick={() => setQuantity((value) => value + 1)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <p
              className={cn(
                "text-[10px] uppercase tracking-[0.14em]",
                soldOut ? "text-destructive" : "text-muted-foreground",
              )}
            >
              {soldOut
                ? "Sold out"
                : product.stock <= 6
                ? `Only ${product.stock} left`
                : "In stock"}
            </p>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Button
              type="button"
              size="lg"
              disabled={soldOut || !size}
              onClick={() => size && add(product, size, quantity)}
              className="sm:flex-1"
            >
              {soldOut ? "Sold out" : size ? "Add to bag" : "Select a size"}
            </Button>
            <Button
              type="button"
              size="lg"
              variant="outline"
              disabled={soldOut}
              onClick={buyNow}
              className="sm:flex-1"
            >
              Preview checkout
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Save to wishlist"
              onClick={() => toggleWishlist(product.id)}
            >
              <Heart className={cn("h-5 w-5", liked && "fill-current")} strokeWidth={1.5} />
            </Button>
          </div>

          <p className="mt-7 flex items-center gap-3 rounded-xl bg-surface p-4 text-xs text-muted-foreground">
            <Truck className="h-4 w-4 shrink-0" strokeWidth={1.5} />
            Nationwide courier · 2–4 working days · free over R1500
          </p>
          <p className="mt-3 text-[10px] text-muted-foreground">
            Checkout is a preview only. No order or payment will be made.
          </p>

          <div className="mt-9 border-t border-border pt-7">
            <p className="eyebrow">Reviews</p>
            <ul className="mt-4 space-y-4">
              {[
                { name: "Lwazi", text: "True to size and the fabric is heavy in the best way." },
                { name: "Nadia", text: "Packaging alone felt premium. Will order again." },
              ].map((review) => (
                <li key={review.name} className="text-sm">
                  <p className="leading-relaxed">“{review.text}”</p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                    {review.name}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="display-xl mb-8 text-3xl sm:text-4xl">You may also like</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-7">
            {related.map((item) => (
              <Reveal key={item.id}>
                <ProductCard product={item} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {recentProducts.length > 0 && (
        <section className="mt-16">
          <h2 className="eyebrow">Recently viewed</h2>
          <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-7">
            {recentProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
