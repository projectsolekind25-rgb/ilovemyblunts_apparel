import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/site/Reveal";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Our Story — ILoveMyBlunts" },
      {
        name: "description",
        content:
          "ILoveMyBlunts is rooted in Durban, creating South African streetwear with quality, confidence and individuality.",
      },
      { property: "og:title", content: "Our Story — ILoveMyBlunts" },
      {
        property: "og:description",
        content: "Durban streetwear with quality, confidence and individuality.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

const milestones = [
  { year: "2021", title: "The first drop", detail: "Twelve hoodies sewn and numbered in Durban CBD." },
  { year: "2022", title: "The standard", detail: "Refining our cuts, heavyweight cottons, and custom trims." },
  { year: "2023", title: "Nationwide", detail: "Courier partnerships bring ILoveMyBlunts to every province." },
  { year: "Today", title: "Small runs, big vision", detail: "Still cut, sewn, and finished with the same attention." },
];

const values = [
  {
    title: "Cut & construction",
    body: "Heavy cottons, custom ribbing, and clean bar-tacking. Pieces that hold their shape after wash cycles.",
  },
  {
    title: "Controlled quantities",
    body: "We release in limited drops. When a silhouette sells through, it rarely comes back the same way.",
  },
  {
    title: "South African roots",
    body: "Designed in Durban, inspired by the pace and pulse of our streets, shipped to every door nationwide.",
  },
];

function About() {
  return (
    <div className="pt-24 sm:pt-28 lg:pt-32">
      <section className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-10">
        <p className="eyebrow">The story</p>
        <h1 className="display-xl mt-4 max-w-[14ch] text-4xl sm:text-6xl lg:text-7xl">
          Crafted in Durban. Built to outlast.
        </h1>

        <div className="mt-12 rounded-2xl border border-border bg-surface p-8 sm:mt-16 sm:p-14 lg:p-16">
          <div className="max-w-2xl space-y-4">
            <p className="eyebrow">Independent streetwear</p>
            <h2 className="display-xl text-2xl sm:text-4xl">Quality over volume.</h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              ILoveMyBlunts began with a simple question: why settle for fast-fashion blanks when we can build silhouettes that last? We make streetwear for individuals who value weight, precision, and authentic Durban culture.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="mx-auto max-w-[1600px] px-5 py-20 sm:px-8 sm:py-28 lg:px-10">
        <div className="grid gap-6 md:grid-cols-3">
          {values.map((v, i) => (
            <Reveal key={v.title} delay={i * 80}>
              <div className="h-full rounded-2xl border border-border bg-surface p-8 sm:p-10">
                <p className="eyebrow">0{i + 1}</p>
                <h3 className="display-xl mt-4 text-2xl">{v.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{v.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Timeline */}
      <section className="border-t border-border bg-surface/40 py-20 sm:py-28">
        <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-10">
          <header className="max-w-xl">
            <p className="eyebrow">Milestones</p>
            <h2 className="display-xl mt-3 text-3xl sm:text-5xl">How we got here</h2>
          </header>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {milestones.map((m, i) => (
              <Reveal key={m.year} delay={i * 70}>
                <div className="rounded-xl border border-border bg-background p-6">
                  <span className="font-mono text-xs uppercase tracking-widest text-primary">
                    {m.year}
                  </span>
                  <h3 className="mt-3 text-lg font-semibold">{m.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{m.detail}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-[1600px] px-5 py-20 text-center sm:px-8 sm:py-28 lg:px-10">
        <Reveal>
          <div className="mx-auto max-w-xl space-y-5">
            <h2 className="display-xl text-3xl sm:text-5xl">Wear the movement.</h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Limited runs released every season. Dispatched from Durban nationwide.
            </p>
            <div>
              <Button asChild size="lg">
                <Link to="/shop">
                  Shop the collection <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
