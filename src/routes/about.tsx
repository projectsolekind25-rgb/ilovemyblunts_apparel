import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import hero from "@/assets/anadaone-hero.jpg";
import tracksuit from "@/assets/anadaone-tracksuit.jpg";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/site/Reveal";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Our Story — ILoveMyBlunts" },
      { name: "description", content: "ILoveMyBlunts is rooted in Durban, creating South African streetwear with quality, confidence and individuality." },
      { property: "og:title", content: "Our Story — ILoveMyBlunts" },
      { property: "og:description", content: "Durban streetwear with quality, confidence and individuality." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

const milestones = [
  { year: "2021", title: "The first drop", detail: "Twelve hoodies sewn and numbered in Durban CBD." },
  { year: "2022", title: "Studio space", detail: "Opened our studio at 320 Building, West Street." },
  { year: "2023", title: "Nationwide", detail: "Courier partnerships bring ILoveMyBlunts to every province." },
  { year: "Today", title: "Small runs, big vision", detail: "Still cut, sewn, and finished with the same attention." },
];

function About() {
  return (
    <div className="pt-24 sm:pt-28 lg:pt-32">
      <section className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-10">
        <p className="eyebrow">The story</p>
        <h1 className="display-xl mt-4 max-w-[14ch] text-4xl sm:text-6xl lg:text-7xl">
          Crafted in Durban. Built to outlast.
        </h1>

        <div className="relative mt-12 min-h-[460px] overflow-hidden rounded-2xl sm:mt-16 sm:min-h-[580px]">
          <img src={tracksuit} alt="ILoveMyBlunts streetwear editorial in Durban" width={1024} height={1536} className="absolute inset-0 h-full w-full object-cover object-[center_35%]" />
          <div className="editorial-shade absolute inset-0" />
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-5 py-20 sm:px-8 sm:py-28 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="space-y-6 text-base leading-relaxed text-muted-foreground sm:text-lg">
            <p className="font-display text-2xl font-bold text-foreground sm:text-3xl">
              Streetwear that honours where it came from.
            </p>
            <p>ILoveMyBlunts began with a simple question: why should considered streetwear have to be imported? What started with small hand-finished runs grew into a Durban label with a community across South Africa.</p>
            <p>Every piece is developed locally — selecting heavy cottons, refining fits over months, and keeping runs deliberately limited so what you wear stays personal.</p>
          </div>

          <div className="space-y-8 rounded-2xl bg-surface p-8 sm:p-12">
            <p className="eyebrow">Milestones</p>
            <div className="space-y-6">
              {milestones.map((m) => (
                <div key={m.year} className="border-b border-border pb-5 last:border-b-0 last:pb-0">
                  <div className="flex items-baseline justify-between">
                    <span className="font-display text-xl font-bold">{m.title}</span>
                    <span className="font-mono text-xs text-muted-foreground">{m.year}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{m.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-5 pb-24 sm:px-8 sm:pb-32 lg:px-10">
        <Reveal>
          <div className="rounded-2xl bg-primary px-6 py-14 text-center text-primary-foreground sm:px-12 sm:py-20">
            <h2 className="display-xl mx-auto max-w-[12ch] text-3xl sm:text-5xl">Join the movement.</h2>
            <p className="mx-auto mt-4 max-w-md text-sm text-primary-foreground/80 sm:text-base">Shop limited-run essentials crafted for everyday movement.</p>
            <Button asChild variant="outline" className="mt-8 border-primary-foreground/50 bg-background text-foreground hover:bg-background/85">
              <Link to="/shop">Explore the shop <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
