import { createFileRoute } from "@tanstack/react-router";
import hero from "@/assets/anadaone-hero.jpg";
import tracksuit from "@/assets/anadaone-tracksuit.jpg";
import { Reveal } from "@/components/site/Reveal";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Our Story — AnadaOne Clothing" },
      { name: "description", content: "AnadaOne Clothing is rooted in Durban, creating South African streetwear with quality, confidence and individuality." },
      { property: "og:title", content: "Our Story — AnadaOne Clothing" },
      { property: "og:description", content: "From Durban, for everywhere." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

const timeline = [
  { year: "2019", title: "First run", detail: "Fifty hoodies pressed by hand and sold from a backpack on Main Street." },
  { year: "2021", title: "A home in Durban", detail: "The first storefront opens as a home for the label and its community." },
  { year: "2023", title: "Nationwide", detail: "Courier partnerships bring AnadaOne to every province." },
  { year: "2025", title: "Atelier line", detail: "In-house pattern development and considered heavyweight fabric." },
];

function About() {
  return (
    <>
      <section className="relative h-[62svh] min-h-[420px] max-h-[760px] overflow-hidden bg-hero">
        <img src={tracksuit} alt="AnadaOne streetwear editorial in Durban" width={1024} height={1536} className="absolute inset-0 h-full w-full object-cover object-[center_35%]" />
        <div className="hero-shade absolute inset-0" />
        <div className="relative mx-auto flex h-full max-w-[1600px] flex-col justify-end px-5 pb-12 sm:px-8 sm:pb-16 lg:px-10">
          <p className="text-[10px] uppercase tracking-[0.16em] text-hero-foreground/75">Since Durban</p>
          <h1 className="display-xl mt-4 max-w-[12ch] text-4xl text-hero-foreground sm:text-6xl">The story behind the mark.</h1>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1600px] gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:px-10 lg:py-24">
        <Reveal>
          <p className="max-w-[20ch] font-display text-2xl font-bold uppercase leading-tight sm:text-4xl">
            Clothing for people who don’t need permission to stand out.
          </p>
          <div className="mt-7 max-w-prose space-y-4 text-sm leading-relaxed text-muted-foreground">
            <p>AnadaOne began with a simple question: why should considered streetwear have to be imported? What started with small hand-finished runs grew into a Durban label with a community across South Africa.</p>
            <p>Each piece is developed with attention to pattern, fabric weight and finish. Runs stay considered, so nothing gets diluted and every garment can speak for itself.</p>
          </div>
        </Reveal>
        <Reveal delay={100}>
          <img src={hero} alt="AnadaOne styling on the Durban waterfront" width={1024} height={1536} loading="lazy" className="aspect-[4/5] w-full rounded-xl object-cover" />
        </Reveal>
      </section>

      <section className="border-y border-border bg-surface">
        <div className="mx-auto grid max-w-[1600px] gap-8 px-5 py-16 sm:px-8 sm:py-20 md:grid-cols-2 lg:px-10">
          <Reveal><p className="eyebrow">Mission</p><h2 className="mt-4 max-w-[22ch] font-display text-2xl font-bold uppercase">Build South African garments that outlast the trend cycle.</h2></Reveal>
          <Reveal delay={80}><p className="eyebrow">Vision</p><h2 className="mt-4 max-w-[22ch] font-display text-2xl font-bold uppercase">A Durban label spoken about alongside the world’s best.</h2></Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
        <p className="eyebrow">The journey</p>
        <div className="mt-8 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {timeline.map((item, index) => (
            <Reveal key={item.year} delay={index * 60} className="h-full">
              <div className="h-full bg-background p-6 sm:p-7">
                <p className="font-display text-3xl font-bold">{item.year}</p>
                <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.12em]">{item.title}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}