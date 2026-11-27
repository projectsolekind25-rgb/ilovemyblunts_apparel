import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Clock, MapPin, Phone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/site/Reveal";
import { STORE_ADDRESS, WHATSAPP, WHATSAPP_LINK } from "@/data/products";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — AnadaOne Clothing, Durban" },
      { name: "description", content: "Visit AnadaOne Clothing on West Street in Durban CBD or contact the team on WhatsApp." },
      { property: "og:title", content: "Contact AnadaOne Clothing" },
      { property: "og:description", content: "Find the Durban store and contact AnadaOne Clothing." },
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
  const [message, setMessage] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("This form is not connected yet. Please contact us on WhatsApp.");
    toast.info("Your message was not sent. Please use WhatsApp to reach us.");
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
              <MapPin className="mt-1 h-5 w-5 shrink-0" strokeWidth={1.5} />
              <div><p className="eyebrow">Store</p><p className="mt-3 max-w-sm text-base leading-relaxed">{STORE_ADDRESS}</p></div>
            </div>
            <div className="flex gap-4">
              <Phone className="mt-1 h-5 w-5 shrink-0" strokeWidth={1.5} />
              <div>
                <p className="eyebrow">Call or WhatsApp</p>
                <a href={WHATSAPP_LINK} className="link-underline mt-3 block text-base">{WHATSAPP}</a>
                <Button asChild className="mt-4"><a href={WHATSAPP_LINK} target="_blank" rel="noreferrer">Chat on WhatsApp</a></Button>
              </div>
            </div>
            <div className="flex gap-4">
              <Clock className="mt-1 h-5 w-5 shrink-0" strokeWidth={1.5} />
              <div className="w-full max-w-sm">
                <p className="eyebrow">Business hours</p>
                <dl className="mt-3 divide-y divide-border text-sm">
                  {hours.map(([day, time]) => <div key={day} className="flex justify-between gap-4 py-3"><dt className="text-muted-foreground">{day}</dt><dd>{time}</dd></div>)}
                </dl>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={90}>
          <form onSubmit={handleSubmit} className="rounded-xl border border-border p-5 sm:p-7">
            <p className="eyebrow">Send a message</p>
            <div className="mt-5 grid gap-4">
              <Field label="Name" name="name" />
              <Field label="Email" name="email" type="email" />
              <Field label="Phone" name="phone" type="tel" required={false} />
              <label className="grid gap-2">
                <span className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Message</span>
                <textarea required rows={5} name="message" className="rounded-lg border border-border bg-transparent p-4 text-sm outline-none focus:border-ring" />
              </label>
              <Button type="submit" size="lg">Send message</Button>
              {message && <p role="status" className="text-xs text-muted-foreground">{message}</p>}
            </div>
          </form>
        </Reveal>
      </div>
      <Reveal className="mt-12">
        <iframe
          title="AnadaOne Clothing store location in Durban CBD"
          src="https://www.google.com/maps?q=320%20West%20Street%2C%20Durban%20CBD&output=embed"
          loading="lazy"
          className="h-[360px] w-full rounded-xl border border-border grayscale"
        />
      </Reveal>
    </div>
  );
}

function Field({ label, name, type = "text", required = true }: { label: string; name: string; type?: string; required?: boolean }) {
  return (
    <label className="grid gap-2">
      <span className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{label}</span>
      <input name={name} type={type} required={required} className="h-12 rounded-full border border-border bg-transparent px-5 text-sm outline-none focus:border-ring" />
    </label>
  );
}