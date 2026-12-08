import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import hero from "@/assets/anadaone-hero.jpg";
import tracksuit from "@/assets/anadaone-tracksuit.jpg";
import greenPolo from "@/assets/anadaone-green-polo.jpg";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/site/ProductCard";
import { Reveal } from "@/components/site/Reveal";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { categories, formatPrice, products } from "@/data/products";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AnadaOne Clothing — Premium South African Streetwear" },
      {
        name: "description",
        content:
          "Durban-made streetwear with quality, confidence and individuality. Browse limited-run essentials with nationwide delivery across South Africa.",
      },
      { property: "og:title", content: "AnadaOne Clothing — Premium South African Streetwear" },
      {
        property: "og:description",
        content: "Premium South African streetwear, made in Durban and delivered nationwide.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const newArrivals = [...products].sort((a, b) => b.createdAt - a.createdAt);
  const bestSellers = [...products].sort((a, b) => b.sold - a.sold);

  return (
    <>
      {/* Fullscreen Hero Section */}
      <section className="relative flex h-[100svh] min-h-[100svh] flex-col justify-end overflow-hidden bg-hero">
        <img
          src={hero}
          alt="AnadaOne streetwear styled on Durban’s waterfront"
          width={1024}
          height={1536}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-[center_38%]"
        />
        <div className="hero-shade absolute inset-0" />
        <div className="relative mx-auto flex w-full max-w-[1600px] flex-col justify-end px-5 pb-12 sm:px-8 sm:pb-16 lg:px-10 lg:pb-20">
          <p className="text-[10px] uppercase tracking-[0.18em] text-hero-foreground/75">
            Durban · South Africa
          </p>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-hero-foreground/85 sm:text-base">
            Premium South African streetwear built with quality, confidence and individuality.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/shop">
                Shop the collection <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-hero-foreground/50 bg-hero/20 text-hero-foreground hover:bg-hero-foreground/10"
            >
              <Link to="/shop" search={{ sort: "newest" }}>
                New arrivals
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Marquee ticker */}
      <div className="overflow-hidden border-y border-border py-4">
        <div className="marquee-track flex w-max gap-10 whitespace-nowrap">
          {Array.from({ length: 2 }).map((_, index) => (
            <span
              key={index}
              className="flex gap-10 text-[10px] uppercase tracking-[0.16em] text-muted-foreground"
            >
              <span>Nationwide delivery</span>
              <span>·</span>
              <span>Made in Durban</span>
              <span>·</span>
              <span>Limited runs</span>
              <span>·</span>
              <span>Free delivery over R1500</span>
              <span>·</span>
            </span>
          ))}
        </div>
      </div>

      {/* New Arrivals — Sideways Sliding Carousel */}
      <Section eyebrow="Just landed" title="New arrivals" href="/shop" linkLabel="View all">
        <Carousel opts={{ align: "start", dragFree: true }} className="w-full">
          <div className="relative">
            <CarouselContent className="-ml-3 md:-ml-4">
              {newArrivals.map((product, index) => (
                <CarouselItem
                  key={product.id}
                  className="basis-[70%] pl-3 sm:basis-[42%] md:basis-1/3 md:pl-4 lg:basis-1/4"
                >
                  <ProductCard product={product} priority={index < 2} />
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="hidden md:inline-flex -left-4 bg-background/90 shadow-md backdrop-blur hover:bg-background" />
            <CarouselNext className="hidden md:inline-flex -right-4 bg-background/90 shadow-md backdrop-blur hover:bg-background" />
          </div>
        </Carousel>
      </Section>

      {/* Editorial Banner */}
      <section className="mx-auto max-w-[1600px] px-5 py-6 sm:px-8 lg:px-10">
        <Reveal>
          <div className="relative min-h-[480px] overflow-hidden rounded-2xl sm:min-h-[620px]">
            <img
              src={tracksuit}
              alt="AnadaOne black tracksuit in a Durban streetwear editorial"
              width={1024}
              height={1536}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-[center_35%]"
            />
            <div className="editorial-shade absolute inset-0" />
            <div className="relative flex min-h-[480px] flex-col justify-center gap-5 p-6 sm:min-h-[620px] sm:p-12 lg:p-16">
              <p className="text-[10px] uppercase tracking-[0.18em] text-hero-foreground/75">
                Collection 01
              </p>
              <h2 className="display-xl max-w-[11ch] text-4xl text-hero-foreground sm:text-6xl">
                Monochrome essentials
              </h2>
              <p className="max-w-sm text-sm leading-relaxed text-hero-foreground/80">
                Clean foundations, cut with intention. The pieces that move with you.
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
          {categories.map((category, index) => {
            const image =
              products.find((product) => product.category === category)?.images[0] ?? hero;
            return (
              <Reveal key={category} delay={index * 60}>
                <Link
                  to="/shop"
                  search={{ category }}
                  className="group relative block overflow-hidden rounded-xl bg-surface"
                >
                  <img
                    src={image}
                    alt={`${category} collection`}
                    width={1024}
                    height={1536}
                    loading="lazy"
                    className="aspect-[3/4] w-full object-cover transition-transform duration-700 [transition-timing-function:var(--ease-lux)] group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-4 text-hero-foreground">
                    <span className="rounded-full bg-hero/85 px-4 py-2 text-[10px] uppercase tracking-[0.14em] backdrop-blur">
                      {category}
                    </span>
                    <ArrowRight className="h-5 w-5 -translate-x-2 opacity-0 transition-[transform,opacity] group-hover:translate-x-0 group-hover:opacity-100" />
                  </div>
                </Link>
              </Reveal>
            );
          })}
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

      {/* Edit showcase */}
      <Section eyebrow="From the streets" title="The AnadaOne edit">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[hero, greenPolo, tracksuit, products[1]?.images[0] ?? hero].map((image, index) => (
            <Reveal key={`${image}-${index}`} delay={index * 50}>
              <img
                src={image}
                alt={`AnadaOne streetwear look ${index + 1}`}
                width={1024}
                height={1536}
                loading="lazy"
                className="aspect-[4/5] w-full rounded-lg object-cover"
              />
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Callout section (displays in red with updated styles.css) */}
      <section className="mx-auto max-w-[1600px] px-5 pb-20 sm:px-8 lg:px-10 lg:pb-28">
        <Reveal>
          <div className="rounded-2xl bg-primary px-6 py-14 text-center text-primary-foreground sm:px-12 sm:py-20">
            <p className="text-[10px] uppercase tracking-[0.18em] opacity-70">
              AnadaOne Clothing · Durban
            </p>
            <h2 className="display-xl mx-auto mt-5 max-w-[14ch] text-3xl sm:text-5xl">
              Make room for your next favourite.
            </h2>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed opacity-80">
              Explore limited-run essentials, with delivery available nationwide.
            </p>
            <Button
              asChild
              variant="outline"
              className="mt-8 border-primary-foreground/50 bg-background text-foreground hover:bg-background/85"
            >
              <Link to="/shop">Shop from {formatPrice(320)}</Link>
            </Button>
          </div>
        </Reveal>
      </section>
    </>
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
    <section className="mx-auto max-w-[1600px] px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
      <Reveal>
        <div className="mb-8 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 sm:mb-10">
          <div className="min-w-0">
            <p className="eyebrow">{eyebrow}</p>
            <h2 className="display-xl mt-3 text-3xl sm:text-5xl">{title}</h2>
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

