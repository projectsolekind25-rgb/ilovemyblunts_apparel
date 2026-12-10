import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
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
  Star,
  Tag,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  CATALOG_STORAGE_KEY,
  DEFAULT_CATEGORIES,
  products as defaultProducts,
  type Product,
} from "@/data/products";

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

  // Category State (Select existing OR type custom)
  const [categoryMode, setCategoryMode] = useState<"select" | "custom">("select");
  const [formCategory, setFormCategory] = useState<string>("Tracksuits");
  const [customCategory, setCustomCategory] = useState<string>("");

  const [formBadge, setFormBadge] = useState<"New" | "Best Seller" | "Low Stock" | "">("");
  const [formSizes, setFormSizes] = useState<string[]>(["M", "L", "XL"]);
  const [formStock, setFormStock] = useState("20");
  const [formDescription, setFormDescription] = useState("");

  // Multi-Image State
  const [formImages, setFormImages] = useState<string[]>([]);
  const [imageInputMode, setImageInputMode] = useState<"file" | "url">("file");
  const [urlInput, setUrlInput] = useState("");
  const [isProcessingImages, setIsProcessingImages] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Compute all available categories from defaults + existing items
  const availableCategories = useMemo(() => {
    const set = new Set<string>(DEFAULT_CATEGORIES);
    products.forEach((p) => {
      if (p.category && p.category.trim()) {
        set.add(p.category.trim());
      }
    });
    return Array.from(set);
  }, [products]);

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

  // Save changes to localStorage and notify the whole store
  const saveCatalog = (updated: Product[]) => {
    setProducts(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event("ilmb_catalog_updated"));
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

  // Handle local file selection (supports multiple files at once)
  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsProcessingImages(true);
    const validFiles = Array.from(files).filter((file) => file.type.startsWith("image/"));

    if (validFiles.length === 0) {
      toast.error("Please select valid image files (JPG, PNG, WEBP).");
      setIsProcessingImages(false);
      return;
    }

    try {
      const compressedList = await Promise.all(
        validFiles.map((file) => compressAndReadImage(file)),
      );
      setFormImages((prev) => [...prev, ...compressedList]);
      toast.success(`Added ${compressedList.length} image${compressedList.length > 1 ? "s" : ""}.`);
    } catch {
      toast.error("Error optimizing one or more photos. Please try again.");
    } finally {
      setIsProcessingImages(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // Add an image from direct URL
  const handleAddUrlImage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) {
      toast.error("Please enter a valid image link.");
      return;
    }
    setFormImages((prev) => [...prev, trimmed]);
    setUrlInput("");
    toast.success("Image link added.");
  };

  // Remove a specific image
  const removeImage = (indexToRemove: number) => {
    setFormImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  // Set an image as the cover (moves it to index 0)
  const makeCoverImage = (index: number) => {
    if (index === 0) return;
    setFormImages((prev) => {
      const copy = [...prev];
      const [chosen] = copy.splice(index, 1);
      if (chosen) copy.unshift(chosen);
      return copy;
    });
    toast.success("Cover image updated.");
  };

  // Move an image position left/right
  const moveImage = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= formImages.length) return;
    setFormImages((prev) => {
      const copy = [...prev];
      const item = copy[index];
      const targetItem = copy[target];
      if (item && targetItem) {
        copy[index] = targetItem;
        copy[target] = item;
      }
      return copy;
    });
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formPrice.trim()) {
      toast.error("Please fill in both product name and price.");
      return;
    }

    const priceNum = parseFloat(formPrice.replace(/[^0-9.]/g, ""));
    if (isNaN(priceNum) || priceNum <= 0) {
      toast.error("Please enter a valid price in ZAR.");
      return;
    }

    // Determine final category
    const finalCategory =
      categoryMode === "custom"
        ? customCategory.trim()
        : formCategory.trim();

    if (!finalCategory) {
      toast.error("Please select or enter a category.");
      return;
    }

    const stockNum = parseInt(formStock, 10) || 0;
    const slug = formName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");

    const newProduct: Product = {
      id: `prod_${Date.now()}`,
      slug: slug || `product-${Date.now()}`,
      name: formName.trim(),
      price: priceNum,
      category: finalCategory,
      ...(formBadge ? { badge: formBadge } : {}),
      sizes: formSizes.length > 0 ? formSizes : ["M"],
      stock: stockNum,
      description:
        formDescription.trim() ||
        `Crafted with premium materials. Designed in Durban for everyday comfort and presence.`,
      images: formImages,
      createdAt: Date.now(),
      sold: 0,
    };

    const updated = [newProduct, ...products];
    saveCatalog(updated);
    toast.success(`"${newProduct.name}" published to storefront!`);

    // Reset Form
    setFormName("");
    setFormPrice("");
    setFormDescription("");
    setFormImages([]);
    setUrlInput("");
    setCustomCategory("");
    setCategoryMode("select");
    if (fileInputRef.current) fileInputRef.current.value = "";
    setFormStock("20");
    setFormBadge("");
    setIsAdding(false);
  };

  const handleDeleteProduct = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete "${name}"?`)) {
      const updated = products.filter((p) => p.id !== id);
      saveCatalog(updated);
      toast.info(`"${name}" removed from catalog.`);
    }
  };

  const handleStockChange = (id: string, delta: number) => {
    const updated = products.map((p) => {
      if (p.id === id) {
        const next = Math.max(0, p.stock + delta);
        return { ...p, stock: next };
      }
      return p;
    });
    saveCatalog(updated);
  };

  const handleQuickPrice = (id: string, currentPrice: number) => {
    const next = prompt("Enter new price in ZAR:", currentPrice.toString());
    if (next !== null) {
      const parsed = parseFloat(next);
      if (!isNaN(parsed) && parsed > 0) {
        const updated = products.map((p) => (p.id === id ? { ...p, price: parsed } : p));
        saveCatalog(updated);
        toast.success("Price updated.");
      }
    }
  };

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase());
      const matchesCat = filterCategory === "All" || p.category === filterCategory;
      return matchesSearch && matchesCat;
    });
  }, [products, search, filterCategory]);

  // If NOT authenticated, show PIN Lock Screen
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-[85vh] items-center justify-center px-5 pt-20">
        <div className="w-full max-w-sm rounded-2xl border border-border bg-surface p-8 shadow-xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="display-xl mt-5 text-center text-2xl">Admin Access</h1>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            Enter your 4-digit PIN to manage products, prices, and stock.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <input
                type="password"
                maxLength={4}
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError(false);
                }}
                placeholder="Enter PIN (3838)"
                autoFocus
                className={`h-12 w-full rounded-xl border bg-background px-4 text-center text-2xl tracking-[0.5em] outline-none transition-all ${
                  pinError
                    ? "border-destructive text-destructive focus:ring-1 focus:ring-destructive"
                    : "border-border focus:border-primary"
                }`}
              />
            </div>

            <Button type="submit" size="lg" className="w-full">
              <KeyRound className="mr-2 h-4 w-4" /> Unlock Dashboard
            </Button>

            <div className="pt-2 text-center">
              <Link
                to="/"
                className="text-xs uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground"
              >
                Return to Store
              </Link>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Authenticated Admin View
  return (
    <div className="mx-auto max-w-[1600px] px-5 pb-24 pt-28 sm:px-8 sm:pt-36 lg:px-10">
      {/* Top Header */}
      <div className="flex flex-col gap-4 border-b border-border pb-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <p className="eyebrow text-primary">Store Control</p>
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold text-primary">
              PIN: 3838
            </span>
          </div>
          <h1 className="display-xl mt-2 text-3xl sm:text-5xl">Product Management</h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={() => setIsAdding(!isAdding)}
            className="gap-2 shadow-md"
            variant={isAdding ? "outline" : "default"}
          >
            {isAdding ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {isAdding ? "Close Form" : "Add New Product"}
          </Button>

          <Button variant="outline" onClick={handleLogout} className="gap-2">
            <LogOut className="h-4 w-4" /> Lock
          </Button>

          <Button asChild variant="ghost" size="icon" aria-label="View live site">
            <Link to="/shop">
              <Eye className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Add Product Drawer / Panel */}
      {isAdding && (
        <div className="mt-8 rounded-2xl border border-primary/30 bg-surface p-6 shadow-xl sm:p-8">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <h2 className="text-base font-semibold">Add New Drop</h2>
            </div>
            <button
              onClick={() => setIsAdding(false)}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleCreateProduct} className="mt-6 grid gap-8 lg:grid-cols-2">
            {/* Left Column: Product Information */}
            <div className="space-y-4">
              <div>
                <label className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Vintage Wash Boxy Tee"
                  className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                    Price (ZAR) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    placeholder="e.g. 850"
                    className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                    Stock Units
                  </label>
                  <input
                    type="number"
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value)}
                    placeholder="20"
                    className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary"
                  />
                </div>
              </div>

              {/* Category Control with Custom Category Option */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                    Category *
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setCategoryMode(categoryMode === "select" ? "custom" : "select")
                    }
                    className="text-[10px] font-semibold uppercase tracking-wider text-primary hover:underline"
                  >
                    {categoryMode === "select" ? "+ New Category" : "Choose Existing"}
                  </button>
                </div>

                {categoryMode === "select" ? (
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-3 text-xs uppercase tracking-[0.1em] outline-none focus:border-primary"
                  >
                    {availableCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="mt-1.5 flex items-center gap-2">
                    <input
                      type="text"
                      autoFocus
                      required
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value)}
                      placeholder="e.g. Socks, Hoodies, Accessories..."
                      className="h-11 w-full rounded-xl border border-primary bg-background px-4 text-sm outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  Highlight Badge
                </label>
                <select
                  value={formBadge}
                  onChange={(e) =>
                    setFormBadge(e.target.value as "New" | "Best Seller" | "Low Stock" | "")
                  }
                  className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-3 text-xs uppercase tracking-[0.1em] outline-none focus:border-primary"
                >
                  <option value="">None</option>
                  {BADGES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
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
                        className={`h-9 min-w-10 rounded-lg border px-3 text-xs font-semibold transition-all ${
                          selected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background text-muted-foreground hover:border-foreground/40"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Drop details, cut, fit and material..."
                  className="mt-1.5 w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-primary"
                />
              </div>
            </div>

            {/* Right Column: Multi-Image Manager */}
            <div className="flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <label className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                      Product Images
                    </label>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                      {formImages.length} added
                    </span>
                  </div>

                  {/* Mode Toggle Switch */}
                  <div className="flex rounded-lg border border-border bg-background p-0.5">
                    <button
                      type="button"
                      onClick={() => setImageInputMode("file")}
                      className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                        imageInputMode === "file"
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Camera className="h-3 w-3" /> Upload Files
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageInputMode("url")}
                      className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                        imageInputMode === "url"
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <LinkIcon className="h-3 w-3" /> Add Link
                    </button>
                  </div>
                </div>

                {/* Upload Multiple Files */}
                {imageInputMode === "file" && (
                  <div className="mt-2 space-y-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleFilesSelected}
                      className="hidden"
                      id="product-photos-upload"
                    />
                    <label
                      htmlFor="product-photos-upload"
                      className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-border bg-background p-5 text-center text-xs text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
                    >
                      <Upload className="h-5 w-5 text-primary" />
                      <span className="font-medium text-foreground">
                        {isProcessingImages
                          ? "Optimizing photos..."
                          : "Choose photos from gallery or camera"}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        Select one or multiple photos (JPG, PNG, WEBP)
                      </span>
                    </label>
                  </div>
                )}

                {/* Add Direct Link */}
                {imageInputMode === "url" && (
                  <div className="mt-2 flex gap-2">
                    <input
                      type="url"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddUrlImage();
                        }
                      }}
                      placeholder="Paste image URL (e.g. https://...)"
                      className="h-11 flex-1 rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary"
                    />
                    <Button type="button" onClick={() => handleAddUrlImage()} className="h-11 px-4">
                      Add
                    </Button>
                  </div>
                )}

                {/* Gallery List Preview */}
                <div className="mt-4 space-y-3">
                  {formImages.length > 0 ? (
                    <div>
                      <div className="mb-2 flex items-center justify-between text-[10px] uppercase tracking-wider text-muted-foreground">
                        <span>Reorder or set cover photo</span>
                        <button
                          type="button"
                          onClick={() => setFormImages([])}
                          className="text-destructive hover:underline"
                        >
                          Clear all
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {formImages.map((img, index) => {
                          const isCover = index === 0;
                          return (
                            <div
                              key={`${img.slice(0, 30)}-${index}`}
                              className={`group relative aspect-[3/4] overflow-hidden rounded-xl border bg-background transition-all ${
                                isCover
                                  ? "border-primary ring-2 ring-primary/40"
                                  : "border-border hover:border-foreground/40"
                              }`}
                            >
                              <img
                                src={img}
                                alt={`Product view ${index + 1}`}
                                className="h-full w-full object-cover"
                              />

                              {/* Cover Badge */}
                              <div className="absolute left-2 top-2 z-10">
                                {isCover ? (
                                  <span className="flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-primary-foreground shadow-md">
                                    <Star className="h-2.5 w-2.5 fill-current" /> Cover
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => makeCoverImage(index)}
                                    className="rounded-full bg-background/80 px-2 py-0.5 text-[9px] font-medium text-foreground opacity-0 backdrop-blur transition-opacity group-hover:opacity-100 hover:bg-background"
                                  >
                                    Set cover
                                  </button>
                                )}
                              </div>

                              {/* Controls Overlay */}
                              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/80 via-black/40 to-transparent p-2 text-white">
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    disabled={index === 0}
                                    onClick={() => moveImage(index, -1)}
                                    className="flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white disabled:opacity-30 hover:bg-black"
                                    title="Move left"
                                  >
                                    <ChevronLeft className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={index === formImages.length - 1}
                                    onClick={() => moveImage(index, 1)}
                                    className="flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white disabled:opacity-30 hover:bg-black"
                                    title="Move right"
                                  >
                                    <ChevronRight className="h-3 w-3" />
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => removeImage(index)}
                                  className="flex h-6 w-6 items-center justify-center rounded-full bg-destructive/80 text-white hover:bg-destructive"
                                  title="Remove image"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background p-6 text-center text-muted-foreground">
                      <ImageIcon className="h-8 w-8 stroke-1 text-muted-foreground/60" />
                      <p className="mt-2 text-xs font-medium text-foreground">
                        No product photos attached yet
                      </p>
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        Add one or multiple photos — the first photo is used as the main storefront cover.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsAdding(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="lg" className="gap-2">
                  <Check className="h-4 w-4" /> Save & Publish Drop
                </Button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Catalog Filters & Search */}
      <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search products by name or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 w-full rounded-full border border-border bg-background pl-10 pr-4 text-xs outline-none focus:border-primary"
          />
        </div>

        {/* Dynamic Category Filter Tabs (automatically includes custom categories like Socks) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {["All", ...availableCategories].map((category) => (
            <button
              key={category}
              onClick={() => setFilterCategory(category)}
              className={`h-8 shrink-0 rounded-full border px-3 text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                filterCategory === category
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Product List Table / Grid */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="border-b border-border bg-muted/20 px-6 py-3.5">
          <div className="grid grid-cols-[auto_1fr_auto] items-center gap-4 text-[10px] uppercase tracking-[0.14em] text-muted-foreground sm:grid-cols-[auto_2fr_1fr_1fr_auto]">
            <span>Photos</span>
            <span>Product</span>
            <span className="hidden sm:inline">Price</span>
            <span className="hidden sm:inline">Stock</span>
            <span className="text-right">Actions</span>
          </div>
        </div>

        <div className="divide-y divide-border">
          {filtered.map((item) => {
            const hasImages = item.images && item.images.length > 0;
            const coverImage = hasImages ? item.images[0] : "";
            const extraCount = hasImages && item.images.length > 1 ? item.images.length - 1 : 0;

            return (
              <div
                key={item.id}
                className="grid grid-cols-[auto_1fr_auto] items-center gap-4 p-4 transition-colors hover:bg-muted/10 sm:grid-cols-[auto_2fr_1fr_1fr_auto] sm:p-6"
              >
                {/* Thumbnail + Photo count badge */}
                <div className="relative h-14 w-14 overflow-hidden rounded-xl border border-border bg-background sm:h-16 sm:w-16">
                  {coverImage ? (
                    <img
                      src={coverImage}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-muted-foreground/40">
                      <Package className="h-6 w-6" />
                    </div>
                  )}
                  {extraCount > 0 && (
                    <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1 py-0.2 text-[9px] font-semibold text-white">
                      +{extraCount}
                    </span>
                  )}
                </div>

                {/* Name, Category & Badge */}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold">{item.name}</h3>
                    {item.badge && (
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-primary">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">{item.category}</span> · Sizes:{" "}
                    {item.sizes.join(", ")} · {item.images.length} photo{item.images.length !== 1 ? "s" : ""}
                  </p>
                  <p className="mt-1 block text-xs font-semibold sm:hidden">R {item.price}</p>
                </div>

                {/* Price (ZAR) */}
                <div className="hidden sm:block">
                  <button
                    onClick={() => handleQuickPrice(item.id, item.price)}
                    className="group flex items-center gap-1.5 text-sm font-semibold hover:text-primary"
                    title="Click to edit price"
                  >
                    <span>R {item.price}</span>
                    <span className="text-[10px] text-muted-foreground opacity-0 group-hover:opacity-100">
                      Edit
                    </span>
                  </button>
                </div>

                {/* Stock Controls */}
                <div className="hidden items-center gap-2 sm:flex">
                  <button
                    onClick={() => handleStockChange(item.id, -1)}
                    disabled={item.stock <= 0}
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-border hover:bg-background disabled:opacity-40"
                  >
                    -
                  </button>
                  <span
                    className={`min-w-8 text-center text-xs font-semibold ${
                      item.stock === 0 ? "text-destructive" : ""
                    }`}
                  >
                    {item.stock}
                  </span>
                  <button
                    onClick={() => handleStockChange(item.id, 1)}
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-border hover:bg-background"
                  >
                    +
                  </button>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-2">
                  <Button asChild size="sm" variant="ghost" className="h-8 px-2 text-xs">
                    <Link to="/product/$slug" params={{ slug: item.slug }}>
                      <Eye className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDeleteProduct(item.id, item.name)}
                    className="h-8 px-2 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="py-16 text-center text-sm text-muted-foreground">
              No products found matching your filter.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


