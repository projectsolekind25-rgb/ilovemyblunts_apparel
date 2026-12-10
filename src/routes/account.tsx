import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { WHATSAPP_LINK } from "@/data/products";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "Customer Account — ILoveMyBlunts" },
      { name: "description", content: "Customer accounts are currently in preview mode for ILoveMyBlunts." },
      { property: "og:title", content: "Customer Account — ILoveMyBlunts" },
      { property: "og:description", content: "Contact ILoveMyBlunts for help with an order or inquiry." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Account,
});

function Account() {
  return (
    <div className="mx-auto flex min-h-[70svh] max-w-xl flex-col items-center justify-center px-5 py-20 text-center">
      <p className="eyebrow text-primary">ILoveMyBlunts</p>
      <h1 className="display-xl mt-4 text-4xl sm:text-5xl">Customer accounts aren’t connected yet.</h1>
      <p className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground">
        Direct customer logins are not active yet. For any order questions, custom sizes, or delivery tracking, connect with us directly on WhatsApp.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild><Link to="/shop">Browse the collection</Link></Button>
        <Button asChild variant="outline">
          <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer">Order help on WhatsApp</a>
        </Button>
      </div>
    </div>
  );
}
