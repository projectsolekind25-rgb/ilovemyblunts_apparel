import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent, type InputHTMLAttributes } from "react";
import { Check, MessageCircle, Truck, User, MapPin } from "lucide-react";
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

function Checkout() {
  const { lines, subtotal, catalog } = useStore();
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

  const handleWhatsAppOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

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
      `*Shipping:* ${shippingMethod === "express" ? "Express Courier (1-2 Days)" : "Standard Courier (2-4 Days)"}\n\n` +
      `*Items:*\n${itemLines}\n\n` +
      `*Subtotal:* ${formatPrice(subtotal)}\n` +
      `*Delivery:* ${shipping === 0 ? "FREE" : formatPrice(shipping)}\n` +
      `*Total: ${formatPrice(total)}*`
    );

    window.open(`https://wa.me/27694308483?text=${message}`, "_blank");
    setOrderPlaced(true);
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
        <Button asChild className="mt-8">
          <Link to="/shop">Continue shopping</Link>
        </Button>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="mx-auto flex min-h-[65svh] max-w-lg flex-col items-center justify-center px-5 py-20 text-center">
        <p className="eyebrow">Your bag is empty</p>
        <h1 className="display-xl mt-4 text-4xl">Start with the collection.</h1>
        <Button asChild className="mt-8">
          <Link to="/shop">Browse the collection</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1300px] w-full min-w-0 overflow-x-hidden px-4 pb-24 pt-24 sm:px-8 sm:pt-36 lg:px-10">
      <div className="mb-8">
        <p className="eyebrow text-primary">Fast Checkout</p>
        <h1 className="display-xl mt-1 text-3xl sm:text-5xl">Complete Your Order</h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:gap-14 min-w-0 w-full">
        {/* Single-Page Checkout Form */}
        <form onSubmit={handleWhatsAppOrder} className="min-w-0 w-full space-y-6 sm:space-y-8">
          {/* Section 1: Customer Details */}
          <div className="rounded-2xl border border-border/80 bg-surface/50 p-5 sm:p-7 backdrop-blur space-y-4">
            <div className="flex items-center gap-2.5 pb-2 border-b border-border/50">
              <User className="h-4 w-4 text-primary shrink-0" />
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider">1. Contact Information</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="Full name" name="name" value={formData.name} onChange={handleChange} autoComplete="name" required placeholder="Simphiwe Mbatha" />
              </div>
              <Field label="Email address" name="email" type="email" value={formData.email} onChange={handleChange} autoComplete="email" required placeholder="you@example.com" />
              <Field label="Phone number (WhatsApp)" name="phone" type="tel" value={formData.phone} onChange={handleChange} autoComplete="tel" required placeholder="069 430 8483" />
            </div>
          </div>

          {/* Section 2: Delivery Address */}
          <div className="rounded-2xl border border-border/80 bg-surface/50 p-5 sm:p-7 backdrop-blur space-y-4">
            <div className="flex items-center gap-2.5 pb-2 border-b border-border/50">
              <MapPin className="h-4 w-4 text-primary shrink-0" />
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider">2. Delivery Address</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="Street address" name="address" value={formData.address} onChange={handleChange} autoComplete="street-address" required placeholder="123 Florida Road" />
              </div>
              <Field label="Suburb" name="suburb" value={formData.suburb} onChange={handleChange} required placeholder="Morningside" />
              <Field label="City" name="city" value={formData.city} onChange={handleChange} autoComplete="address-level2" required placeholder="Durban" />
              <div className="sm:col-span-2">
                <Field label="Postal code" name="postal" value={formData.postal} onChange={handleChange} autoComplete="postal-code" required placeholder="4001" />
              </div>
            </div>
          </div>

          {/* Section 3: Shipping Courier */}
          <div className="rounded-2xl border border-border/80 bg-surface/50 p-5 sm:p-7 backdrop-blur space-y-4">
            <div className="flex items-center gap-2.5 pb-2 border-b border-border/50">
              <Truck className="h-4 w-4 text-primary shrink-0" />
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider">3. Courier Method</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { id: "standard", title: "Standard Courier", detail: "2–4 working days nationwide", price: subtotal > 1500 ? 0 : 95 },
                { id: "express", title: "Express Courier", detail: "1–2 working days door-to-door", price: 160 },
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setShippingMethod(option.id as "standard" | "express")}
                  className={cn(
                    "flex flex-col justify-between rounded-xl border p-4 text-left transition-all min-w-0 w-full",
                    shippingMethod === option.id
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "border-border hover:border-foreground/30"
                  )}
                >
                  <div className="min-w-0">
                    <span className="block text-sm font-semibold truncate">{option.title}</span>
                    <span className="block text-xs text-muted-foreground mt-0.5">{option.detail}</span>
                  </div>
                  <span className="mt-3 block text-sm font-bold text-primary">
                    {option.price === 0 ? "FREE" : formatPrice(option.price)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-2">
            <Button
              type="submit"
              size="lg"
              className="h-auto min-h-14 w-full gap-2 px-4 py-3.5 text-center text-sm sm:text-base font-semibold uppercase tracking-wider shadow-lg whitespace-normal leading-tight"
            >
              <MessageCircle className="h-5 w-5 shrink-0" />
              <span>Send Order via WhatsApp ({formatPrice(total)})</span>
            </Button>
            <p className="mt-3 text-center text-xs text-muted-foreground px-2">
              Your order details will be sent to WhatsApp ({WHATSAPP}) for instant confirmation and invoice.
            </p>
          </div>
        </form>

        {/* Order Summary Sidebar */}
        <aside className="h-fit rounded-2xl border border-border/80 bg-surface p-5 sm:p-8 min-w-0 w-full">
          <p className="eyebrow text-primary">Order Summary</p>
          <ul className="mt-5 divide-y divide-border/40">
            {lines.map((line) => {
              const product = catalog.find((item) => item.id === line.id);
              if (!product) return null;
              return (
                <li key={`${line.id}-${line.size}`} className="flex gap-3 py-3.5 first:pt-0 last:pb-0">
                  <img
                    src={product.images[0] || ""}
                    alt=""
                    loading="lazy"
                    className="h-20 w-16 shrink-0 rounded-lg object-cover bg-background border border-border/40"
                  />
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="truncate font-semibold">{product.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Size: {line.size} · Qty: {line.qty}
                    </p>
                    <p className="mt-2 text-sm font-semibold">{formatPrice(product.price * line.qty)}</p>
                  </div>
                </li>
              );
            })}
          </ul>

          <dl className="mt-6 space-y-2.5 border-t border-border pt-5 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Delivery ({shippingMethod === "express" ? "Express" : "Standard"})</dt>
              <dd className="font-medium text-foreground">{shipping === 0 ? "FREE" : formatPrice(shipping)}</dd>
            </div>
            <div className="flex justify-between border-t border-border/60 pt-3 font-display text-base font-bold uppercase">
              <dt>Total Due</dt>
              <dd className="text-primary">{formatPrice(total)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  value,
  onChange,
  required = false,
  placeholder,
  ...props
}: {
  label: string;
  name: string;
  type?: InputHTMLAttributes<HTMLInputElement>["type"];
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
  placeholder?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  return (
    <label className="grid gap-1.5 min-w-0 w-full">
      <span className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground font-semibold">
        {label} {required && <span className="text-primary">*</span>}
      </span>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        className="h-11 w-full min-w-0 rounded-xl border border-border bg-background/50 px-4 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary placeholder:text-muted-foreground/40"
        {...props}
      />
    </label>
  );
}


