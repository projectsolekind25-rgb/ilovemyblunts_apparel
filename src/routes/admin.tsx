import { useState, useEffect, useRef, useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Plus,
  Trash2,
  Lock,
  LogOut,
  Eye,
  RotateCcw,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  Search,
  Pencil,
  Upload,
  Link as LinkIcon,
  X,
  Image as ImageIcon,
  Star,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Package,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  CATALOG_STORAGE_KEY,
  DEFAULT_CATEGORIES,
  products as defaultProducts,
  type Product,
} from "@/data/products";
import { externalSupabase } from "@/lib/supabase-external";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Studio — ILoveMyBlunts" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminDashboard,
});

const ADMIN_PIN = "3838";
const STORAGE_KEY = CATALOG_STORAGE_KEY;
const AUTH_KEY = "ilmb_admin_authenticated";

const ALL_SIZES = ["S", "M", "L", "XL", "2XL", "One Size"];
const BADGES: ("New" | "Best Seller" | "Low Stock")[] = [
  "New",
  "Best Seller",
  "Low Stock",
];

async function uploadPhotoToSupabase(file: File): Promise<string> {
  const fileExt = file.name.split(".").pop() || "jpg";
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
  const filePath = `catalog/${fileName}`;

  const { error } = await externalSupabase.storage
    .from("product-images")
    .upload(filePath, file, { cacheControl: "3600", upsert: true });

  if (error) {
    console.warn("Storage upload failed, fallback to data URL:", error.message);
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.readAsDataURL(file);
    });
  }

  const { data } = externalSupabase.storage
    .from("product-images")
    .getPublicUrl(filePath);

  return data.publicUrl;
}

