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
  HardDrive,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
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
const BADGES: ("New" | "Best Seller" | "Low Stock")[] = [
  "New",
  "Best Seller",
  "Low Stock",
];

// Optimized compression: 720px max width and 0.68 quality
// Reduces photo base64 size by ~90% (from ~500KB down to ~35KB)
function compressAndReadImage(
  file: File,
  maxWidth = 720,
  quality = 0.68,
): Promise<string> {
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

function getStorageUsage(): { usedMB: string; percentage: number } {
  if (typeof window === "undefined") return { usedMB: "0.00", percentage: 0 };
  try {
    let totalChars = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key) {
        totalChars += (localStorage.getItem(key)?.length || 0);
      }
    }
    // UTF-16 strings take ~2 bytes per char
    const bytes = totalChars * 2;
    const mb = bytes / (1024 * 1024);
    const maxMb = 5.0; // Standard browser limit
    const pct = Math.min(100, Math.round((mb / maxMb) * 100));
    return {
      usedMB: mb.toFixed(2),
      percentage: pct,
    };
  } catch {
    return { usedMB: "0.00", percentage: 0 };
  }
}

function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("All");
  const [storageUsage, setStorageUsage] = useState({ usedMB: "0.00", percentage: 0 });

  // Form Panel State (Adding or Editing)
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [formName, setFormName] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [formStock, setFormStock] = useState("20");

  // Category State
  const [categoryMode, setCategoryMode] = useState<"select" | "custom">("select");
  const [formCategory, setFormCategory] = useState<string>("Tracksuits");
  const [customCategory, setCustomCategory] = useState<string>("");

  const [formBadge, setFormBadge] = useState<
    "New" | "Best Seller" | "Low Stock" | ""
  >("");
  const [formSizes, setFormSizes] = useState<string[]>(["M", "L", "XL"]);
  const [formDescription, setFormDescription] = useState("");

  // Multi-Image State
  const [formImages, setFormImages] = useState<string[]>([]);
  const [imageInputMode, setImageInputMode] = useState<"file" | "url">("file");
  const [urlInput, setUrlInput] = useState("");
  const [isProcessingImages, setIsProcessingImages] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLDivElement>(null);

  const availableCategories = useMemo(() => {
    const set = new Set<string>(DEFAULT_CATEGORIES);
    products.forEach((p) => {
      if (p.category && p.category.trim()) {
        set.add(p.category.trim());
      }
    });
    return Array.from(set);
  }, [products]);

  const updateUsage = () => {
    setStorageUsage(getStorageUsage());
  };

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
      updateUsage();
    }
  }, []);

  const saveCatalog = (updated: Product[]): boolean => {
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        window.dispatchEvent(new Event("ilmb_catalog_updated"));
      }
      setProducts(updated);
      updateUsage();
      return true;
    } catch (err: unknown) {
      console.error("Storage error:", err);
      toast.error(
        "Browser storage limit reached (~5MB)! Please delete 1 or 2 test items or use image URLs.",
        { duration: 8000 },
      );
      return false;
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === ADMIN_PIN) {
      sessionStorage.setItem(AUTH_KEY, "true");
      setIsAuthenticated(true);
      setPinError(false);
      updateUsage();
      toast.success("Welcome back, Simphiwe.");
    } else {
      setPinError(true);
      toast.error("Incorrect PIN. Please try again.");
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(AUTH_KEY);
    setIsAuthenticated(false);
    setPinInput("");
    toast.info("Logged out of Admin.");
  };

  const resetForm = () => {
    setEditingProduct(null);
    setFormName("");
    setFormPrice("");
    setFormStock("20");
    setFormBadge("");
    setFormSizes(["M", "L", "XL"]);
    setFormDescription("");
    setFormImages([]);
    setUrlInput("");
    setCategoryMode("select");
    setFormCategory("Tracksuits");
    setCustomCategory("");
    setIsFormOpen(false);
  };

  const handleStartAdd = () => {
    resetForm();
    setIsFormOpen(true);
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  const handleStartEdit = (product: Product) => {
    setEditingProduct(product);
    setFormName(product.name);
    setFormPrice(String(product.price));
    setFormStock(String(product.stock));
    setFormBadge(product.badge || "");
    setFormSizes(product.sizes || ["One Size"]);
    setFormDescription(product.description || "");
    setFormImages(product.images || []);

    if (DEFAULT_CATEGORIES.includes(product.category as (typeof DEFAULT_CATEGORIES)[number])) {
      setCategoryMode("select");
      setFormCategory(product.category);
      setCustomCategory("");
    } else {
      setCategoryMode("custom");
      setCustomCategory(product.category);
    }

    setIsFormOpen(true);
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  // Image Upload Handlers
  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsProcessingImages(true);
    try {
      const validFiles = Array.from(files).filter((file) =>
        file.type.startsWith("image/"),
      );
      if (validFiles.length === 0) {
        toast.error("Please select valid image files.");
        return;
      }

      const compressedBase64List = await Promise.all(
        validFiles.map((file) => compressAndReadImage(file, 720, 0.68)),
      );

      setFormImages((prev) => [...prev, ...compressedBase64List]);
      toast.success(
        `Added ${compressedBase64List.length} photo${compressedBase64List.length > 1 ? "s" : ""} (compressed).`,
      );
    } catch (err) {
      console.error(err);
      toast.error("Failed to read image files.");
    } finally {
      setIsProcessingImages(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleAddUrlImage = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://") && !trimmed.startsWith("/")) {
      toast.error("Please enter a valid URL (starting with https:// or /).");
      return;
    }
    setFormImages((prev) => [...prev, trimmed]);
    setUrlInput("");
    toast.success("Image URL added (takes 0 KB storage).");
  };

  const removeImage = (indexToRemove: number) => {
    setFormImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const makeCoverImage = (indexToCover: number) => {
    if (indexToCover === 0) return;
    setFormImages((prev) => {
      const target = prev[indexToCover];
      if (!target) return prev;
      const rest = prev.filter((_, idx) => idx !== indexToCover);
      return [target, ...rest];
    });
    toast.success("Set as main cover photo.");
  };

  const moveImage = (index: number, direction: "left" | "right") => {
    const targetIndex = direction === "left" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= formImages.length) return;
    setFormImages((prev) => {
      const updated = [...prev];
      const temp = updated[index];
      const swapWith = updated[targetIndex];
      if (temp !== undefined && swapWith !== undefined) {
        updated[index] = swapWith;
        updated[targetIndex] = temp;
      }
      return updated;
    });
  };

  const toggleSize = (size: string) => {
    if (formSizes.includes(size)) {
      setFormSizes(formSizes.filter((s) => s !== size));
    } else {
      setFormSizes([...formSizes, size]);
    }
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      toast.error("Please enter a product name.");
      return;
    }
    const priceNum = parseFloat(formPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      toast.error("Please enter a valid price in Rands.");
      return;
    }

    const finalCategory =
      categoryMode === "custom" ? customCategory.trim() : formCategory;

    if (!finalCategory) {
      toast.error("Please select or enter a category.");
      return;
    }

    const stockNum = parseInt(formStock, 10) || 0;
    const slug =
      editingProduct?.slug ||
      formName
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");

    if (editingProduct) {
      const updatedList = products.map((item) => {
        if (item.id !== editingProduct.id) return item;
        return {
          ...item,
          name: formName.trim(),
          price: priceNum,
          category: finalCategory,
          ...(formBadge ? { badge: formBadge } : {}),
          sizes: formSizes.length > 0 ? formSizes : ["One Size"],
          stock: stockNum,
          description:
            formDescription.trim() ||
            `Crafted with premium materials. Designed in Durban for everyday comfort and presence.`,
          images: formImages,
        };
      });

      const ok = saveCatalog(updatedList);
      if (ok) {
        toast.success(`"${formName.trim()}" updated successfully!`);
        resetForm();
      }
    } else {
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

      const ok = saveCatalog([newProduct, ...products]);
      if (ok) {
        toast.success(`"${newProduct.name}" published to storefront!`);
        resetForm();
      }
    }
  };

  const handleDeleteProduct = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete "${name}" from the store?`)) {
      const updated = products.filter((p) => p.id !== id);
      saveCatalog(updated);
      if (editingProduct?.id === id) resetForm();
      toast.success(`"${name}" removed.`);
    }
  };

  const handleStockChange = (id: string, delta: number) => {
    const updated = products.map((p) => {
      if (p.id !== id) return p;
      const newStock = Math.max(0, p.stock + delta);
      return { ...p, stock: newStock };
    });
    saveCatalog(updated);
  };

  const cycleBadge = (id: string, currentBadge?: string) => {
    let nextBadge: "New" | "Best Seller" | "Low Stock" | undefined;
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

    saveCatalog(updated);
    toast.success(nextBadge ? `Set badge: "${nextBadge}"` : "Badge removed");
  };

  const handleQuickPrice = (id: string, currentPrice: number) => {
    const entered = window.prompt("Enter new price in ZAR (R):", String(currentPrice));
    if (!entered) return;
    const val = parseFloat(entered);
    if (isNaN(val) || val <= 0) {
      toast.error("Invalid price value.");
      return;
    }
    const updated = products.map((p) => (p.id === id ? { ...p, price: val } : p));
    saveCatalog(updated);
    toast.success(`Price updated to R ${val}.`);
  };

  const handleResetCatalog = () => {
    if (
      window.confirm(
        "Reset catalog back to initial default items? Your custom added products will be cleared.",
      )
    ) {
      saveCatalog(defaultProducts);
      resetForm();
      toast.info("Catalog reset to defaults.");
    }
  };

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase());
      const matchCategory =
        filterCategory === "All" || p.category === filterCategory;
      return matchSearch && matchCategory;
    });
  }, [products, search, filterCategory]);

  const stats = useMemo(() => {
    const total = products.length;
    const outOfStock = products.filter((p) => p.stock === 0).length;
    const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 5).length;
    const bestSellersCount = products.filter((p) => p.badge === "Best Seller").length;
    return { total, outOfStock, lowStock, bestSellersCount };
  }, [products]);

  // PIN Gate
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 py-16">
        <div className="w-full max-w-sm rounded-3xl border border-border bg-surface p-8 shadow-2xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-center text-xl font-bold tracking-tight">
            ILoveMyBlunts Admin
          </h1>
          <p className="mt-1 text-center text-xs text-muted-foreground">
            Enter your 4-digit PIN to manage drops, prices, photos & categories.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={8}
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError(false);
                }}
                placeholder="Enter PIN (3838)"
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-center text-lg font-bold tracking-widest placeholder:text-xs placeholder:font-normal placeholder:tracking-normal focus:border-primary focus:outline-none"
                autoFocus
              />
              {pinError && (
                <p className="mt-2 text-center text-xs text-destructive">
                  Invalid PIN. Default is 3838.
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full bg-primary py-3 font-semibold text-primary-foreground"
            >
              Unlock Dashboard
            </Button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-center">
        <div>
          <span className="eyebrow text-primary">Operations</span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Admin Dashboard
          </h1>
          <p className="text-xs text-muted-foreground">
            Real-time catalog control · Add new drops, edit prices, toggle Best Sellers & sizes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            onClick={handleStartAdd}
            className="gap-2 bg-primary text-primary-foreground shadow-sm"
          >
            <Plus className="h-4 w-4" /> Add Product
          </Button>

          <Button
            variant="outline"
            onClick={handleResetCatalog}
            title="Reset catalog"
            className="gap-2 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </Button>

          <Button variant="outline" onClick={handleLogout} className="gap-2">
            <LogOut className="h-4 w-4" /> Lock
          </Button>

          <Button asChild variant="ghost" size="icon" aria-label="View live shop">
            <Link to="/shop">
              <Eye className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Cards & Storage Indicator */}
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-5 sm:gap-4">
        <div className="rounded-2xl border border-border bg-surface p-4">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Total Catalog
          </p>
          <p className="mt-1 text-2xl font-bold">{stats.total}</p>
          <p className="text-[10px] text-muted-foreground mt-0.5">
            {availableCategories.length} categories
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-4">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Best Sellers
          </p>
          <p className="mt-1 text-2xl font-bold text-primary">
            {stats.bestSellersCount}
          </p>
          <p className="text-[10px] text-muted-foreground mt-0.5">
            Featured on homepage
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-4">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Low Stock (&le;5)
          </p>
          <p className="mt-1 text-2xl font-bold text-amber-500">{stats.lowStock}</p>
          <p className="text-[10px] text-muted-foreground mt-0.5">Ready for restock</p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-4">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Sold Out
          </p>
          <p className="mt-1 text-2xl font-bold text-destructive">
            {stats.outOfStock}
          </p>
          <p className="text-[10px] text-muted-foreground mt-0.5">0 units available</p>
        </div>

        {/* Storage Meter */}
        <div className="col-span-2 sm:col-span-1 rounded-2xl border border-border bg-surface p-4">
          <div className="flex items-center justify-between">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Storage Used
            </p>
            <HardDrive className="h-3 w-3 text-muted-foreground" />
          </div>
          <p className="mt-1 text-xl font-bold">
            {storageUsage.usedMB} <span className="text-xs font-normal text-muted-foreground">/ 5 MB</span>
          </p>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={`h-full transition-all duration-300 ${
                storageUsage.percentage > 85
                  ? "bg-destructive"
                  : storageUsage.percentage > 60
                  ? "bg-amber-500"
                  : "bg-primary"
              }`}
              style={{ width: `${Math.max(4, storageUsage.percentage)}%` }}
            />
          </div>
          <p className="text-[9px] text-muted-foreground mt-1">
            {storageUsage.percentage}% capacity
          </p>
        </div>
      </div>

      {/* Add / Edit Product Form Panel */}
      {isFormOpen && (
        <div
          ref={formRef}
          className="mt-8 rounded-3xl border border-primary/30 bg-surface p-6 shadow-xl transition-all sm:p-8"
        >
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                {editingProduct ? (
                  <>
                    <Pencil className="h-3 w-3" /> Editing Mode
                  </>
                ) : (
                  <>
                    <Plus className="h-3 w-3" /> New Release
                  </>
                )}
              </span>
              <h2 className="mt-1 text-lg font-bold sm:text-xl">
                {editingProduct ? `Edit "${editingProduct.name}"` : "Add New Drop to Storefront"}
              </h2>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={resetForm}
              className="text-muted-foreground hover:text-foreground"
            >
              Cancel
            </Button>
          </div>

          <form onSubmit={handleSaveProduct} className="mt-6 space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {/* Name */}
              <div className="lg:col-span-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Vintage Wash Boxy Tee"
                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              {/* Price */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Price (ZAR / R) *
                </label>
                <input
                  type="number"
                  step="1"
                  required
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                  placeholder="e.g. 850"
                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold focus:border-primary focus:outline-none"
                />
              </div>

              {/* Category */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Category *
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setCategoryMode(categoryMode === "select" ? "custom" : "select")
                    }
                    className="text-[11px] font-semibold text-primary underline underline-offset-2 hover:opacity-80"
                  >
                    {categoryMode === "select" ? "+ New Category" : "Choose Existing"}
                  </button>
                </div>

                {categoryMode === "select" ? (
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
                  >
                    {availableCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    required
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder="e.g. Socks, Vests, Accessories"
                    className="mt-1.5 w-full rounded-xl border border-primary/50 bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
                  />
                )}
              </div>

              {/* Initial Stock */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Stock Quantity
                </label>
                <input
                  type="number"
                  min="0"
                  value={formStock}
                  onChange={(e) => setFormStock(e.target.value)}
                  placeholder="20"
                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              {/* Badge Selection */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Featured Badge
                </label>
                <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFormBadge("")}
                    className={`rounded-lg border px-2 py-2 text-xs font-medium transition ${
                      formBadge === ""
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background text-muted-foreground"
                    }`}
                  >
                    None
                  </button>
                  {BADGES.map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setFormBadge(b)}
                      className={`rounded-lg border px-2 py-2 text-xs font-medium transition ${
                        formBadge === b
                          ? "border-primary bg-primary text-primary-foreground shadow-sm"
                          : "border-border bg-background text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Sizes Selection */}
            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Available Sizes
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setFormSizes([...ALL_SIZES])}
                    className="text-[11px] text-muted-foreground hover:text-foreground underline"
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormSizes([])}
                    className="text-[11px] text-muted-foreground hover:text-foreground underline"
                  >
                    Clear
                  </button>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {ALL_SIZES.map((size) => {
                  const selected = formSizes.includes(size);
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => toggleSize(size)}
                      className={`min-w-12 rounded-xl border px-3.5 py-2 text-xs font-bold uppercase transition ${
                        selected
                          ? "border-primary bg-primary text-primary-foreground shadow-sm"
                          : "border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Multi-Photo Manager */}
            <div className="rounded-2xl border border-border/80 bg-background/50 p-4 sm:p-5">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-foreground">
                    Product Gallery ({formImages.length} photo{formImages.length === 1 ? "" : "s"})
                  </label>
                  <p className="text-[11px] text-muted-foreground">
                    Main cover is marked with a star. Reorder or click "Cover" anytime.
                  </p>
                </div>

                <div className="flex rounded-lg border border-border bg-background p-0.5">
                  <button
                    type="button"
                    onClick={() => setImageInputMode("file")}
                    className={`flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition ${
                      imageInputMode === "file"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Upload className="h-3 w-3" /> Attach Files
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageInputMode("url")}
                    className={`flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition ${
                      imageInputMode === "url"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <LinkIcon className="h-3 w-3" /> Image Link (0 KB)
                  </button>
                </div>
              </div>

              {/* Input Area */}
              <div className="mt-3">
                {imageInputMode === "file" ? (
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFilesSelected}
                      className="hidden"
                      id="admin-file-upload"
                    />
                    <label
                      htmlFor="admin-file-upload"
                      className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background/60 p-5 text-center transition hover:border-primary hover:bg-muted/30"
                    >
                      <Upload className="h-6 w-6 text-muted-foreground" />
                      <span className="mt-2 text-xs font-semibold">
                        {isProcessingImages ? "Optimizing images..." : "Select photos from phone or computer"}
                      </span>
                      <span className="mt-0.5 text-[10px] text-muted-foreground">
                        Auto-compressed to ~35 KB each to protect storage.
                      </span>
                    </label>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="Paste image link (e.g. https://... or /logo.webp)"
                      className="flex-1 rounded-xl border border-border bg-background px-4 py-2.5 text-xs focus:border-primary focus:outline-none"
                    />
                    <Button
                      type="button"
                      onClick={handleAddUrlImage}
                      size="sm"
                      className="gap-1.5 bg-primary text-primary-foreground"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Link
                    </Button>
                  </div>
                )}
              </div>

              {/* Image Previews Grid */}
              {formImages.length > 0 && (
                <div className="mt-4">
                  <div className="flex items-center justify-between pb-2">
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      Gallery Order (First image is Cover)
                    </span>
                    <button
                      type="button"
                      onClick={() => setFormImages([])}
                      className="text-[11px] text-destructive hover:underline"
                    >
                      Clear all photos
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                    {formImages.map((imgSrc, idx) => {
                      const isCover = idx === 0;
                      return (
                        <div
                          key={idx}
                          className={`group relative aspect-square overflow-hidden rounded-xl border bg-muted/40 ${
                            isCover ? "border-primary ring-2 ring-primary/30" : "border-border"
                          }`}
                        >
                          <img
                            src={imgSrc}
                            alt={`Preview ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />

                          {/* Cover badge */}
                          {isCover && (
                            <span className="absolute left-1.5 top-1.5 flex items-center gap-1 rounded bg-primary px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground shadow">
                              <Star className="h-2.5 w-2.5 fill-current" /> Cover
                            </span>
                          )}

                          {/* Actions overlay */}
                          <div className="absolute inset-0 flex flex-col justify-between bg-black/60 p-1.5 opacity-0 transition-opacity group-hover:opacity-100">
                            <div className="flex justify-between">
                              {!isCover ? (
                                <button
                                  type="button"
                                  onClick={() => makeCoverImage(idx)}
                                  className="rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-bold text-black hover:bg-white"
                                  title="Make main cover"
                                >
                                  Set Cover
                                </button>
                              ) : <span />}

                              <button
                                type="button"
                                onClick={() => removeImage(idx)}
                                className="rounded bg-destructive p-1 text-white hover:bg-destructive/80"
                                title="Remove photo"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>

                            {/* Reorder arrows */}
                            <div className="flex justify-between">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveImage(idx, "left")}
                                className="rounded bg-black/70 p-1 text-white hover:bg-black disabled:opacity-20"
                                title="Move left"
                              >
                                <ChevronLeft className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === formImages.length - 1}
                                onClick={() => moveImage(idx, "right")}
                                className="rounded bg-black/70 p-1 text-white hover:bg-black disabled:opacity-20"
                                title="Move right"
                              >
                                <ChevronRight className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Story / Description
              </label>
              <textarea
                rows={3}
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="Crafted with heavyweight cotton. Finished with raw hems and our signature wordmark."
                className="mt-1.5 w-full rounded-xl border border-border bg-background p-4 text-sm focus:border-primary focus:outline-none"
              />
            </div>

            {/* Submit */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-primary px-8 font-semibold text-primary-foreground shadow-sm hover:opacity-95"
              >
                {editingProduct ? "Save Changes" : "Publish Drop"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Catalog Search & Category Filter Bar */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search drops by title or category..."
            className="w-full rounded-xl border border-border bg-surface pl-9 pr-4 py-2 text-xs focus:border-primary focus:outline-none"
          />
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {["All", ...availableCategories].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCategory(cat)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                filterCategory === cat
                  ? "bg-primary text-primary-foreground"
                  : "bg-surface border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Products Table */}
      <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-muted/40 uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="py-3 pl-4 pr-3 sm:pl-6">Drop</th>
                <th className="px-3 py-3">Category</th>
                <th className="px-3 py-3">Price</th>
                <th className="px-3 py-3">Sizes</th>
                <th className="px-3 py-3 text-center">Stock</th>
                <th className="px-3 py-3 text-center">Badge</th>
                <th className="py-3 pl-3 pr-4 text-right sm:pr-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((product) => {
                const coverImage = product.images?.[0];
                const extraPhotosCount = (product.images?.length || 0) - 1;

                return (
                  <tr key={product.id} className="transition hover:bg-muted/20">
                    {/* Thumbnail & Title */}
                    <td className="py-3.5 pl-4 pr-3 sm:pl-6">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg border border-border bg-muted/40">
                          {coverImage ? (
                            <img
                              src={coverImage}
                              alt={product.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                              <ImageIcon className="h-4 w-4 opacity-40" />
                            </div>
                          )}
                          {extraPhotosCount > 0 && (
                            <span className="absolute bottom-0.5 right-0.5 rounded bg-black/80 px-1 text-[8px] font-bold text-white">
                              +{extraPhotosCount}
                            </span>
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">
                            {product.name}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            /{product.slug}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="px-3 py-3.5 font-medium text-muted-foreground">
                      {product.category}
                    </td>

                    {/* Price (Quick Click to edit) */}
                    <td className="px-3 py-3.5 font-bold">
                      <button
                        onClick={() => handleQuickPrice(product.id, product.price)}
                        title="Click to quickly edit price"
                        className="rounded px-1.5 py-0.5 hover:bg-primary/10 hover:text-primary transition"
                      >
                        R {product.price.toLocaleString()}
                      </button>
                    </td>

                    {/* Sizes */}
                    <td className="px-3 py-3.5 text-[10px] text-muted-foreground">
                      {product.sizes?.join(", ") || "One Size"}
                    </td>

                    {/* Stock Adjustment */}
                    <td className="px-3 py-3.5 text-center">
                      <div className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-2 py-1">
                        <button
                          type="button"
                          onClick={() => handleStockChange(product.id, -1)}
                          className="h-4 w-4 text-center font-bold text-muted-foreground hover:text-foreground"
                          title="Decrease stock"
                        >
                          -
                        </button>
                        <span
                          className={`min-w-6 text-center font-bold ${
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
                          className="h-4 w-4 text-center font-bold text-muted-foreground hover:text-foreground"
                          title="Increase stock"
                        >
                          +
                        </button>
                      </div>
                    </td>

                    {/* Badge (Quick Toggle) */}
                    <td className="px-3 py-3.5 text-center">
                      <button
                        type="button"
                        onClick={() => cycleBadge(product.id, product.badge)}
                        title="Click to toggle (Best Seller -> New -> Low Stock -> None)"
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold transition ${
                          product.badge === "Best Seller"
                            ? "bg-primary text-primary-foreground"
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
                        {product.badge || "+ Add"}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 pl-3 pr-4 text-right sm:pr-6">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          asChild
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          title="View on site"
                        >
                          <Link to="/product/$slug" params={{ slug: product.slug }}>
                            <Eye className="h-3.5 w-3.5" />
                          </Link>
                        </Button>

                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleStartEdit(product)}
                          className="h-8 w-8 text-primary hover:bg-primary/10 hover:text-primary"
                          title="Edit product"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>

                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteProduct(product.id, product.name)}
                          className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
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
    </div>
  );
}

                     


