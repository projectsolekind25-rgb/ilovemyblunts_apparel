import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { WHATSAPP_LINK } from "@/data/products";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "Customer Account — AnadaOne Clothing" },
      { name: "description", content: "Customer accounts are not connected in this AnadaOne preview." },
      { property: "og:title", content: "Customer Account — AnadaOne Clothing" },
      { property: "og:description", content: "Contact AnadaOne for help with an order." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Account,
});

function Account() {
  return (
    <div className="mx-auto flex min-h-[70svh] max-w-xl flex-col items-center justify-center px-5 py-20 text-center">
      <p className="eyebrow">AnadaOne Clothing</p>
      <h1 className="display-xl mt-4 text-4xl sm:text-5xl">Customer accounts aren’t connected yet.</h1>
      <p className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground">
        The source archive’s account screen was a placeholder. No login or account data was included in the export.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild><Link to="/shop">Browse the collection</Link></Button>
        <Button asChild variant="outline"><a href={WHATSAPP_LINK} target="_blank" rel="noreferrer">Order help on WhatsApp</a></Button>
      </div>
    </div>
  );
}