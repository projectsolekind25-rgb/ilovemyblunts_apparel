import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/site/ProductCard";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/wishlist")({
  head: () => ({
    meta: [
      { title: "Wishlist — ILoveMyBlunts" },
      { name: "description", content: "Your saved ILoveMyBlunts pieces." },
      { property: "og:title", content: "Wishlist — ILoveMyBlunts" },
      { property: "og:description", content: "The pieces you’ve saved for later." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Wishlist,
});

function Wishlist() {
  const { wishlist, catalog } = useStore();
  const saved = catalog.filter((product) => wishlist.includes(product.id));

  return (
    <div className="mx-auto max-w-[1600px] px-5 pb-24 pt-28 sm:px-8 sm:pt-36 lg:px-10">
      <header className="border-b border-border pb-8">
        <p className="eyebrow">{saved.length} saved</p>
        <h1 className="display-xl mt-3 text-4xl sm:text-6xl">Wishlist</h1>
      </header>
      {saved.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-sm text-muted-foreground">Nothing saved yet.</p>
          <Button asChild className="mt-6">
            <Link to="/shop">Browse the collection</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-9 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-7">
          {saved.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
