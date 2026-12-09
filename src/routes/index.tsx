import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { ProductCard } from "@/components/site/ProductCard";
import { Reveal } from "@/components/site/Reveal";
import { categories } from "@/data/products";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ILoveMyBlunts — South African Streetwear" },
      {
        name: "description",
        content: "South African streetwear crafted with quality, confidence and individuality.",
      },
      { property: "og:title", content: "ILoveMyBlunts" },
      {
        property: "og:description",
        content: "South African streetwear crafted with quality, confidence and individuality.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { catalog } = useStore();
  const newArrivals = catalog.filter((p) => p.badge === "New" || p.createdAt >= 4);
  const bestSellers = catalog.filter((p) => p.sold >= 150);

  return (
    <div className="space-y-16 pb-24 sm:space-y-24 sm:pb-32">
      {/* Hero Section — Full Viewport Height */}
      <section className="relative h-[100svh] min-h-[100svh] w-full overflow-hidden bg-background">
        <img
          src={`${import.meta.env.BASE_URL}hero.webp`}
          alt="ILoveMyBlunts Streetwear"
          width={1920}
          height={1080}
          fetchPriority="high"
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="hero-shade absolute inset-0" />

        <div className="relative mx-auto flex h-full max-w-[1600px] flex-col justify-end px-5 pb-12 sm:px-8 sm:pb-16 lg:px-10 lg:pb-20">
          <Reveal>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-hero-foreground/80">
                  Durban · South Africa
                </p>
                <p className="mt-3 max-w-md text-base leading-relaxed text-hero-foreground/90 sm:text-lg">
                  Limited drops, considered fits, cut and finished for everyday movement.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button asChild size="lg" className="shadow-lg">
                  <Link to="/shop">Shop collection</Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-hero-foreground/40 bg-hero/20 text-hero-foreground backdrop-blur hover:bg-hero-foreground/10"
                >
                  <Link to="/collections">View drops</Link>
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Marquee ticker */}
      <div
        className="overflow-hidden border-y border-border py-4"
        role="region"
        aria-label="Brand announcements"
      >
        <div className="marquee-track flex whitespace-nowrap text-xs uppercase tracking-[0.2em] text-muted-foreground">
          {Array.from({ length: 4 }).map((_, loopIndex) => (
            <span key={loopIndex} className="flex items-center">
              <span className="mx-6">Nationwide delivery across South Africa</span>
              <span className="mx-2 text-primary font-bold">·</span>
              <span className="mx-6">Free courier over R1500</span>
              <span className="mx-2 text-primary font-bold">·</span>
              <span className="mx-6">Crafted in Durban</span>
              <span className="mx-2 text-primary font-bold">·</span>
              <span className="mx-6">Limited seasonal runs</span>
              <span className="mx-2 text-primary font-bold">·</span>
            </span>
          ))}
        </div>
      </div>

      {/* New Arrivals — Sideways Sliding Carousel */}
      <Section
        eyebrow="Fresh drop"
        title="New arrivals"
        href="/shop"
        linkLabel="View all"
      >
        <Carousel opts={{ align: "start", dragFree: true }} className="w-full">
          <div className="relative">
            <CarouselContent className="-ml-3 md:-ml-4">
              {newArrivals.map((product) => (
                <CarouselItem
                  key={product.id}
                  className="basis-[70%] pl-3 sm:basis-[42%] md:basis-1/3 md:pl-4 lg:basis-1/4"
                >
                  <ProductCard product={product} priority />
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="hidden md:inline-flex -left-4 bg-background/90 shadow-md backdrop-blur hover:bg-background" />
            <CarouselNext className="hidden md:inline-flex -right-4 bg-background/90 shadow-md backdrop-blur hover:bg-background" />
          </div>
        </Carousel>
      </Section>

      {/* Video Feature Section */}
      <section className="mx-auto max-w-[1600px] px-5 py-6 sm:px-8 lg:px-10">
        <Reveal>
          <div className="relative min-h-[480px] overflow-hidden rounded-2xl bg-surface sm:min-h-[620px]">
            <video
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 h-full w-full object-cover"
            >
              <source src={`${import.meta.env.BASE_URL}video.mp4`} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
            <div className="editorial-shade absolute inset-0" />
            <div className="relative flex min-h-[480px] flex-col justify-end gap-5 p-6 sm:min-h-[620px] sm:p-12 lg:p-16">
              <p className="text-[10px] uppercase tracking-[0.18em] text-hero-foreground/75">
                Motion · Vision
              </p>
              <h2 className="display-xl max-w-[14ch] text-4xl text-hero-foreground sm:text-6xl">
                ILoveMyBlunts
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-hero-foreground/80">
                Crafted for those who move with intention. Designed in Durban, worn everywhere.
              </p>
              <div>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-hero-foreground/50 bg-hero/20 text-hero-foreground hover:bg-hero-foreground/10"
                >
                  <Link to="/collections">Explore collections</Link>
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Browse by Category */}
      <Section eyebrow="Browse" title="Shop by category">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
          {categories.map((category, index) => (
            <Reveal key={category} delay={index * 60}>
              <Link
                to="/shop"
                search={{ category }}
                className="group relative block aspect-[3/4] overflow-hidden rounded-xl bg-surface p-5 transition-colors hover:border-foreground/20 border border-border"
              >
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-4 text-foreground">
                  <span className="rounded-full bg-background/90 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] backdrop-blur">
                    {category}
                  </span>
                  <ArrowRight className="h-5 w-5 -translate-x-2 opacity-0 transition-[transform,opacity] group-hover:translate-x-0 group-hover:opacity-100" />
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Best Sellers — Sideways Sliding Carousel */}
      <Section eyebrow="Loved most" title="Best sellers" href="/shop" linkLabel="Shop all">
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
            <CarouselPrevious className="hidden md:inline-flex -left-4 bg-background/90 shadow-md backdrop-blur hover:bg-background" />
            <CarouselNext className="hidden md:inline-flex -right-4 bg-background/90 shadow-md backdrop-blur hover:bg-background" />
          </div>
        </Carousel>
      </Section>

      {/* Studio Callout */}
      <section className="mx-auto max-w-[1600px] px-5 pb-20 sm:px-8 lg:px-10 lg:pb-28">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-8 rounded-2xl bg-surface p-8 sm:p-14 lg:flex-row lg:items-center lg:p-16">
            <div className="max-w-2xl space-y-4">
              <p className="eyebrow">The Durban Studio</p>
              <h2 className="display-xl text-3xl sm:text-5xl">
                Small runs. Made to last.
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                We produce in controlled volumes so every stitch, weight, and cut meets our
                standard. Available across South Africa via door-to-door courier.
              </p>
            </div>
            <Button asChild size="lg" className="shrink-0">
              <Link to="/about">
                Read our story <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </Reveal>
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
  href?: string;
  linkLabel?: string;
  children: ReactNode;
}) {
  return (
    <section className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-10">
      <Reveal>
        <div className="mb-6 flex items-end justify-between border-b border-border pb-4">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h2 className="display-xl mt-2 text-2xl sm:text-4xl">{title}</h2>
          </div>
          {href && linkLabel && (
            <Link
              to={href}
              className="link-underline shrink-0 pb-1 text-[10px] uppercase tracking-[0.14em]"
            >
              {linkLabel}
            </Link>
          )}
        </div>
      </Reveal>
      {children}
    </section>
  );
}


