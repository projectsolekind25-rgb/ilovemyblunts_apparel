import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent, type InputHTMLAttributes } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice, products } from "@/data/products";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout Preview — AnadaOne Clothing" },
      { name: "description", content: "Review a sample AnadaOne order. This preview does not place an order or collect payment." },
      { property: "og:title", content: "Checkout Preview — AnadaOne Clothing" },
      { property: "og:description", content: "Review your bag and delivery estimate. No payment is taken in this preview." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Checkout,
});

const steps = ["Information", "Address", "Shipping", "Payment", "Review"];

function Checkout() {
  const { lines, subtotal } = useStore();
  const [step, setStep] = useState(0);
  const [previewDone, setPreviewDone] = useState(false);
  const [shippingMethod, setShippingMethod] = useState<"standard" | "express">("standard");
  const shipping = shippingMethod === "express" ? 160 : subtotal > 1500 ? 0 : 95;
  const total = subtotal + shipping;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (step < steps.length - 1) setStep((current) => current + 1);
    else setPreviewDone(true);
  };

  if (previewDone) {
    return (
      <div className="mx-auto flex min-h-[75svh] max-w-lg flex-col items-center justify-center px-5 py-20 text-center">
        <div className="grid h-20 w-20 place-items-center rounded-full bg-secondary text-secondary-foreground">
          <Check className="h-9 w-9" strokeWidth={1.5} />
        </div>
        <h1 className="display-xl mt-8 text-4xl sm:text-5xl">Preview complete</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          No order was placed and no payment was taken. Live checkout is not connected yet.
        </p>
        <Button asChild className="mt-8"><Link to="/shop">Continue shopping</Link></Button>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="mx-auto flex min-h-[65svh] max-w-lg flex-col items-center justify-center px-5 py-20 text-center">
        <p className="eyebrow">Your bag is empty</p>
        <h1 className="display-xl mt-4 text-4xl">Start with the collection.</h1>
        <Button asChild className="mt-8"><Link to="/shop">Browse the collection</Link></Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1300px] px-5 pb-24 pt-28 sm:px-8 sm:pt-36 lg:px-10">
      <h1 className="display-xl text-4xl sm:text-6xl">Checkout preview</h1>
      <ol className="mt-7 flex flex-wrap gap-x-5 gap-y-2">
        {steps.map((label, index) => (
          <li key={label} className={cn("text-[10px] uppercase tracking-[0.12em]", index === step ? "text-foreground" : "text-muted-foreground")}>
            {String(index + 1).padStart(2, "0")} {label}
          </li>
        ))}
      </ol>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:gap-14">
        <form onSubmit={handleSubmit} className="grid content-start gap-4">
          {step === 0 && <><Field label="Full name" autoComplete="name" /><Field label="Email" type="email" autoComplete="email" /><Field label="Phone" type="tel" autoComplete="tel" /></>}
          {step === 1 && <><Field label="Street address" autoComplete="street-address" /><Field label="Suburb" /><div className="grid gap-4 sm:grid-cols-2"><Field label="City" autoComplete="address-level2" /><Field label="Postal code" autoComplete="postal-code" /></div></>}
          {step === 2 && (
            <div className="grid gap-3">
              {[
                { id: "standard", title: "Standard courier", detail: "2–4 working days", price: subtotal > 1500 ? 0 : 95 },
                { id: "express", title: "Express courier", detail: "1–2 working days", price: 160 },
              ].map((option) => (
                <Button
                  key={option.id}
                  type="button"
                  variant="outline"
                  onClick={() => setShippingMethod(option.id as "standard" | "express")}
                  className={cn("h-auto w-full justify-between rounded-xl p-5 text-left normal-case tracking-normal", shippingMethod === option.id && "border-foreground")}
                >
                  <span><span className="block text-sm font-semibold">{option.title}</span><span className="block text-xs text-muted-foreground">{option.detail}</span></span>
                  <span className="text-sm">{option.price === 0 ? "Free" : formatPrice(option.price)}</span>
                </Button>
              ))}
            </div>
          )}
          {step === 3 && (
            <div className="rounded-xl border border-border bg-surface p-5">
              <p className="eyebrow">Payment</p>
              <p className="mt-3 text-sm leading-relaxed">No payment provider is connected. This preview will not collect card details or charge you.</p>
            </div>
          )}
          {step === 4 && (
            <div className="rounded-xl border border-border p-5">
              <p className="eyebrow">Review</p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {lines.length} item(s) · {shippingMethod === "express" ? "Express" : "Standard"} courier · {formatPrice(total)} estimated total
              </p>
              <p className="mt-4 text-xs text-muted-foreground">This is a preview only; no order will be placed.</p>
            </div>
          )}

          <div className="mt-3 flex gap-3">
            {step > 0 && <Button type="button" variant="outline" onClick={() => setStep((current) => current - 1)} className="flex-1">Back</Button>}
            <Button type="submit" className="flex-[2]">{step === steps.length - 1 ? "Finish preview" : "Continue"}</Button>
          </div>
        </form>

        <aside className="h-fit rounded-xl bg-surface p-6 sm:p-8">
          <p className="eyebrow">Order summary</p>
          <ul className="mt-5 space-y-4">
            {lines.map((line) => {
              const product = products.find((item) => item.id === line.id);
              if (!product) return null;
              return (
                <li key={`${line.id}-${line.size}`} className="flex gap-3">
                  <img src={product.images[0] ?? ""} alt="" loading="lazy" width={1024} height={1536} className="h-20 w-16 rounded-md object-cover" />
                  <div className="min-w-0 flex-1 text-sm"><p className="truncate font-semibold">{product.name}</p><p className="text-xs text-muted-foreground">Size {line.size} · Qty {line.qty}</p></div>
                  <p className="text-sm">{formatPrice(product.price * line.qty)}</p>
                </li>
              );
            })}
          </ul>
          <dl className="mt-6 space-y-2 border-t border-border pt-5 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Delivery</dt><dd>{shipping === 0 ? "Free" : formatPrice(shipping)}</dd></div>
            <div className="flex justify-between pt-2 font-display text-base font-bold uppercase"><dt>Estimated total</dt><dd>{formatPrice(total)}</dd></div>
          </dl>
          <p className="mt-5 text-xs leading-relaxed text-muted-foreground">No order is submitted from this preview.</p>
        </aside>
      </div>
    </div>
  );
}

function Field({ label, type = "text", ...props }: { label: string; type?: InputHTMLAttributes<HTMLInputElement>["type"] } & Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  return (
    <label className="grid gap-2">
      <span className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{label}</span>
      <input type={type} required className="h-12 rounded-full border border-border bg-transparent px-5 text-sm outline-none focus:border-ring" {...props} />
    </label>
  );
}