function AdminDashboard() {
  const [pin, setPin] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Form fields
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState<string>(DEFAULT_CATEGORIES[0]);
  const [customCategory, setCustomCategory] = useState("");
  const [categoryMode, setCategoryMode] = useState<"select" | "custom">("select");
  const [sizes, setSizes] = useState<string[]>(["S", "M", "L", "XL"]);
  const [stock, setStock] = useState("20");
  const [badge, setBadge] = useState<"New" | "Best Seller" | "Low Stock" | "">("New");
  const [description, setDescription] = useState("");

  // Gallery
  const [images, setImages] = useState<string[]>([]);
  const [imageInputMode, setImageInputMode] = useState<"file" | "url">("file");
  const [imageUrl, setImageUrl] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filters & Controls
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<"all" | "in_stock" | "low_stock" | "out_of_stock" | "best_seller">("all");

  useEffect(() => {
    if (sessionStorage.getItem(AUTH_KEY) === "true") {
      setAuthenticated(true);
    }
  }, []);

  const loadCloudCatalog = async () => {
    setIsRefreshing(true);
    try {
      const { data, error } = await externalSupabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data && data.length > 0) {
        const mapped: Product[] = data.map((row) => ({
          id: row.id,
          slug: row.slug,
          name: row.name,
          price: Number(row.price),
          category: row.category,
          images: Array.isArray(row.images) ? row.images : [],
          badge: row.badge ?? undefined,
          sizes: Array.isArray(row.sizes) ? row.sizes : ["S", "M", "L", "XL"],
          stock: Number(row.stock ?? 0),
          description: row.description ?? "",
          createdAt: Number(row.created_at ?? Date.now()),
          sold: Number(row.sold ?? 0),
        }));
        setProducts(mapped);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(mapped));
        window.dispatchEvent(new Event("ilmb_catalog_updated"));
        return;
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsRefreshing(false);
    }
    const saved = localStorage.getItem(STORAGE_KEY);
    setProducts(saved ? JSON.parse(saved) : defaultProducts);
  };

  useEffect(() => {
    if (authenticated) {
      void loadCloudCatalog();
    }
  }, [authenticated]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === ADMIN_PIN) {
      sessionStorage.setItem(AUTH_KEY, "true");
      setAuthenticated(true);
      toast.success("Welcome back, Simphiwe.");
    } else {
      toast.error("Incorrect PIN");
      setPin("");
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(AUTH_KEY);
    setAuthenticated(false);
    toast.info("Logged out of admin studio");
  };

  // Gallery Controls
  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsSubmitting(true);
    const toastId = toast.loading("Uploading photos to Supabase Storage...");
    try {
      const uploadedUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file) {
          const url = await uploadPhotoToSupabase(file);
          uploadedUrls.push(url);
        }
      }
      setImages((prev) => [...prev, ...uploadedUrls]);
      toast.success(`Uploaded ${uploadedUrls.length} photo(s).`, { id: toastId });
    } catch {
      toast.error("Upload error. Please try again.", { id: toastId });
    } finally {
      setIsSubmitting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrl.trim();
    if (!trimmed) return;
    setImages((prev) => [...prev, trimmed]);
    setImageUrl("");
    toast.success("Photo URL added");
  };

  const handleSetCoverImage = (index: number) => {
    if (index === 0) return;
    setImages((prev) => {
      const target = prev[index];
      const remaining = prev.filter((_, i) => i !== index);
      return [target, ...remaining];
    });
    toast.success("Cover photo updated");
  };

  const handleMoveImage = (fromIndex: number, direction: "left" | "right") => {
    const toIndex = direction === "left" ? fromIndex - 1 : fromIndex + 1;
    if (toIndex < 0 || toIndex >= images.length) return;
    setImages((prev) => {
      const copy = [...prev];
      const temp = copy[fromIndex];
      copy[fromIndex] = copy[toIndex];
      copy[toIndex] = temp;
      return copy;
    });
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Quick Controls (Live Supabase Updates)
  const handleStockChange = async (id: string, delta: number) => {
    const target = products.find((p) => p.id === id);
    if (!target) return;
    const newStock = Math.max(0, target.stock + delta);
    const updated = products.map((p) => (p.id === id ? { ...p, stock: newStock } : p));
    setProducts(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event("ilmb_catalog_updated"));

    try {
      await externalSupabase.from("products").update({ stock: newStock }).eq("id", id);
    } catch (e) {
      console.warn("Could not sync stock to Supabase:", e);
    }
  };

  const handleCycleBadge = async (id: string, currentBadge?: string) => {
    const target = products.find((p) => p.id === id);
    if (!target) return;

    let nextBadge: "Best Seller" | "New" | "Low Stock" | undefined;
    if (!currentBadge) nextBadge = "Best Seller";
    else if (currentBadge === "Best Seller") nextBadge = "New";
    else if (currentBadge === "New") nextBadge = "Low Stock";
    else nextBadge = undefined;

    const updated = products.map((p) => {
      if (p.id !== id) return p;
      const clone = { ...p };
      if (nextBadge) {
        clone.badge = nextBadge;
      } else {
        delete clone.badge;
      }
      return clone;
    });

    setProducts(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event("ilmb_catalog_updated"));
    toast.success(nextBadge ? `Badge set to: "${nextBadge}"` : "Badge removed");

    try {
      await externalSupabase.from("products").update({ badge: nextBadge || null }).eq("id", id);
    } catch (e) {
      console.warn("Could not sync badge to Supabase:", e);
    }
  };

  const handleQuickPrice = async (id: string, currentPrice: number) => {
    const entered = window.prompt("Enter new price in ZAR (R):", String(currentPrice));
    if (!entered) return;
    const val = parseFloat(entered);
    if (isNaN(val) || val <= 0) {
      toast.error("Please enter a valid price");
      return;
    }

    const updated = products.map((p) => (p.id === id ? { ...p, price: val } : p));
    setProducts(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event("ilmb_catalog_updated"));
    toast.success(`Price updated to R ${val.toLocaleString()}`);

    try {
      await externalSupabase.from("products").update({ price: val }).eq("id", id);
    } catch (e) {
      console.warn("Could not sync price to Supabase:", e);
    }
  };

  // Full Save / Edit
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !price) {
      toast.error("Name and price are required");
      return;
    }

    const finalCategory =
      categoryMode === "custom" ? customCategory.trim() || "Streetwear" : category;

    const baseSlug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const newOrUpdated: Product = {
      id: editingProduct ? editingProduct.id : String(Date.now()),
      slug: editingProduct ? editingProduct.slug : `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`,
      name: name.trim(),
      price: Number(price),
      category: finalCategory,
      images,
      badge: badge || undefined,
      sizes: sizes.length > 0 ? sizes : ["One Size"],
      stock: Number(stock) || 0,
      description: description.trim(),
      createdAt: editingProduct ? editingProduct.createdAt : Date.now(),
      sold: editingProduct ? editingProduct.sold : 0,
    };

    setIsSubmitting(true);
    try {
      await externalSupabase.from("products").upsert({
        id: newOrUpdated.id,
        slug: newOrUpdated.slug,
        name: newOrUpdated.name,
        price: newOrUpdated.price,
        category: newOrUpdated.category,
        images: newOrUpdated.images,
        badge: newOrUpdated.badge || null,
        sizes: newOrUpdated.sizes,
        stock: newOrUpdated.stock,
        description: newOrUpdated.description,
        sold: newOrUpdated.sold,
      });

      const updatedList = editingProduct
        ? products.map((p) => (p.id === editingProduct.id ? newOrUpdated : p))
        : [newOrUpdated, ...products];

      setProducts(updatedList);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
      window.dispatchEvent(new Event("ilmb_catalog_updated"));

      toast.success(editingProduct ? "Changes saved to Supabase!" : "Product published to Supabase!");
      resetForm();
    } catch {
      toast.error("Could not sync with Supabase. Check your connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, prodName: string) => {
    if (!confirm(`Delete "${prodName}" from your store?`)) return;
    try {
      await externalSupabase.from("products").delete().eq("id", id);
    } catch {
      // continue
    }
    const filtered = products.filter((p) => p.id !== id);
    setProducts(filtered);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    window.dispatchEvent(new Event("ilmb_catalog_updated"));
    toast.success(`"${prodName}" deleted.`);
    if (editingProduct?.id === id) resetForm();
  };

  const handleStartEdit = (product: Product) => {
    setEditingProduct(product);
    setName(product.name);
    setPrice(String(product.price));
    if (DEFAULT_CATEGORIES.includes(product.category as never)) {
      setCategory(product.category);
      setCategoryMode("select");
    } else {
      setCustomCategory(product.category);
      setCategoryMode("custom");
    }
    setSizes(product.sizes);
    setStock(String(product.stock));
    setBadge(product.badge || "");
    setDescription(product.description);
    setImages(product.images);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setEditingProduct(null);
    setName("");
    setPrice("");
    setCategory(DEFAULT_CATEGORIES[0]);
    setCustomCategory("");
    setCategoryMode("select");
    setSizes(["S", "M", "L", "XL"]);
    setStock("20");
    setBadge("New");
    setDescription("");
    setImages([]);
    setImageUrl("");
  };

  const availableCategories = useMemo(() => {
    const set = new Set<string>(DEFAULT_CATEGORIES);
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.badge && p.badge.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchCategory = filterCategory === "All" || p.category === filterCategory;

      let matchStatus = true;
      if (statusFilter === "in_stock") matchStatus = p.stock > 0;
      else if (statusFilter === "low_stock") matchStatus = p.stock > 0 && p.stock <= 5;
      else if (statusFilter === "out_of_stock") matchStatus = p.stock === 0;
      else if (statusFilter === "best_seller") matchStatus = p.badge === "Best Seller";

      return matchSearch && matchCategory && matchStatus;
    });
  }, [products, searchQuery, filterCategory, statusFilter]);

  const stats = useMemo(() => {
    const total = products.length;
    const bestSellers = products.filter((p) => p.badge === "Best Seller").length;
    const newDrops = products.filter((p) => p.badge === "New").length;
    const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 5).length;
    const outOfStock = products.filter((p) => p.stock === 0).length;
    return { total, bestSellers, newDrops, lowStock, outOfStock };
  }, [products]);

  if (!authenticated) {
    return (
      <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 py-16">
        <div className="w-full max-w-sm rounded-3xl border border-border bg-surface p-8 shadow-2xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-center font-display text-xl font-bold uppercase tracking-tight">
            ILoveMyBlunts Admin
          </h1>
          <p className="mt-1 text-center text-xs text-muted-foreground">
            Enter your admin PIN to access store controls.
          </p>
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="••••"
              className="h-12 w-full rounded-2xl border border-border bg-background text-center text-2xl tracking-[0.5em] font-mono outline-none focus:border-primary"
              autoFocus
            />
            <Button type="submit" className="w-full h-11 text-xs font-semibold uppercase tracking-wider">
              Unlock Dashboard
            </Button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-28 pt-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Studio Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight">
                Store Control Studio
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Supabase Live
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Full control over drops, pricing, stock levels, badges, photos & categories.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadCloudCatalog()}
              disabled={isRefreshing}
              className="h-9 gap-1.5 text-xs"
              title="Refresh catalog from Supabase"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
            <Button asChild variant="outline" size="sm" className="h-9 gap-1.5 text-xs">
              <Link to="/shop" target="_blank">
                <Eye className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">View Store</span>
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="h-9 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Exit</span>
            </Button>
          </div>
        </div>

        {/* Dashboard Stats */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5 sm:gap-4">
          <div className="rounded-2xl border border-border bg-surface p-4">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-[11px] font-medium uppercase tracking-wider">Total Drops</span>
              <Package className="h-4 w-4" />
            </div>
            <p className="mt-2 text-2xl font-bold font-display">{stats.total}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Active in catalog</p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-4">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-[11px] font-medium uppercase tracking-wider">Best Sellers</span>
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold font-display text-primary">{stats.bestSellers}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Shown on homepage</p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-4">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-[11px] font-medium uppercase tracking-wider">New Drops</span>
              <Sparkles className="h-4 w-4 text-emerald-500" />
            </div>
            <p className="mt-2 text-2xl font-bold font-display text-emerald-500">{stats.newDrops}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">New arrivals tag</p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-4">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-[11px] font-medium uppercase tracking-wider">Low Stock</span>
              <AlertTriangle className="h-4 w-4 text-amber-500" />
            </div>
            <p className="mt-2 text-2xl font-bold font-display text-amber-500">{stats.lowStock}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">1 to 5 remaining</p>
          </div>

          <div className="col-span-2 sm:col-span-1 rounded-2xl border border-border bg-surface p-4">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-[11px] font-medium uppercase tracking-wider">Out of Stock</span>
              <X className="h-4 w-4 text-destructive" />
            </div>
            <p className={`mt-2 text-2xl font-bold font-display ${stats.outOfStock > 0 ? "text-destructive" : "text-muted-foreground"}`}>
              {stats.outOfStock}
            </p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Needs restocking</p>
          </div>
        </div>

        {/* Product Creator & Full Editor */}
        <form
          onSubmit={handleSaveProduct}
          className="mt-8 rounded-3xl border border-border bg-surface p-5 sm:p-7 shadow-sm space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg sm:text-xl font-bold uppercase tracking-tight">
                  {editingProduct ? `Edit Drop: "${editingProduct.name}"` : "Add New Drop"}
                </h2>
                {editingProduct && (
                  <span className="rounded bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase text-primary border border-primary/20">
                    Editing Mode
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {editingProduct
                  ? "Update product details and save changes directly to Supabase."
                  : "Publish a fresh streetwear drop to your Supabase store catalog."}
              </p>
            </div>

            {editingProduct && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={resetForm}
                className="h-8 gap-1 text-xs"
              >
                <RotateCcw className="h-3 w-3" />
                Cancel Edit
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Drop Title / Name *
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Heavyweight Gothic Boxy Tee"
                className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary transition"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Price in ZAR (R) *
              </label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 750"
                className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary transition"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Category
              </label>
              <div className="mt-1.5 space-y-2">
                <div className="flex gap-2">
                  <select
                    value={categoryMode === "select" ? category : "__custom__"}
                    onChange={(e) => {
                      if (e.target.value === "__custom__") {
                        setCategoryMode("custom");
                      } else {
                        setCategoryMode("select");
                        setCategory(e.target.value);
                      }
                    }}
                    className="h-11 flex-1 rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary transition"
                  >
                    {availableCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                    <option value="__custom__">+ Custom Category...</option>
                  </select>
                  {categoryMode === "custom" && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setCategoryMode("select")}
                      className="h-11 px-3 text-xs"
                    >
                      Presets
                    </Button>
                  )}
                </div>
                {categoryMode === "custom" && (
                  <input
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder="Enter custom category (e.g. Socks, Accessories, Denim)"
                    className="h-11 w-full rounded-xl border border-primary bg-background px-4 text-sm outline-none"
                    autoFocus
                  />
                )}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Stock Quantity (Units)
              </label>
              <input
                type="number"
                min={0}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                placeholder="20"
                className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary transition"
              />
            </div>
          </div>

          {/* Badges & Sizes */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Badge / Spotlight Tag
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {BADGES.map((b) => (
                  <button
                    type="button"
                    key={b}
                    onClick={() => setBadge(badge === b ? "" : b)}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      badge === b
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "bg-surface border border-border text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {b === "Best Seller" && "🔥 "}
                    {b === "New" && "✨ "}
                    {b === "Low Stock" && "⚠️ "}
                    {b}
                  </button>
                ))}
                {badge && (
                  <button
                    type="button"
                    onClick={() => setBadge("")}
                    className="rounded-xl border border-dashed border-border px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground"
                  >
                    Clear Badge
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Available Sizes
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {ALL_SIZES.map((sz) => (
                  <button
                    type="button"
                    key={sz}
                    onClick={() =>
                      setSizes((prev) =>
                        prev.includes(sz) ? prev.filter((s) => s !== sz) : [...prev, sz]
                      )
                    }
                    className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      sizes.includes(sz)
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-surface text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Photo Gallery Studio */}
          <div className="rounded-2xl border border-border bg-background/50 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-foreground">
                  Product Gallery ({images.length} photos)
                </label>
                <p className="text-[11px] text-muted-foreground">
                  The first photo is the cover image shown on product cards and storefront feeds.
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={imageInputMode === "file" ? "default" : "outline"}
                  onClick={() => setImageInputMode("file")}
                  className="h-8 text-xs gap-1.5"
                >
                  <Upload className="h-3.5 w-3.5" /> Attach Photos
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={imageInputMode === "url" ? "default" : "outline"}
                  onClick={() => setImageInputMode("url")}
                  className="h-8 text-xs gap-1.5"
                >
                  <LinkIcon className="h-3.5 w-3.5" /> Image Link
                </Button>
              </div>
            </div>

            {imageInputMode === "file" ? (
              <div className="mt-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFilesSelected}
                  className="block w-full text-xs text-muted-foreground file:mr-3 file:rounded-xl file:border-0 file:bg-primary file:px-4 file:py-2.5 file:text-xs file:font-semibold file:text-primary-foreground hover:file:opacity-90 transition cursor-pointer"
                />
              </div>
            ) : (
              <div className="mt-3 flex gap-2">
                <input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="h-10 flex-1 rounded-xl border border-border bg-background px-3 text-xs outline-none focus:border-primary"
                />
                <Button type="button" size="sm" onClick={handleAddImageUrl} className="h-10 text-xs">
                  Add Link
                </Button>
              </div>
            )}

            {images.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6">
                {images.map((img, idx) => (
                  <div
                    key={idx}
                    className={`group relative aspect-square overflow-hidden rounded-xl border bg-background transition ${
                      idx === 0 ? "border-primary ring-2 ring-primary/20" : "border-border"
                    }`}
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" />

                    {/* Cover Badge */}
                    {idx === 0 && (
                      <span className="absolute left-1.5 top-1.5 rounded-md bg-primary px-1.5 py-0.5 text-[9px] font-bold uppercase text-primary-foreground shadow">
                        Cover
                      </span>
                    )}

                    {/* Image Action Overlay */}
                    <div className="absolute inset-0 flex flex-col justify-between bg-black/60 p-1.5 opacity-0 transition-opacity group-hover:opacity-100">
                      <div className="flex justify-between items-center">
                        {idx !== 0 ? (
                          <button
                            type="button"
                            onClick={() => handleSetCoverImage(idx)}
                            className="rounded-md bg-white/20 p-1 text-white hover:bg-white/40 transition"
                            title="Set as cover photo"
                          >
                            <Star className="h-3 w-3" />
                          </button>
                        ) : <span />}
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="rounded-md bg-destructive/80 p-1 text-white hover:bg-destructive transition"
                          title="Remove photo"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>

                      <div className="flex justify-center gap-1">
                        {idx > 0 && (
                          <button
                            type="button"
                            onClick={() => handleMoveImage(idx, "left")}
                            className="rounded-md bg-white/20 p-1 text-white hover:bg-white/40 transition"
                            title="Move left"
                          >
                            <ChevronLeft className="h-3 w-3" />
                          </button>
                        )}
                        {idx < images.length - 1 && (
                          <button
                            type="button"
                            onClick={() => handleMoveImage(idx, "right")}
                            className="rounded-md bg-white/20 p-1 text-white hover:bg-white/40 transition"
                            title="Move right"
                          >
                            <ChevronRight className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Description & Details
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Fabric weight, gothic wordmark placement, boxy drape, wash instructions..."
              className="mt-1.5 w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-primary transition"
            />
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            size="lg"
            className="w-full h-12 text-xs font-bold uppercase tracking-wider gap-2"
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" /> Saving to Supabase...
              </>
            ) : editingProduct ? (
              <>
                <CheckCircle2 className="h-4 w-4" /> Save Changes to Supabase
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" /> Publish Drop to Supabase
              </>
            )}
          </Button>
        </form>

        {/* Catalog Control & Product List */}
        <div className="mt-12 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold uppercase tracking-tight">
                Store Catalog ({filteredProducts.length} items)
              </h2>
              <p className="text-xs text-muted-foreground">
                Quickly edit prices, cycle badges, adjust stock, or edit drops below.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search drops..."
                  className="h-9 w-48 sm:w-60 rounded-xl border border-border bg-surface pl-9 pr-3 text-xs outline-none focus:border-primary"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="h-9 rounded-xl border border-border bg-surface px-3 text-xs outline-none focus:border-primary"
              >
                <option value="all">All Status</option>
                <option value="in_stock">In Stock</option>
                <option value="low_stock">Low Stock (≤5)</option>
                <option value="out_of_stock">Out of Stock</option>
                <option value="best_seller">Best Sellers</option>
              </select>
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-border pb-3">
            <span className="text-[11px] font-semibold uppercase text-muted-foreground mr-1">
              Filter:
            </span>
            {["All", ...availableCategories].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCategory(cat)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  filterCategory === cat
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-surface border border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border bg-muted/40 uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="py-3.5 pl-6 pr-3">Drop</th>
                    <th className="px-3 py-3.5">Category</th>
                    <th className="px-3 py-3.5">Price (Click to edit)</th>
                    <th className="px-3 py-3.5">Sizes</th>
                    <th className="px-3 py-3.5 text-center">Stock (+ / -)</th>
                    <th className="px-3 py-3.5 text-center">Badge (Click to cycle)</th>
                    <th className="py-3.5 pl-3 pr-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredProducts.map((product) => {
                    const coverImage = product.images?.[0];
                    const extraCount = (product.images?.length || 0) - 1;

                    return (
                      <tr key={product.id} className="transition hover:bg-muted/15">
                        <td className="py-3.5 pl-6 pr-3">
                          <div className="flex items-center gap-3">
                            <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg border border-border bg-background">
                              {coverImage ? (
                                <img src={coverImage} alt="" className="h-full w-full object-cover" />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                                  <ImageIcon className="h-4 w-4 opacity-40" />
                                </div>
                              )}
                              {extraCount > 0 && (
                                <span className="absolute bottom-0.5 right-0.5 rounded bg-black/80 px-1 text-[8px] font-bold text-white">
                                  +{extraCount}
                                </span>
                              )}
                            </div>
                            <div>
                              <p className="font-semibold text-foreground text-sm">{product.name}</p>
                              <p className="text-[10px] text-muted-foreground">/{product.slug}</p>
                            </div>
                          </div>
                        </td>

                        <td className="px-3 py-3.5 font-medium text-muted-foreground">
                          {product.category}
                        </td>

                        <td className="px-3 py-3.5 font-bold">
                          <button
                            type="button"
                            onClick={() => handleQuickPrice(product.id, product.price)}
                            title="Click to quickly change price"
                            className="rounded px-2 py-1 font-mono hover:bg-primary/10 hover:text-primary transition"
                          >
                            R {product.price.toLocaleString()}
                          </button>
                        </td>

                        <td className="px-3 py-3.5 text-[11px] text-muted-foreground">
                          {product.sizes?.join(", ") || "One Size"}
                        </td>

                        {/* Stock Adjustment Stepper */}
                        <td className="px-3 py-3.5 text-center">
                          <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-2.5 py-1">
                            <button
                              type="button"
                              onClick={() => handleStockChange(product.id, -1)}
                              className="h-5 w-5 rounded text-center font-bold text-muted-foreground hover:bg-muted hover:text-foreground transition"
                              title="Decrease stock (-1)"
                            >
                              -
                            </button>
                            <span
                              className={`min-w-6 text-center font-bold font-mono ${
                                product.stock === 0
                                  ? "text-destructive"
                                  : product.stock <= 5
                                  ? "text-amber-500"
                                  : "text-foreground"
                              }`}
                            >
                              {product.stock}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleStockChange(product.id, 1)}
                              className="h-5 w-5 rounded text-center font-bold text-muted-foreground hover:bg-muted hover:text-foreground transition"
                              title="Increase stock (+1)"
                            >
                              +
                            </button>
                          </div>
                        </td>

                        {/* Badge Toggle */}
                        <td className="px-3 py-3.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleCycleBadge(product.id, product.badge)}
                            title="Click to cycle: Best Seller -> New -> Low Stock -> None"
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${
                              product.badge === "Best Seller"
                                ? "bg-primary text-primary-foreground shadow-sm"
                                : product.badge === "New"
                                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                                : product.badge === "Low Stock"
                                ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30"
                                : "border border-dashed border-border text-muted-foreground hover:border-primary hover:text-primary"
                            }`}
                          >
                            {product.badge === "Best Seller" && <TrendingUp className="h-2.5 w-2.5" />}
                            {product.badge === "New" && <Sparkles className="h-2.5 w-2.5" />}
                            {product.badge === "Low Stock" && <AlertTriangle className="h-2.5 w-2.5" />}
                            {product.badge || "+ Add Badge"}
                          </button>
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 pl-3 pr-6 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              asChild
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                              title="View drop on storefront"
                            >
                              <Link to="/product/$slug" params={{ slug: product.slug }} target="_blank">
                                <Eye className="h-3.5 w-3.5" />
                              </Link>
                            </Button>

                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleStartEdit(product)}
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                              title="Edit product details"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>

                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(product.id, product.name)}
                              className="h-8 w-8 text-destructive hover:bg-destructive/10"
                              title="Delete drop"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-3">
            {filteredProducts.map((p) => {
              const coverImage = p.images?.[0];
              return (
                <div
                  key={p.id}
                  className="rounded-2xl border border-border bg-surface p-4 space-y-3 shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl border border-border bg-background">
                      {coverImage ? (
                        <img src={coverImage} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                          <ImageIcon className="h-4 w-4 opacity-40" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <p className="font-semibold text-sm truncate">{p.name}</p>
                        <button
                          type="button"
                          onClick={() => handleCycleBadge(p.id, p.badge)}
                          className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                            p.badge === "Best Seller"
                              ? "bg-primary text-primary-foreground"
                              : p.badge === "New"
                              ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/30"
                              : p.badge === "Low Stock"
                              ? "bg-amber-500/10 text-amber-600 border border-amber-500/30"
                              : "border border-dashed border-border text-muted-foreground"
                          }`}
                        >
                          {p.badge || "+ Badge"}
                        </button>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {p.category} · Sizes: {p.sizes?.join(", ")}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleQuickPrice(p.id, p.price)}
                        className="font-bold text-sm text-primary font-mono mt-1 hover:underline inline-block"
                        title="Click to edit price"
                      >
                        R {p.price.toLocaleString()}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                    <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-2.5 py-1">
                      <span className="text-[10px] text-muted-foreground uppercase font-semibold mr-1">
                        Stock:
                      </span>
                      <button
                        type="button"
                        onClick={() => handleStockChange(p.id, -1)}
                        className="h-5 w-5 font-bold text-muted-foreground hover:text-foreground"
                      >
                        -
                      </button>
                      <span
                        className={`min-w-5 text-center font-bold font-mono text-xs ${
                          p.stock === 0 ? "text-destructive" : p.stock <= 5 ? "text-amber-500" : ""
                        }`}
                      >
                        {p.stock}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleStockChange(p.id, 1)}
                        className="h-5 w-5 font-bold text-muted-foreground hover:text-foreground"
                      >
                        +
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <Button asChild variant="ghost" size="sm" className="h-8 px-2 text-xs">
                        <Link to="/product/$slug" params={{ slug: p.slug }} target="_blank">
                          <Eye className="h-3.5 w-3.5 mr-1" /> View
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleStartEdit(p)}
                        className="h-8 px-2 text-xs"
                      >
                        <Pencil className="h-3.5 w-3.5 mr-1" /> Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(p.id, p.name)}
                        className="h-8 w-8 text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredProducts.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
              <Package className="mx-auto h-8 w-8 opacity-40 mb-2" />
              <p className="text-sm font-semibold">No products found</p>
              <p className="text-xs mt-1">Try adjusting your search filter or category selection.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}



                     


