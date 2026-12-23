import { Link } from "@tanstack/react-router";
import { Heart, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice, type Product } from "@/data/products";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  const { add, wishlist, toggleWishlist } = useStore();
  const liked = wishlist.includes(product.id);
  const soldOut = product.stock === 0;
  const firstImage = product.images?.[0] || "";
  const secondImage = product.images?.[1] || firstImage;
  const quickSize = product.sizes[1] ?? product.sizes[0];

  return (
    <article className="group relative">
      <Link
        to="/product/$slug"
        params={{ slug: product.slug }}
        className="block overflow-hidden rounded-xl bg-surface"
      >
        <div className="relative aspect-[4/5] bg-muted/20">
          {firstImage ? (
            <>
              <img
                src={firstImage}
                alt={product.name}
                width={1024}
                height={1536}
                loading={priority ? "eager" : "lazy"}
                className="absolute inset-0 h-full w-full object-cover transition-[transform,opacity] duration-700 [transition-timing-function:var(--ease-lux)] group-hover:scale-[1.04] group-hover:opacity-0"
              />
              {secondImage && secondImage !== firstImage && (
                <img
                  src={secondImage}
                  alt=""
                  aria-hidden="true"
                  width={1024}
                  height={1536}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full scale-[1.02] object-cover opacity-0 transition-[transform,opacity] duration-700 [transition-timing-function:var(--ease-lux)] group-hover:scale-100 group-hover:opacity-100"
                />
              )}
            </>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-muted-foreground/50">
              <ImageIcon className="h-8 w-8 stroke-[1.25]" />
              <span className="text-[10px] font-medium uppercase tracking-wider">
                Photo coming soon
              </span>
            </div>
          )}

          {(product.badge || soldOut) && (
            <span className="absolute left-3 top-3 rounded-full bg-background/90 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] backdrop-blur">
              {soldOut ? "Sold out" : product.badge}
            </span>
          )}
        </div>
      </Link>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-pressed={liked}
        aria-label={
          liked
            ? `Remove ${product.name} from wishlist`
            : `Save ${product.name} to wishlist`
        }
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleWishlist(product.id);
        }}
        className="absolute right-3 top-3 z-10 h-9 w-9 rounded-full border border-border/60 bg-background/90 text-foreground backdrop-blur transition-[transform,background-color,color] hover:bg-background active:scale-95"
      >
        <Heart
          className={cn(
            "h-4 w-4 transition-colors",
            liked ? "fill-primary text-primary" : "text-foreground",
          )}
          strokeWidth={1.75}
        />
      </Button>

      {!soldOut && quickSize && (
        <Button
          type="button"
          size="sm"
          onClick={() => add(product, quickSize, 1)}
          className="absolute bottom-[88px] left-1/2 hidden -translate-x-1/2 translate-y-2 opacity-0 transition-[transform,opacity] group-hover:translate-y-0 group-hover:opacity-100 sm:inline-flex"
        >
          Quick add
        </Button>
      )}

      <div className="flex items-start justify-between gap-3 px-1 py-4">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold">
            <Link to="/product/$slug" params={{ slug: product.slug }}>
              {product.name}
            </Link>
          </h3>
          <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            {product.category}
          </p>
        </div>
        <p className="shrink-0 text-sm font-semibold">{formatPrice(product.price)}</p>
      </div>
    </article>
  );
}

