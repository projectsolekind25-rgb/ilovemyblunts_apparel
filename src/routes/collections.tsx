import { createFileRoute, Link } from "@tanstack/react-router";
import hero from "@/assets/anadaone-hero.jpg";
import tracksuit from "@/assets/anadaone-tracksuit.jpg";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/site/Reveal";

export const Route = createFileRoute("/collections")({
  head: () => ({
    meta: [
      { title: "Collections — AnadaOne Clothing" },
      { name: "description", content: "Explore AnadaOne Clothing’s limited-run streetwear collections, designed in Durban." },
      { property: "og:title", content: "Collections — AnadaOne Clothing" },
      { property: "og:description", content: "Limited-run South African streetwear from AnadaOne." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Collections,
});

const collections = [
  { name: "Monochrome Essentials", count: "9 pieces", image: tracksuit, copy: "Quiet colour, strong construction. The foundation layer of the AnadaOne wardrobe." },
  { name: "Main Street Utility", count: "6 pieces", image: hero, copy: "Street silhouettes made for the pace of Durban and beyond." },
  { name: "Atelier Line", count: "5 pieces", image: tracksuit, copy: "Small-run layers, made with movement and longevity in mind." },
];

function Collections() {
  return (
    <div className="mx-auto max-w-[1600px] px-5 pb-24 pt-28 sm:px-8 sm:pt-36 lg:px-10">
      <header className="border-b border-border pb-8">
        <p className="eyebrow">Curated</p>
        <h1 className="display-xl mt-3 text-4xl sm:text-6xl">Collections</h1>
      </header>
      <div className="mt-10 grid gap-5">
        {collections.map((collection, index) => (
          <Reveal key={collection.name} delay={index * 70}>
            <Link to="/shop" className="group grid overflow-hidden rounded-2xl bg-surface md:grid-cols-2">
              <div className="overflow-hidden"><img src={collection.image} alt={collection.name} width={1024} height={1536} loading="lazy" className="h-full min-h-[320px] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" /></div>
              <div className="flex flex-col items-start justify-center gap-4 p-6 sm:p-10 lg:p-14">
                <p className="eyebrow">{collection.count}</p>
                <h2 className="display-xl text-3xl sm:text-4xl">{collection.name}</h2>
                <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{collection.copy}</p>
                <Button variant="link" className="h-auto px-0">Shop collection</Button>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  );
}