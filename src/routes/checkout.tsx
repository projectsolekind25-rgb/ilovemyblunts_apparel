import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent, type InputHTMLAttributes } from "react";
import { Check, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice, WHATSAPP } from "@/data/products";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — ILoveMyBlunts" },
      { name: "description", content: "Complete your order with ILoveMyBlunts." },
      { property: "og:title", content: "Checkout — ILoveMyBlunts" },
      { property: "og:description", content: "Review your bag and place your order." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Checkout,
});

const steps = ["Information", "Address", "Shipping", "Review"];

function Checkout() {
  const { lines, subtotal, catalog } = useStore();
  const [step, setStep] = useState(0);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [shippingMethod, setShippingMethod] = useState<"standard" | "express">("standard");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    suburb: "",
    city: "",
    postal: "",
  });

  const shipping = shippingMethod === "express" ? 160 : subtotal > 1500 ? 0 : 95;
  const total = subtotal + shipping;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleWhatsAppOrder = () => {
    const itemLines = lines
      .map((line) => {
        const item = catalog.find((p) => p.id === line.id);
        return `• ${item?.name || "Item"} (Size: ${line.size}, Qty: ${line.qty}) — ${formatPrice((item?.price || 0) * line.qty)}`;
      })
      .join("\n");

    const message = encodeURIComponent(
      `*NEW ORDER — ILoveMyBlunts*\n\n` +
      `*Customer:* ${formData.name || "Customer"}\n` +
      `*Phone:* ${formData.phone || "Not provided"}\n` +
      `*Email:* ${formData.email || "Not provided"}\n` +
      `*Delivery Address:* ${formData.address}, ${formData.suburb}, ${formData.city} (${formData.postal})\n` +
      `*Shipping:* ${shippingMethod === "express" ? "Express (1-2 Days)" : "Standard (2-4 Days)"}\n\n` +
      `*Items:*\n${itemLines}\n\n` +
      `*Total: ${formatPrice(total)}*`
    );

    window.open(`https://wa.me/27694308483?text=${message}`, "_blank");
    setOrderPlaced(true);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (step < steps.length - 1) {
      setStep((current) => current + 1);
    } else {
      handleWhatsAppOrder();
    }
  };

  if (orderPlaced) {
    return (
      <div className="mx-auto flex min-h-[75svh] max-w-lg flex-col items-center justify-center px-5 py-20 text-center">
        <div className="grid h-20 w-20 place-items-center rounded-full bg-primary text-primary-foreground">
          <Check className="h-9 w-9" strokeWidth={2} />
        </div>
        <h1 className="display-xl mt-8 text-4xl sm:text-5xl">Order Sent!</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Your order has been compiled and sent to our WhatsApp team. We'll confirm your stock and payment details with you directly.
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
      <h1 className="display-xl text-4xl sm:text-6xl">Checkout</h1>
      <ol className="mt-7 flex flex-wrap gap-x-5 gap-y-2">
        {steps.map((label, index) => (
          <li key={label} className={cn("text-[10px] uppercase tracking-[0.12em]", index === step ? "text-foreground font-bold" : "text-muted-foreground")}>
            {String(index + 1).padStart(2, "0")} {label}
          </li>
        ))}
      </ol>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:gap-14">
        <form onSubmit={handleSubmit} className="grid content-start gap-4">
          {step === 0 && (
            <>
              <Field label="Full name" name="name" value={formData.name} onChange={handleChange} autoComplete="name" />
              <Field label="Email" name="email" type="email" value={formData.email} onChange={handleChange} autoComplete="email" />
              <Field label="Phone number" name="phone" type="tel" value={formData.phone} onChange={handleChange} autoComplete="tel" />
            </>
          )}
          {step === 1 && (
            <>
              <Field label="Street address" name="address" value={formData.address} onChange={handleChange} autoComplete="street-address" />
              <Field label="Suburb" name="suburb" value={formData.suburb} onChange={handleChange} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="City" name="city" value={formData.city} onChange={handleChange} autoComplete="address-level2" />
                <Field label="Postal code" name="postal" value={formData.postal} onChange={handleChange} autoComplete="postal-code" />
              </div>
            </>
          )}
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
                  className={cn("h-auto w-full justify-between rounded-xl p-5 text-left normal-case tracking-normal", shippingMethod === option.id && "border-primary ring-1 ring-primary")}
                >
                  <span>
                    <span className="block text-sm font-semibold">{option.title}</span>
                    <span className="block text-xs text-muted-foreground">{option.detail}</span>
                  </span>
                  <span className="text-sm font-semibold">{option.price === 0 ? "Free" : formatPrice(option.price)}</span>
                </Button>
              ))}
            </div>
          )}
          {step === 3 && (
            <div className="rounded-xl border border-border p-6 space-y-4">
              <p className="eyebrow">Review & Submit</p>
              <p className="text-sm text-muted-foreground">
                Clicking below will transfer your order details directly to our WhatsApp support ({WHATSAPP}) for instant processing and confirmation.
              </p>
              <div className="rounded-lg bg-surface p-4 text-xs space-y-1">
                <p><strong>Deliver to:</strong> {formData.name}, {formData.address}, {formData.city}</p>
                <p><strong>Phone:</strong> {formData.phone}</p>
                <p><strong>Estimated Total:</strong> {formatPrice(total)}</p>
              </div>
            </div>
          )}

          <div className="mt-4 flex gap-3">
            {step > 0 && (
              <Button type="button" variant="outline" onClick={() => setStep((current) => current - 1)} className="flex-1">
                Back
              </Button>
            )}
            <Button type="submit" className="flex-[2] gap-2">
              {step === steps.length - 1 ? (
                <>
                  <MessageCircle className="h-4 w-4" /> Send Order on WhatsApp
                </>
              ) : (
                "Continue"
              )}
            </Button>
          </div>
        </form>

        <aside className="h-fit rounded-xl bg-surface p-6 sm:p-8">
          <p className="eyebrow">Order summary</p>
          <ul className="mt-5 space-y-4">
            {lines.map((line) => {
              const product = catalog.find((item) => item.id === line.id);
              if (!product) return null;
              return (
                <li key={`${line.id}-${line.size}`} className="flex gap-3">
                  <img src={product.images[0] || ""} alt="" loading="lazy" className="h-20 w-16 rounded-md object-cover bg-background" />
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="truncate font-semibold">{product.name}</p>
                    <p className="text-xs text-muted-foreground">Size {line.size} · Qty {line.qty}</p>
                  </div>
                  <p className="text-sm font-semibold">{formatPrice(product.price * line.qty)}</p>
                </li>
              );
            })}
          </ul>
          <dl className="mt-6 space-y-2 border-t border-border pt-5 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Delivery</dt><dd>{shipping === 0 ? "Free" : formatPrice(shipping)}</dd></div>
            <div className="flex justify-between pt-2 font-display text-base font-bold uppercase"><dt>Estimated total</dt><dd>{formatPrice(total)}</dd></div>
          </dl>
        </aside>
      </div>
    </div>
  );
}

function Field({ label, name, type = "text", value, onChange, ...props }: { label: string; name: string; type?: InputHTMLAttributes<HTMLInputElement>["type"]; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void } & Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  return (
    <label className="grid gap-2">
      <span className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{label}</span>
      <input type={type} name={name} value={value} onChange={onChange} required className="h-12 rounded-full border border-border bg-transparent px-5 text-sm outline-none focus:border-ring" {...props} />
    </label>
  );
}
