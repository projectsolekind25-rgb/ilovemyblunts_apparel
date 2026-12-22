import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/site/ProductCard";
import { Reveal } from "@/components/site/Reveal";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ILoveMyBlunts — Durban Streetwear" },
      {
        name: "description",
        content:
          "Streetwear crafted with purpose in Durban. Heavyweight tracksuits, boxy tees, clean polos and headwear.",
      },
      { property: "og:title", content: "ILoveMyBlunts — Durban Streetwear" },
      {
        property: "og:description",
        content: "Streetwear crafted with purpose in Durban.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { catalog } = useStore();
  const heroVideo = `${import.meta.env.BASE_URL}ILMB2.mp4`;
  const campaignImage = `${import.meta.env.BASE_URL}ilmb-campaign-hero.jpg`;

  // Items with "New" badge or recent creations
  const newArrivals = catalog.filter((p) => p.badge === "New" || p.createdAt >= 4);

  // Items with "Best Seller" badge or high sales
  const bestSellers = catalog.filter(
    (p) => p.badge === "Best Seller" || p.sold >= 150,
  );

  return (
    <div className="space-y-16 pb-24 sm:space-y-24 sm:pb-32">
      {/* Full-screen top hero video */}
      <section className="relative flex h-[100svh] min-h-[100svh] flex-col justify-end overflow-hidden bg-hero text-white">
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={`${import.meta.env.BASE_URL}hero.webp`}
          className="absolute inset-0 h-full w-full object-cover object-center"
        >
          <source src={heroVideo} type="video/mp4" />
        </video>
        <div className="absolute inset-0 hero-shade" />

        <div className="relative mx-auto w-full max-w-7xl px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8 lg:pb-20">
          <div className="max-w-2xl">
            <p className="eyebrow text-white/70">
              Durban, South Africa · Autumn/Winter Drop
            </p>
            <p className="mt-3 text-sm text-white/90 sm:text-base">
              Heavyweight cotton, architectural silhouettes, zero compromise.
              Built for those who live with intention.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="gap-2">
                <Link to="/shop">
                  Shop Drop <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-white/20 bg-white/10 text-white backdrop-blur hover:bg-white/20"
              >
                <Link to="/collections">View Collections</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Moving Marquee Ticker */}
      <div className="overflow-hidden border-y border-border/60 bg-surface/40 py-3 backdrop-blur">
        <div className="marquee-track flex w-max select-none gap-8 whitespace-nowrap text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">
          {/* First loop track */}
          <span>Nationwide Courier · R95 Flat Rate</span>
          <span>·</span>
          <span>Free delivery over R1,500</span>
          <span>·</span>
          <span>Durban Atelier Design</span>
          <span>·</span>
          <span>Limited numbered runs</span>
          <span>·</span>
          <span>Nationwide Courier · R95 Flat Rate</span>
          <span>·</span>
          <span>Free delivery over R1,500</span>
          <span>·</span>
          <span>Durban Atelier Design</span>
          <span>·</span>
          <span>Limited numbered runs</span>
          <span>·</span>

          {/* Duplicate track for seamless infinite scroll */}
          <span>Nationwide Courier · R95 Flat Rate</span>
          <span>·</span>
          <span>Free delivery over R1,500</span>
          <span>·</span>
          <span>Durban Atelier Design</span>
          <span>·</span>
          <span>Limited numbered runs</span>
          <span>·</span>
          <span>Nationwide Courier · R95 Flat Rate</span>
          <span>·</span>
          <span>Free delivery over R1,500</span>
          <span>·</span>
          <span>Durban Atelier Design</span>
          <span>·</span>
          <span>Limited numbered runs</span>
          <span>·</span>
        </div>
      </div>

      {/* New Arrivals — Sideways Sliding Carousel */}
      <Section
        eyebrow="Just landed"
        title="New arrivals"
        href="/shop"
        linkLabel="View all drops"
      >
        <Carousel opts={{ align: "start", dragFree: true }} className="w-full">
          <div className="relative">
            <CarouselContent className="-ml-3 md:-ml-4">
              {newArrivals.map((product) => (
                <CarouselItem
                  key={product.id}
                  className="basis-[70%] pl-3 sm:basis-[42%] md:basis-1/3 md:pl-4 lg:basis-1/4"
                >
                  <ProductCard product={product} />
                </CarouselItem>
              ))}
            </CarouselContent>
            <div className="hidden items-center justify-end gap-2 pt-4 md:flex">
              <CarouselPrevious className="static h-9 w-9 translate-y-0 border-border bg-surface/80 backdrop-blur" />
              <CarouselNext className="static h-9 w-9 translate-y-0 border-border bg-surface/80 backdrop-blur" />
            </div>
          </div>
        </Carousel>
      </Section>

      {/* Portrait-friendly campaign image banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-3xl border border-border bg-black shadow-2xl md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="relative aspect-[4/5] overflow-hidden bg-surface md:aspect-auto md:min-h-[620px]">
            <img
              src={campaignImage}
              alt="ILoveMyBlunts streetwear campaign"
              loading="lazy"
              width={1280}
              height={1600}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          </div>

          <div className="relative flex min-h-[360px] flex-col justify-center overflow-hidden bg-gradient-to-br from-[#3a0608] via-[#19090a] to-black p-6 sm:min-h-[420px] sm:p-10 lg:p-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-primary/10 blur-3xl"
            />
            <div className="relative z-10 max-w-xl">
              <p className="eyebrow text-primary">Motion · Vision</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-4xl">
                ILoveMyBlunts
              </h2>
              <p className="mt-3 text-sm text-neutral-300 sm:text-base">
                Crafted for those who move with intention. Designed in Durban,
                worn everywhere.
              </p>
              <div className="mt-6 flex items-center gap-3">
                <Button asChild size="lg" className="gap-2">
                  <Link to="/collections">
                    Explore collections <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Best Sellers — Sideways Sliding Carousel */}
      <Section
        eyebrow="Loved most"
        title="Best sellers"
        href="/shop"
        linkLabel="Shop all"
      >
        <Carousel opts={{ align: "start", dragFree: true }} className="w-full">
          <div className="relative">
            <CarouselContent className="-ml-3 md:-ml-4">
              {bestSellers.map((product) => (
                <CarouselItem
                  key={product.id}
                  className="basis-[70%] pl-3 sm:basis-[42%] md:basis-1/3 md:pl-4 lg:basis-1/4"
                >
                  <ProductCard product={product} />
                </CarouselItem>
              ))}
            </CarouselContent>
            <div className="hidden items-center justify-end gap-2 pt-4 md:flex">
              <CarouselPrevious className="static h-9 w-9 translate-y-0 border-border bg-surface/80 backdrop-blur" />
              <CarouselNext className="static h-9 w-9 translate-y-0 border-border bg-surface/80 backdrop-blur" />
            </div>
          </div>
        </Carousel>
      </Section>

      {/* Studio callout */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-surface via-surface/80 to-surface/40 p-8 sm:p-14">
          <div className="relative z-10 max-w-2xl">
            <span className="eyebrow text-primary">The Atelier</span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-4xl">
              Made in small batches. Never mass-produced.
            </h2>
            <p className="mt-4 text-sm text-muted-foreground sm:text-base">
              Every drop is developed from custom patterns cut in Durban. When
              a run sells out, it’s archived.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button asChild>
                <Link to="/about">Our Story</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/contact">Get in Touch</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Section({
  eyebrow,
  title,
  href,
  linkLabel,
  children,
}: {
  eyebrow: string;
  title: string;
  href: string;
  linkLabel: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <Reveal>
        <div className="mb-6 flex flex-col gap-2 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-muted-foreground">{eyebrow}</p>
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
              {title}
            </h2>
          </div>
          <Link
            to={href}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground"
          >
            {linkLabel} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </Reveal>
      {children}
    </section>
  );
}





