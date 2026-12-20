import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/site/Reveal";

export const Route = createFileRoute("/collections")({
  head: () => ({
    meta: [
      { title: "Collections — ILoveMyBlunts" },
      {
        name: "description",
        content: "Explore ILoveMyBlunts limited-run streetwear collections, designed in Durban.",
      },
      { property: "og:title", content: "Collections — ILoveMyBlunts" },
      {
        property: "og:description",
        content: "Limited-run South African streetwear from ILoveMyBlunts.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Collections,
});

const collections = [
  {
    name: "Monochrome Essentials",
    category: "Tracksuits",
    count: "Tracksuits & Outerwear",
    copy: "Quiet colour, strong construction. The foundation layer of the ILoveMyBlunts wardrobe.",
  },
  {
    name: "Main Street Utility",
    category: "Tees",
    count: "Tees & Tops",
    copy: "Street silhouettes made for the pace of Durban and beyond.",
  },
  {
    name: "Atelier Line",
    category: "Polos",
    count: "Polos & Knits",
    copy: "Small-run layers, made with movement and longevity in mind.",
  },
];

function Collections() {
  return (
    <div className="mx-auto max-w-[1600px] px-5 pb-24 pt-28 sm:px-8 sm:pt-36 lg:px-10">
      <header className="border-b border-border pb-8">
        <p className="eyebrow">Curated</p>
        <h1 className="display-xl mt-3 text-4xl sm:text-6xl">Collections</h1>
      </header>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {collections.map((collection, index) => (
          <Reveal key={collection.name} delay={index * 70}>
            <Link
              to="/shop"
              search={{ category: collection.category }}
              className="group flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-7 sm:p-10 transition-colors hover:border-foreground/30"
            >
              <div className="space-y-4">
                <p className="eyebrow">{collection.count}</p>
                <h2 className="display-xl text-2xl sm:text-3xl">{collection.name}</h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {collection.copy}
                </p>
              </div>

              <div className="mt-8 pt-4">
                <Button
                  variant="link"
                  className="h-auto p-0 font-medium text-foreground group-hover:text-primary"
                >
                  Shop collection <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

