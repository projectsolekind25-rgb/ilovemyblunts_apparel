import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Clock, Phone, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/site/Reveal";
import { WHATSAPP, WHATSAPP_LINK } from "@/data/products";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — ILoveMyBlunts" },
      { name: "description", content: "Get in touch with the ILoveMyBlunts team on WhatsApp." },
      { property: "og:title", content: "Contact ILoveMyBlunts" },
      { property: "og:description", content: "Contact ILoveMyBlunts via WhatsApp." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Contact,
});

const hours = [
  ["Monday – Friday", "09:00 – 18:00"],
  ["Saturday", "09:00 – 16:00"],
  ["Sunday", "Closed"],
  ["Public holidays", "10:00 – 14:00"],
];

function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [messageText, setMessageText] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = encodeURIComponent(
      `*ILoveMyBlunts Inquiry*\nName: ${name}\nEmail: ${email}\n\n${messageText}`
    );
    window.open(`https://wa.me/27694308483?text=${text}`, "_blank");
  };

  return (
    <div className="mx-auto max-w-[1600px] px-5 pb-24 pt-28 sm:px-8 sm:pt-36 lg:px-10">
      <header className="border-b border-border pb-8">
        <p className="eyebrow">We’re one message away</p>
        <h1 className="display-xl mt-3 text-4xl sm:text-6xl">Contact</h1>
      </header>
      <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-14">
        <Reveal>
          <div className="space-y-8">
            <div className="flex gap-4">
              <Phone className="mt-1 h-5 w-5 shrink-0" strokeWidth={1.5} />
              <div>
                <p className="eyebrow">Call or WhatsApp</p>
                <a href={WHATSAPP_LINK} className="link-underline mt-3 block text-base">{WHATSAPP}</a>
                <Button asChild className="mt-4">
                  <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" className="gap-2">
                    <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
                  </a>
                </Button>
              </div>
            </div>
            <div className="flex gap-4">
              <Clock className="mt-1 h-5 w-5 shrink-0" strokeWidth={1.5} />
              <div className="w-full max-w-sm">
                <p className="eyebrow">Support hours</p>
                <dl className="mt-3 divide-y divide-border text-sm">
                  {hours.map(([day, time]) => (
                    <div key={day} className="flex justify-between gap-4 py-3">
                      <dt className="text-muted-foreground">{day}</dt>
                      <dd>{time}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={90}>
          <form onSubmit={handleSubmit} className="rounded-xl border border-border p-5 sm:p-7">
            <p className="eyebrow">Send a direct inquiry</p>
            <div className="mt-5 grid gap-4">
              <label className="grid gap-2">
                <span className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Name</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="h-12 rounded-full border border-border bg-transparent px-5 text-sm outline-none focus:border-ring"
                />
              </label>
              <label className="grid gap-2">
                <span className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-12 rounded-full border border-border bg-transparent px-5 text-sm outline-none focus:border-ring"
                />
              </label>
              <label className="grid gap-2">
                <span className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Message</span>
                <textarea
                  required
                  rows={4}
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="How can we help?"
                  className="rounded-lg border border-border bg-transparent p-4 text-sm outline-none focus:border-ring"
                />
              </label>
              <Button type="submit" size="lg" className="gap-2">
                <MessageCircle className="h-4 w-4" /> Send on WhatsApp
              </Button>
            </div>
          </form>
        </Reveal>
      </div>
    </div>
  );
}

