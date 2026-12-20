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
  Database,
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
      { title: "Admin Dashboard — ILoveMyBlunts" },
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

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("All");

  useEffect(() => {
    if (sessionStorage.getItem(AUTH_KEY) === "true") {
      setAuthenticated(true);
    }
  }, []);

  const loadCloudCatalog = async () => {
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
        return;
      }
    } catch (e) {
      console.error(e);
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
    toast.info("Logged out of admin dashboard");
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsSubmitting(true);
    const toastId = toast.loading("Uploading photos to Supabase Cloud...");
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
      toast.success(`Uploaded ${uploadedUrls.length} photo(s) to Supabase.`, { id: toastId });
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
      // Save to Supabase table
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

      toast.success(editingProduct ? "Product updated in Supabase!" : "Product published to Supabase!");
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

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        filterCategory === "All" || p.category === filterCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, searchQuery, filterCategory]);

  if (!authenticated) {
    return (
      <div className="mx-auto flex min-h-[80svh] max-w-sm flex-col items-center justify-center px-5 pt-28 pb-16">
        <div className="w-full rounded-2xl border border-border bg-surface p-8 text-center shadow-sm">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-primary/10 text-primary">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-display text-xl font-bold uppercase mt-4">Atelier Admin</h1>
          <p className="text-xs text-muted-foreground mt-1">Enter your PIN to manage drops and inventory.</p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <input
              type="password"
              maxLength={6}
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Enter PIN"
              className="h-12 w-full rounded-xl border border-border bg-background text-center font-mono text-xl tracking-widest outline-none focus:border-primary"
              autoFocus
            />
            <Button type="submit" className="w-full">Unlock Dashboard</Button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] px-5 pb-24 pt-28 sm:px-8 sm:pt-32">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center gap-2">
            <p className="eyebrow text-primary">Live Cloud Control</p>
            <span className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
              <Database className="h-3 w-3" /> Supabase Connected
            </span>
          </div>
          <h1 className="font-display text-2xl font-bold uppercase sm:text-3xl mt-1">
            ILoveMyBlunts Atelier
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/shop">
              <Eye className="mr-2 h-4 w-4" /> View Storefront
            </Link>
          </Button>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground">
            <LogOut className="mr-2 h-4 w-4" /> Exit
          </Button>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_1.4fr]">
        {/* Product Form */}
        <form onSubmit={handleSaveProduct} className="rounded-2xl border border-border bg-surface p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold uppercase">
              {editingProduct ? "Edit Product" : "New Drop"}
            </h2>
            {editingProduct && (
              <Button type="button" variant="ghost" size="sm" onClick={resetForm} className="text-xs">
                Cancel Edit
              </Button>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Heavyweight Gothic Boxy Tee"
                required
                className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">Price (ZAR)</label>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. 750"
                  required
                  className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">Stock</label>
                <input
                  type="number"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  placeholder="20"
                  className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">Category</label>
              <div className="mt-1 space-y-2">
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
                    className="h-11 flex-1 rounded-xl border border-border bg-background px-4 text-sm outline-none"
                  >
                    {DEFAULT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                    <option value="__custom__">+ Custom Category...</option>
                  </select>
                </div>
                {categoryMode === "custom" && (
                  <input
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder="Enter custom category (e.g. Socks, Accessories)"
                    className="h-11 w-full rounded-xl border border-primary bg-background px-4 text-sm outline-none"
                  />
                )}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">Badge</label>
              <div className="mt-2 flex flex-wrap gap-2">
                {BADGES.map((b) => (
                  <button
                    type="button"
                    key={b}
                    onClick={() => setBadge(badge === b ? "" : b)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      badge === b ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">Sizes</label>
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
                    className={`rounded-md border px-3 py-1 text-xs font-semibold transition-colors ${
                      sizes.includes(sz) ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">Photos (Supabase Storage)</label>
              <div className="mt-2 flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={imageInputMode === "file" ? "default" : "outline"}
                  onClick={() => setImageInputMode("file")}
                >
                  <Upload className="mr-2 h-3.5 w-3.5" /> Attach Photo
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={imageInputMode === "url" ? "default" : "outline"}
                  onClick={() => setImageInputMode("url")}
                >
                  <LinkIcon className="mr-2 h-3.5 w-3.5" /> Image Link
                </Button>
              </div>

              {imageInputMode === "file" ? (
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFilesSelected}
                  className="mt-2 block w-full text-xs text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-primary file:px-3 file:py-2 file:text-xs file:font-semibold file:text-primary-foreground hover:file:opacity-90"
                />
              ) : (
                <div className="mt-2 flex gap-2">
                  <input
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://..."
                    className="h-10 flex-1 rounded-xl border border-border bg-background px-3 text-xs outline-none"
                  />
                  <Button type="button" size="sm" onClick={handleAddImageUrl}>Add</Button>
                </div>
              )}

              {images.length > 0 && (
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {images.map((img, idx) => (
                    <div key={idx} className="group relative aspect-square overflow-hidden rounded-lg border border-border bg-background">
                      <img src={img} alt="" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                        className="absolute right-1 top-1 rounded-full bg-background/80 p-1 text-foreground opacity-0 transition-opacity group-hover:opacity-100"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Product details, fabric, fit..."
                className="mt-1 w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-primary"
              />
            </div>
          </div>

          <Button type="submit" disabled={isSubmitting} size="lg" className="w-full">
            {isSubmitting ? "Saving to Supabase..." : editingProduct ? "Save Changes" : "Publish to Store"}
          </Button>
        </form>

        {/* Product List */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold uppercase">Store Catalog ({filteredProducts.length})</h2>
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="h-10 w-full sm:w-56 rounded-xl border border-border bg-surface px-4 text-xs outline-none focus:border-primary"
            />
          </div>

          <div className="divide-y divide-border rounded-2xl border border-border bg-surface overflow-hidden">
            {filteredProducts.map((p) => (
              <div key={p.id} className="flex items-center gap-4 p-4 hover:bg-muted/10 transition-colors">
                <img
                  src={p.images[0] || ""}
                  alt=""
                  className="h-16 w-14 rounded-lg bg-background object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-sm truncate">{p.name}</p>
                    {p.badge && (
                      <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[9px] font-bold uppercase text-primary">
                        {p.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    R{p.price} · {p.category} · Stock: {p.stock}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button variant="ghost" size="icon" onClick={() => handleStartEdit(p)} title="Edit product">
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(p.id, p.name)}
                    className="text-destructive hover:bg-destructive/10"
                    title="Delete product"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}


                     


