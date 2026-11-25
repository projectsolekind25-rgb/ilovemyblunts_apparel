import { Link, useRouterState } from "@tanstack/react-router";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { products } from "@/data/products";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Wordmark } from "./Logo";

const links = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop" },
  { to: "/collections", label: "Collections" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { count, setCartOpen, wishlist } = useStore();
  const path = useRouterState({ select: (state) => state.location.pathname });
  const isHome = path === "/";
  const transparent = isHome && !scrolled && !searchOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [path]);

  const results = query.trim()
    ? products
        .filter((product) => `${product.name} ${product.category}`.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 5)
    : [];

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,opacity] duration-300",
        transparent
          ? "border-transparent bg-transparent text-hero-foreground"
          : "glass-panel border-border text-foreground",
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-3 px-4 sm:h-20 sm:px-6 lg:px-10">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Open menu"
          onClick={() => setMenuOpen(true)}
          className="-ml-1 lg:hidden"
        >
          <Menu className="h-5 w-5" strokeWidth={1.5} />
        </Button>

        <Link to="/" className="shrink-0" aria-label="AnadaOne Clothing home">
          <Wordmark />
        </Link>

        <nav aria-label="Main navigation" className="ml-8 hidden items-center gap-7 lg:flex">
          {links.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className="link-underline text-[10px] font-medium uppercase tracking-[0.14em] opacity-80 transition-opacity hover:opacity-100"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-0.5">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={searchOpen ? "Close search" : "Search products"}
            onClick={() => setSearchOpen((open) => !open)}
          >
            {searchOpen ? <X className="h-[18px] w-[18px]" /> : <Search className="h-[18px] w-[18px]" />}
          </Button>
          <Link
            to="/wishlist"
            aria-label={`Wishlist, ${wishlist.length} items`}
            className="relative hidden h-11 w-11 place-items-center sm:grid"
          >
            <Heart className="h-[18px] w-[18px]" strokeWidth={1.5} />
            {wishlist.length > 0 && <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary" />}
          </Link>
          <Link
            to="/account"
            aria-label="Account"
            className="hidden h-11 w-11 place-items-center sm:grid"
          >
            <User className="h-[18px] w-[18px]" strokeWidth={1.5} />
          </Link>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Open cart, ${count} items`}
            onClick={() => setCartOpen(true)}
            className="relative"
          >
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />
            {count > 0 && (
              <span className="absolute right-0.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground">
                {count}
              </span>
            )}
          </Button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-border bg-background text-foreground">
          <div className="mx-auto max-w-[1600px] px-5 py-6 md:px-10">
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search the collection"
              aria-label="Search products"
              className="w-full border-b border-border bg-transparent pb-4 font-display text-2xl uppercase outline-none placeholder:text-muted-foreground sm:text-4xl"
            />
            <div className="mt-4 grid gap-1">
              {results.map((product) => (
                <Link
                  key={product.id}
                  to="/product/$slug"
                  params={{ slug: product.slug }}
                  className="flex items-center gap-4 rounded-lg px-3 py-3 hover:bg-surface"
                >
                  <img src={product.images[0] ?? ""} alt="" className="h-14 w-11 rounded-md object-cover" />
                  <span className="text-sm">{product.name}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{product.category}</span>
                </Link>
              ))}
              {query && results.length === 0 && (
                <p className="px-3 py-4 text-sm text-muted-foreground">No matches found.</p>
              )}
            </div>
          </div>
        </div>
      )}

      <div
        className={cn(
          "fixed inset-0 z-[70] bg-background text-foreground transition-opacity duration-300 lg:hidden",
          menuOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
        aria-hidden={!menuOpen}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <Wordmark />
          <Button type="button" variant="ghost" size="icon" aria-label="Close menu" onClick={() => setMenuOpen(false)}>
            <X className="h-5 w-5" strokeWidth={1.5} />
          </Button>
        </div>
        <nav aria-label="Mobile navigation" className="mt-6 flex flex-col px-5">
          {links.map((link, index) => (
            <Link
              key={link.label}
              to={link.to}
              className="border-b border-border py-5 font-display text-3xl font-bold uppercase"
              style={{ animation: menuOpen ? `reveal-up 500ms var(--ease-lux) ${index * 45}ms both` : undefined }}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="mt-8 flex gap-7 px-5 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          <Link to="/wishlist">Wishlist</Link>
          <Link to="/account">Account</Link>
        </div>
      </div>
    </header>
  );
}