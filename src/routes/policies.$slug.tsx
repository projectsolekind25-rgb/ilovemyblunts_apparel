import { createFileRoute } from "@tanstack/react-router";
import { WHATSAPP } from "@/data/products";

const defaultPolicy = {
  title: "Terms & Conditions",
  body: [
    "By placing an order you confirm the details supplied are accurate and complete.",
    "Prices are shown in South African Rand and include VAT where applicable.",
    "Product colours may vary slightly between screens and garment dye batches.",
    "ILoveMyBlunts reserves the right to cancel and refund an order where stock is unavailable.",
  ],
};

const content: Record<string, { title: string; body: string[] }> = {
  delivery: {
    title: "Delivery Information",
    body: [
      "We deliver nationwide across South Africa via courier. Orders placed before 13:00 on a working day are dispatched the same day.",
      "Standard courier takes 2–4 working days and is free on orders over R1500. Express courier takes 1–2 working days at R160.",
      "All parcels are dispatched from Durban and delivered directly to your door anywhere in South Africa.",
      "Tracking details are sent by SMS and email as soon as your parcel is scanned by the courier.",
    ],
  },
  returns: {
    title: "Returns Policy",
    body: [
      "Unworn items in original packaging may be returned within 14 days of delivery for an exchange or store credit.",
      "Sale items and headwear are final sale unless faulty.",
      `To start a return, message us on WhatsApp at ${WHATSAPP} with your order number.`,
      "Faulty items are replaced or refunded in full, including return shipping.",
    ],
  },
  privacy: {
    title: "Privacy Policy",
    body: [
      "We collect only the information needed to process your order: name, contact details and delivery address.",
      "Your details are never sold or shared with third parties beyond our courier and payment partners.",
      "Newsletter subscribers can unsubscribe at any time using the link in every email.",
      `For any privacy request, contact us on ${WHATSAPP}.`,
    ],
  },
  terms: defaultPolicy,
};

export const Route = createFileRoute("/policies/$slug")({
  loader: ({ params }) => content[params.slug] ?? defaultPolicy,
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? "Policies"} — ILoveMyBlunts` },
      { name: "description", content: loaderData?.body[0] ?? "ILoveMyBlunts customer policies." },
      { property: "og:title", content: `${loaderData?.title ?? "Policies"} — ILoveMyBlunts` },
      { property: "og:description", content: loaderData?.body[0] ?? "ILoveMyBlunts customer policies." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Policy,
});

function Policy() {
  const data = Route.useLoaderData();
  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-28 sm:pt-36">
      <h1 className="display-xl text-4xl sm:text-6xl">{data.title}</h1>
      <div className="mt-8 space-y-5 text-sm leading-relaxed text-muted-foreground">
        {data.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </div>
  );
}
