import { Link } from "@tanstack/react-router";
import { Instagram, Lock, MessageCircle, Phone } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  INSTAGRAM_HANDLE,
  INSTAGRAM_LINK,
  WHATSAPP,
  WHATSAPP_LINK,
} from "@/data/products";
import { LogoMark } from "./Logo";

const groups = [
  {
    title: "Shop",
    links: [
      { label: "All products", to: "/shop" },
      { label: "Collections", to: "/collections" },
      { label: "Wishlist", to: "/wishlist" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Contact", to: "/contact" },
      { label: "Delivery information", to: "/policies/delivery" },
      { label: "Returns policy", to: "/policies/returns" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", to: "/about" },
      { label: "Admin Dashboard", to: "/admin" },
      { label: "Privacy policy", to: "/policies/privacy" },
      { label: "Terms & conditions", to: "/policies/terms" },
    ],
  },
];

export function Footer() {
  const [email, setEmail] = useState("");

  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-[1600px] px-5 py-16 md:px-10 md:py-24">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_2fr]">
          <div>
            <LogoMark className="h-10 w-auto sm:h-12" />

            <p className="mt-6 max-w-sm font-display text-3xl font-bold uppercase leading-[1.02] sm:text-4xl">
              IF YOU KNOW YOU'RE ALREADY 1 OF US.<br />NOT FOR THE FA!NT-HEARTED.
            </p>
            <div className="mt-8 space-y-3 text-sm text-muted-foreground">
              <p className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" className="link-underline">
                  {WHATSAPP}
                </a>
              </p>
            </div>
          </div>

          <div className="grid gap-9 sm:grid-cols-3">
            {groups.map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <h3 className="eyebrow">{group.title}</h3>
                <ul className="mt-5 space-y-3">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="link-underline text-sm text-muted-foreground hover:text-foreground"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-16 grid gap-6 border-t border-border pt-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              toast.info("Newsletter sign-up is not connected yet. Your email was not saved.");
              setEmail("");
            }}
            className="flex w-full max-w-lg items-center gap-2"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Email address"
              aria-label="Email address for newsletter"
              className="h-12 min-w-0 flex-1 rounded-full border border-border bg-transparent px-5 text-sm outline-none focus:border-ring"
            />
            <Button type="submit" size="sm">Join</Button>
          </form>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <a
              href={INSTAGRAM_LINK}
              target="_blank"
              rel="noreferrer"
              aria-label={`Follow @${INSTAGRAM_HANDLE} on Instagram`}
              className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
            >
              <span className="grid h-10 w-10 place-items-center rounded-full border border-border">
                <Instagram className="h-4 w-4" strokeWidth={1.5} />
              </span>
              <span>Instagram</span>
            </a>

            <a
              href={WHATSAPP_LINK}
              target="_blank"
              rel="noreferrer"
              aria-label="Chat with us on WhatsApp"
              className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
            >
              <span className="grid h-10 w-10 place-items-center rounded-full border border-border">
                <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
              </span>
              <span>WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border/40 pt-4">
          <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            © {new Date().getFullYear()} ILoveMyBlunts · Nationwide delivery across South Africa
          </p>

          <Link
            to="/admin"
            className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-muted-foreground/60 transition-colors hover:text-foreground"
          >
            <Lock className="h-3 w-3" /> Admin (3838)
          </Link>
        </div>
      </div>
    </footer>
  );
}

