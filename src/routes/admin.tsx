import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Camera,
  Check,
  Eye,
  Image as ImageIcon,
  KeyRound,
  Link as LinkIcon,
  Lock,
  LogOut,
  Package,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { products as defaultProducts, type Product } from "@/data/products";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard — ILoveMyBlunts" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminDashboard,
});

const ADMIN_PIN = "3838";
const STORAGE_KEY = "ilmb_catalog_products";
const AUTH_KEY = "ilmb_admin_authenticated";

const CATEGORIES: Product["category"][] = ["Tracksuits", "Tees", "Polos", "Headwear"];
const ALL_SIZES = ["S", "M", "L", "XL", "2XL"];
const BADGES: ("New" | "Best Seller" | "Low Stock")[] = ["New", "Best Seller", "Low Stock"];

/**
 * Resizes large device/camera photos so they don't exceed browser storage quotas
 */
function compressAndReadImage(file: File, maxWidth = 1200, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxWidth) {
            width = Math.round((width * maxWidth) / height);
            height = maxWidth;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(e.target?.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("All");

  // Form State for Adding Product
  const [isAdding, setIsAdding] = useState(false);
  const [formName, setFormName] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [formCategory, setFormCategory] = useState<Product["category"]>("Tracksuits");
  const [formBadge, setFormBadge] = useState<"New" | "Best Seller" | "Low Stock" | "">("");
  const [formSizes, setFormSizes] = useState<string[]>(["M", "L", "XL"]);
  const [formStock, setFormStock] = useState("20");
  const [formDescription, setFormDescription] = useState("");

  // Dual Image State: File Attachment vs Link URL
  const [imageMode, setImageMode] = useState<"file" | "url">("file");
  const [formImageUrl, setFormImageUrl] = useState("");
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Active preview is either the attached file data or the pasted URL
  const activeImagePreview = imageMode === "file" ? attachedImage : formImageUrl.trim();

  // Check auth & load products on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const auth = sessionStorage.getItem(AUTH_KEY);
      if (auth === "true") setIsAuthenticated(true);

      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          setProducts(JSON.parse(saved));
        } catch {
          setProducts(defaultProducts);
        }
      } else {
        setProducts(defaultProducts);
      }
    }
  }, []);

  // Save changes to localStorage
  const saveCatalog = (updated: Product[]) => {
    setProducts(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === ADMIN_PIN) {
      sessionStorage.setItem(AUTH_KEY, "true");
      setIsAuthenticated(true);
      setPinError(false);
      toast.success("Welcome back, Simphiwe.");
    } else {
      setPinError(true);
      toast.error("Incorrect PIN. Please try again.");
      setPinInput("");
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(AUTH_KEY);
    setIsAuthenticated(false);
    setPinInput("");
    toast.info("Logged out of Admin.");
  };

  const toggleSize = (size: string) => {
    setFormSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size],
    );
  };

  // Handle local file selection
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file (PNG, JPG, WEBP).");
      return;
    }

    try {
      setIsProcessingImage(true);
      const dataUrl = await compressAndReadImage(file);
      setAttachedImage(dataUrl);
      toast.success("Photo attached successfully.");
    } catch {
      toast.error("Could not process this image. Try another file or URL.");
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleClearImage = () => {
    setAttachedImage(null);
    setFormImageUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formName.trim()) {
      toast.error("Please enter a product name.");
      return;
    }
    const priceNum = parseFloat(formPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      toast.error("Please enter a valid price in ZAR.");
      return;
    }

    const slug = formName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const finalImage = activeImagePreview || "";

    const newProduct: Product = {
      id: Date.now().toString(),
      slug: `${slug}-${Date.now().toString().slice(-4)}`,
      name: formName.trim(),
      price: Math.round(priceNum),
      category: formCategory,
      badge: formBadge || undefined,
      sizes: formSizes.length > 0 ? formSizes : ["Standard"],
      stock: parseInt(formStock, 10) || 0,
      description: formDescription.trim() || `${formName} by ILoveMyBlunts.`,
      images: finalImage ? [finalImage] : [],
      createdAt: Date.now(),
      sold: 0,
    };

    saveCatalog([newProduct, ...products]);
    toast.success(`"${formName}" added to catalog.`);

    // Reset Form
    setFormName("");
    setFormPrice("");
    setFormDescription("");
    setFormImageUrl("");
    setAttachedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setIsAdding(false);
  };

  const handleDeleteProduct = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      const filtered = products.filter((p) => p.id !== id);
      saveCatalog(filtered);
      toast.success(`"${name}" removed.`);
    }
  };

  const handleUpdateStock = (id: string, delta: number) => {
    const updated = products.map((p) => {
      if (p.id === id) {
        const nextStock = Math.max(0, p.stock + delta);
        return { ...p, stock: nextStock };
      }
      return p;
    });
    saveCatalog(updated);
  };

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = filterCategory === "All" || p.category === filterCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, search, filterCategory]);

  // 1. PIN GATE SCREEN
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-[85vh] items-center justify-center px-5 pt-28">
        <div className="w-full max-w-sm rounded-2xl border border-border bg-surface p-8 shadow-2xl">
          <div className="text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-border bg-background">
              <Lock className="h-6 w-6 text-primary" />
            </div>
            <h1 className="display-xl mt-5 text-2xl">ILoveMyBlunts</h1>
            <p className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">
              Admin Access
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-8 space-y-4">
            <div>
              <label
                htmlFor="admin-pin"
                className="block text-xs font-medium uppercase tracking-wider text-muted-foreground"
              >
                Enter 4-Digit Passcode
              </label>
              <div className="relative mt-2">
                <input
                  id="admin-pin"
                  type="password"
                  maxLength={6}
                  autoFocus
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    setPinError(false);
                  }}
                  placeholder="••••"
                  className={`h-12 w-full rounded-xl border bg-background px-4 text-center font-mono text-2xl tracking-[0.4em] outline-none transition-colors ${
                    pinError
                      ? "border-destructive text-destructive focus:border-destructive"
                      : "border-border focus:border-primary"
                  }`}
                />
                <KeyRound className="absolute right-4 top-3.5 h-5 w-5 text-muted-foreground opacity-40" />
              </div>
            </div>

            <Button type="submit" size="lg" className="w-full">
              Unlock Dashboard
            </Button>

            <div className="pt-2 text-center">
              <Link
                to="/"
                className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                <ArrowLeft className="h-3 w-3" /> Back to Store
              </Link>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // 2. DASHBOARD VIEW
  return (
    <div className="mx-auto max-w-[1600px] px-5 pb-24 pt-28 sm:px-8 sm:pt-36 lg:px-10">
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-8">
        <div>
          <div className="flex items-center gap-2">
            <p className="eyebrow">ILoveMyBlunts Control</p>
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
              Live
            </span>
          </div>
          <h1 className="display-xl mt-2 text-3xl sm:text-5xl">Admin Dashboard</h1>
        </div>

        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="sm">
            <Link to="/shop">
              <Eye className="mr-2 h-4 w-4" /> View Store
            </Link>
          </Button>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground">
            <LogOut className="mr-2 h-4 w-4" /> Lock
          </Button>
        </div>
      </header>

      {/* Stats row */}
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Total Products</p>
          <p className="mt-2 text-3xl font-bold font-display">{products.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Categories</p>
          <p className="mt-2 text-3xl font-bold font-display">{CATEGORIES.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Low Stock (&lt;5)</p>
          <p className="mt-2 text-3xl font-bold font-display text-amber-500">
            {products.filter((p) => p.stock < 5 && p.stock > 0).length}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Sold Out</p>
          <p className="mt-2 text-3xl font-bold font-display text-destructive">
            {products.filter((p) => p.stock === 0).length}
          </p>
        </div>
      </div>

      {/* Action / Add Product section */}
      <div className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[240px]">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-10 w-full rounded-full border border-border bg-surface pl-10 pr-4 text-xs outline-none focus:border-primary"
              />
            </div>

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="h-10 rounded-full border border-border bg-surface px-4 text-xs outline-none focus:border-primary"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <Button onClick={() => setIsAdding(!isAdding)} size="sm">
            <Plus className="mr-2 h-4 w-4" />
            {isAdding ? "Close Form" : "Add Product"}
          </Button>
        </div>

        {/* Add Product Collapsible Panel */}
        {isAdding && (
          <form
            onSubmit={handleCreateProduct}
            className="mt-6 rounded-2xl border border-primary/30 bg-surface p-6 sm:p-8"
          >
            <div className="flex items-center gap-2 border-b border-border pb-4">
              <Sparkles className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-bold">New Product Details</h2>
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Heavyweight Zip Tracksuit"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Price (ZAR) *
                </label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 1290"
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                  className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Category *
                </label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as Product["category"])}
                  className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Initial Stock Count
                </label>
                <input
                  type="number"
                  value={formStock}
                  onChange={(e) => setFormStock(e.target.value)}
                  className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Badge (Optional)
                </label>
                <select
                  value={formBadge}
                  onChange={(e) => setFormBadge(e.target.value as any)}
                  className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary"
                >
                  <option value="">No Badge</option>
                  {BADGES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              {/* DUAL IMAGE UPLOAD / LINK OPTION */}
              <div className="sm:col-span-2 lg:col-span-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Product Image (Attachment or Link)
                  </label>

                  {/* Mode Switcher: File vs URL */}
                  <div className="flex rounded-lg border border-border bg-background p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setImageMode("file")}
                      className={`flex items-center gap-1.5 rounded-md px-3 py-1 font-medium transition-colors ${
                        imageMode === "file"
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Camera className="h-3.5 w-3.5" /> Attach Photo
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageMode("url")}
                      className={`flex items-center gap-1.5 rounded-md px-3 py-1 font-medium transition-colors ${
                        imageMode === "url"
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <LinkIcon className="h-3.5 w-3.5" /> Image Link (URL)
                    </button>
                  </div>
                </div>

                <div className="mt-3">
                  {imageMode === "file" ? (
                    <div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                        id="product-file-upload"
                      />

                      {!attachedImage ? (
                        <label
                          htmlFor="product-file-upload"
                          className="flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-background/50 p-6 text-center transition-colors hover:border-primary hover:bg-background"
                        >
                          <div className="grid h-10 w-10 place-items-center rounded-full bg-primary/10 text-primary">
                            <Upload className="h-5 w-5" />
                          </div>
                          <p className="mt-2 text-xs font-semibold">
                            {isProcessingImage
                              ? "Processing photo..."
                              : "Tap to select photo from device or camera"}
                          </p>
                          <p className="mt-1 text-[11px] text-muted-foreground">
                            JPG, PNG, WEBP · Auto-optimized for instant mobile loading
                          </p>
                        </label>
                      ) : (
                        <div className="flex items-center gap-4 rounded-xl border border-border bg-background p-3">
                          <img
                            src={attachedImage}
                            alt="Preview"
                            className="h-16 w-16 rounded-lg border border-border object-cover"
                          />
                          <div className="flex-1">
                            <p className="text-xs font-semibold text-foreground">
                              Photo Attached & Ready
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              Ready to be saved with this product
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={handleClearImage}
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          >
                            <X className="mr-1.5 h-3.5 w-3.5" /> Remove
                          </Button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div>
                      <div className="relative">
                        <input
                          type="url"
                          placeholder="Paste image link, e.g. https://images.unsplash.com/..."
                          value={formImageUrl}
                          onChange={(e) => setFormImageUrl(e.target.value)}
                          className="h-11 w-full rounded-xl border border-border bg-background pl-4 pr-10 text-sm outline-none focus:border-primary"
                        />
                        {formImageUrl && (
                          <button
                            type="button"
                            onClick={() => setFormImageUrl("")}
                            className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        )}
                      </div>

                      {formImageUrl.trim() && (
                        <div className="mt-3 flex items-center gap-4 rounded-xl border border-border bg-background p-3">
                          <img
                            src={formImageUrl}
                            alt="URL Preview"
                            className="h-16 w-16 rounded-lg border border-border object-cover"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = "none";
                            }}
                          />
                          <div className="flex-1 overflow-hidden">
                            <p className="text-xs font-semibold text-foreground">
                              Image Link Preview
                            </p>
                            <p className="truncate text-[11px] text-muted-foreground">
                              {formImageUrl}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Available Sizes
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {ALL_SIZES.map((size) => {
                    const selected = formSizes.includes(size);
                    return (
                      <button
                        type="button"
                        key={size}
                        onClick={() => toggleSize(size)}
                        className={`grid h-10 w-12 place-items-center rounded-lg border text-xs font-bold transition-colors ${
                          selected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Briefly describe the cut, fabric, and fit..."
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-border bg-background p-4 text-sm outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-border pt-4">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsAdding(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm">
                Save & Publish
              </Button>
            </div>
          </form>
        )}
      </div>

      {/* Product List */}
      <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-background/50 text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="py-4 pl-6 pr-4">Product</th>
                <th className="px-4 py-4">Category</th>
                <th className="px-4 py-4">Price</th>
                <th className="px-4 py-4">Stock</th>
                <th className="px-4 py-4">Sizes</th>
                <th className="py-4 pl-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-muted-foreground">
                    No products found.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => (
                  <tr key={p.id} className="transition-colors hover:bg-background/40">
                    <td className="py-4 pl-6 pr-4">
                      <div className="flex items-center gap-3">
                        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-border bg-background overflow-hidden">
                          {p.images && p.images[0] ? (
                            <img
                              src={p.images[0]}
                              alt={p.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Package className="h-5 w-5 text-muted-foreground" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold">{p.name}</p>
                          <div className="mt-0.5 flex items-center gap-2">
                            {p.badge && (
                              <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                                {p.badge}
                              </span>
                            )}
                            <span className="text-[11px] text-muted-foreground">/{p.slug}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-xs">{p.category}</td>

                    <td className="px-4 py-4 font-mono font-semibold">R {p.price}</td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleUpdateStock(p.id, -1)}
                          className="grid h-6 w-6 place-items-center rounded border border-border text-xs transition-colors hover:bg-background"
                        >
                          -
                        </button>
                        <span
                          className={`font-mono font-bold text-xs ${
                            p.stock === 0
                              ? "text-destructive"
                              : p.stock < 5
                              ? "text-amber-500"
                              : "text-foreground"
                          }`}
                        >
                          {p.stock}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateStock(p.id, 1)}
                          className="grid h-6 w-6 place-items-center rounded border border-border text-xs transition-colors hover:bg-background"
                        >
                          +
                        </button>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-xs text-muted-foreground">
                      {p.sizes.join(", ")}
                    </td>

                    <td className="py-4 pl-4 pr-6 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id, p.name)}
                        className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                        title="Delete product"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

