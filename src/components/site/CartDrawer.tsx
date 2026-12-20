import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Minus, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/data/products";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function CartDrawer() {
  const { cartOpen, setCartOpen, lines, setQty, remove, subtotal, catalog } = useStore();
  const [promo, setPromo] = useState("");
  const [applied, setApplied] = useState(0);
  const shipping = subtotal > 1500 || subtotal === 0 ? 0 : 95;
  const total = Math.max(0, subtotal - applied) + shipping;

  return (
    <>
      <div
        onClick={() => setCartOpen(false)}
        aria-hidden="true"
        className={cn(
          "fixed inset-0 z-[60] bg-foreground/40 backdrop-blur-[2px] transition-opacity duration-300",
          cartOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />
      <aside
        aria-label="Shopping cart"
        className={cn(
          "fixed right-0 top-0 z-[61] flex h-dvh w-full max-w-[460px] flex-col border-l border-border bg-background transition-transform duration-500 [transition-timing-function:var(--ease-lux)]",
          cartOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.16em]">Your bag</h2>
          <Button type="button" variant="ghost" size="icon" aria-label="Close cart" onClick={() => setCartOpen(false)}>
            <X className="h-5 w-5" strokeWidth={1.5} />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto px-6">
          {lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <p className="eyebrow">Your bag is empty</p>
              <Button asChild>
                <Link to="/shop" onClick={() => setCartOpen(false)}>Start shopping</Link>
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {lines.map((line) => {
                const product = catalog.find((item) => item.id === line.id);
                if (!product) return null;
                return (
                  <li key={`${line.id}-${line.size}`} className="flex gap-4 py-6">
                    <Link to="/product/$slug" params={{ slug: product.slug }} onClick={() => setCartOpen(false)}>
                      <img
                        src={product.images[0] || ""}
                        alt={product.name}
                        loading="lazy"
                        className="h-28 w-20 rounded-md bg-surface object-cover"
                      />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{product.name}</p>
                      <p className="mt-1 text-xs text-muted-foreground">Size {line.size}</p>
                      <div className="mt-4 flex items-center gap-3">
                        <div className="flex items-center rounded-full border border-border">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Decrease quantity"
                            className="h-9 w-9"
                            onClick={() => setQty(line.id, line.size, line.qty - 1)}
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </Button>
                          <span className="w-6 text-center text-sm">{line.qty}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Increase quantity"
                            className="h-9 w-9"
                            onClick={() => setQty(line.id, line.size, line.qty + 1)}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                        <Button
                          type="button"
                          variant="link"
                          size="sm"
                          onClick={() => remove(line.id, line.size)}
                          className="h-auto px-0 text-muted-foreground"
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm font-semibold">{formatPrice(product.price * line.qty)}</p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {lines.length > 0 && (
          <div className="border-t border-border px-6 py-5">
            <div className="flex gap-2">
              <input
                value={promo}
                onChange={(event) => setPromo(event.target.value)}
                placeholder="Promo code"
                aria-label="Promo code"
                className="h-11 min-w-0 flex-1 rounded-full border border-border bg-transparent px-4 text-sm outline-none focus:border-ring"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setApplied(promo.trim().toUpperCase() === "SAVE10" ? subtotal * 0.1 : 0)}
              >
                Apply
              </Button>
            </div>
            <dl className="mt-5 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
              {applied > 0 && <div className="flex justify-between"><dt className="text-muted-foreground">Discount</dt><dd>−{formatPrice(applied)}</dd></div>}
              <div className="flex justify-between"><dt className="text-muted-foreground">Delivery (nationwide)</dt><dd>{shipping === 0 ? "Free" : formatPrice(shipping)}</dd></div>
              <div className="flex justify-between border-t border-border pt-3 font-display text-base font-bold uppercase"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
            </dl>
            <Button asChild className="mt-5 w-full">
              <Link to="/checkout" onClick={() => setCartOpen(false)}>Continue to checkout</Link>
            </Button>
          </div>
        )}
      </aside>
    </>
  );
}
