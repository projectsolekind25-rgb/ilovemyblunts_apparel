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
  Pencil,
  Plus,
  RotateCcw,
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
const BADGES: ("New" | "Best Seller" | "Low Stock")[] = [
  "New",
  "Best Seller",
  "Low Stock",
];

function compressAndReadImage(
  file: File,
  maxWidth = 1200,
  quality = 0.82,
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

function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("All");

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

  const selectAllSizes = () => setFormSizes([...ALL_SIZES]);
  const clearSizes = () => setFormSizes([]);

  const resetForm = () => {
    setEditingProduct(null);
    setFormName("");
    setFormPrice("");
    setFormStock("20");
    setCategoryMode("select");
    setFormCategory("Tracksuits");
    setCustomCategory("");
    setFormBadge("");
    setFormSizes(["M", "L", "XL"]);
    setFormDescription("");
    setFormImages([]);
    setUrlInput("");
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

    if (DEFAULT_CATEGORIES.includes(product.category as (typeof DEFAULT_CATEGORIES)[number])) {
      setCategoryMode("select");
      setFormCategory(product.category);
      setCustomCategory("");
    } else {
      setCategoryMode("custom");
      setCustomCategory(product.category);
      setFormCategory(DEFAULT_CATEGORIES[0] ?? "Tracksuits");
    }

    setFormBadge(product.badge ?? "");
    setFormSizes(product.sizes ?? []);
    setFormDescription(product.description ?? "");
    setFormImages(product.images ? [...product.images] : []);
    setIsFormOpen(true);

    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsProcessingImages(true);
    const validFiles = Array.from(files).filter((file) =>
      file.type.startsWith("image/"),
    );

    try {
      const compressedResults = await Promise.all(
        validFiles.map((file) => compressAndReadImage(file, 1200, 0.82)),
      );

      setFormImages((prev) => [...prev, ...compressedResults]);
      toast.success(
        `Added ${compressedResults.length} photo${compressedResults.length !== 1 ? "s" : ""}.`,
      );
    } catch {
      toast.error("Failed to process some photos. Please try again.");
    } finally {
      setIsProcessingImages(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleAddUrlImage = () => {
    if (!urlInput.trim()) return;
    try {
      new URL(urlInput.trim());
      setFormImages((prev) => [...prev, urlInput.trim()]);
      setUrlInput("");
      toast.success("Image link added.");
    } catch {
      toast.error("Please enter a valid image URL starting with http:// or https://");
    }
  };

  const removeImage = (index: number) => {
    setFormImages((prev) => prev.filter((_, i) => i !== index));
  };

  const makeCoverImage = (index: number) => {
    if (index === 0) return;
    setFormImages((prev) => {
      const copy = [...prev];
      const [chosen] = copy.splice(index, 1);
      if (chosen) copy.unshift(chosen);
      return copy;
    });
    toast.success("Cover photo updated.");
  };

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

  const handleSaveProduct = (e: React.FormEvent) => {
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

    const finalCategory =
      categoryMode === "custom" ? customCategory.trim() : formCategory.trim();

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
      // Edit existing product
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

      saveCatalog(updatedList);
      toast.success(`"${formName.trim()}" updated successfully!`);
      resetForm();
    } else {
      // Create new product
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

      saveCatalog([newProduct, ...products]);
      toast.success(`"${newProduct.name}" published to storefront!`);
      resetForm();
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
      if (p.id === id) {
        const nextStock = Math.max(0, p.stock + delta);
        return { ...p, stock: nextStock };
      }
      return p;
    });
    saveCatalog(updated);
  };

  // Quick inline badge switcher directly on the table row
  const cycleBadge = (id: string, currentBadge?: "New" | "Best Seller" | "Low Stock") => {
    const sequence: ("" | "Best Seller" | "New" | "Low Stock")[] = [
      "",
      "Best Seller",
      "New",
      "Low Stock",
    ];
    const currentIndex = sequence.indexOf(currentBadge ?? "");
    const nextIndex = (currentIndex + 1) % sequence.length;
    const nextBadge = sequence[nextIndex];

    const updated = products.map((p) => {
      if (p.id === id) {
        const nextProduct = { ...p };
        if (nextBadge) {
          nextProduct.badge = nextBadge;
        } else {
          delete nextProduct.badge;
        }
        return nextProduct;
      }
      return p;
    });

    saveCatalog(updated);
    toast.success(nextBadge ? `Badge set to "${nextBadge}"` : "Badge cleared");
  };

  const handleQuickPrice = (id: string, currentPrice: number) => {
    const input = window.prompt("Enter new price in ZAR (R):", String(currentPrice));
    if (input === null) return;
    const val = parseFloat(input.replace(/[^0-9.]/g, ""));
    if (isNaN(val) || val <= 0) {
      toast.error("Invalid price entered.");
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
                className={`h-12 w-full rounded-xl border bg-background px-4 text-center text-lg tracking-[0.3em] font-bold outline-none transition-colors ${
                  pinError
                    ? "border-destructive text-destructive focus:border-destructive"
                    : "border-border text-foreground focus:border-primary"
                }`}
                autoFocus
              />
            </div>
            <Button type="submit" className="w-full h-11 uppercase tracking-wider font-semibold">
              Unlock Dashboard
            </Button>
          </form>

          <div className="mt-6 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3 w-3" /> Back to storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      {/* Header Bar */}
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
              Management Suite
            </span>
          </div>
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

      {/* Stats Cards */}
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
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
            Sold Out (0)
          </p>
          <p className="mt-1 text-2xl font-bold text-destructive">
            {stats.outOfStock}
          </p>
          <p className="text-[10px] text-muted-foreground mt-0.5">Zero stock remaining</p>
        </div>
      </div>

      {/* Add / Edit Product Drawer Panel */}
      {isFormOpen && (
        <div
          ref={formRef}
          className="mt-8 rounded-2xl border border-primary/40 bg-surface p-6 shadow-xl sm:p-8"
        >
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div className="flex items-center gap-2">
              {editingProduct ? (
                <Pencil className="h-4 w-4 text-primary" />
              ) : (
                <Sparkles className="h-4 w-4 text-primary" />
              )}
              <h2 className="text-base font-semibold">
                {editingProduct ? `Edit "${editingProduct.name}"` : "Add New Drop"}
              </h2>
              {editingProduct && (
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary uppercase tracking-wider">
                  Editing Mode
                </span>
              )}
            </div>
            <button
              onClick={resetForm}
              className="text-muted-foreground hover:text-foreground"
              title="Close form"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSaveProduct} className="mt-6 grid gap-8 lg:grid-cols-2">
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
                  <input
                    type="text"
                    required
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder="e.g. Socks, Accessories, Denim..."
                    className="mt-1.5 h-11 w-full rounded-xl border border-primary bg-background px-4 text-xs outline-none"
                    autoFocus
                  />
                )}
              </div>

              {/* Badge Selection: None, Best Seller, New, Low Stock */}
              <div>
                <label className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  Highlight Badge (Best Seller, New Drop)
                </label>
                <div className="mt-1.5 grid grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormBadge("")}
                    className={`h-9 rounded-xl border text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                      formBadge === ""
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    None
                  </button>
                  {BADGES.map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setFormBadge(b)}
                      className={`h-9 rounded-xl border text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                        formBadge === b
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Availability Toggles */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                    Available Sizes *
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={selectAllSizes}
                      className="text-[9px] uppercase tracking-wider text-muted-foreground hover:text-foreground"
                    >
                      All
                    </button>
                    <span className="text-[9px] text-muted-foreground">·</span>
                    <button
                      type="button"
                      onClick={clearSizes}
                      className="text-[9px] uppercase tracking-wider text-muted-foreground hover:text-foreground"
                    >
                      Clear
                    </button>
                  </div>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {ALL_SIZES.map((size) => {
                    const active = formSizes.includes(size);
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => toggleSize(size)}
                        className={`h-10 min-w-12 rounded-xl border px-3 text-xs font-semibold uppercase tracking-wider transition-colors ${
                          active
                            ? "border-primary bg-primary text-primary-foreground shadow-sm"
                            : "border-border bg-background text-muted-foreground hover:border-foreground/40 hover:text-foreground"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
                {formSizes.length === 0 && (
                  <p className="mt-1 text-[10px] text-destructive">
                    Select at least one size for buyers to choose from.
                  </p>
                )}
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Fabric, cut details, fit recommendations..."
                  className="mt-1.5 w-full rounded-xl border border-border bg-background p-3 text-xs outline-none focus:border-primary"
                />
              </div>
            </div>

            {/* Right Column: Multi-Image Manager */}
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                    Product Photos ({formImages.length})
                  </label>
                  <div className="flex items-center gap-1 rounded-lg border border-border bg-background p-0.5">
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
                    <Button
                      type="button"
                      onClick={() => handleAddUrlImage()}
                      className="h-11 px-4"
                    >
                      Add
                    </Button>
                  </div>
                )}

                {/* Gallery List Preview */}
                <div className="mt-4 space-y-3">
                  {formImages.length > 0 ? (
                    <div>
                      <div className="mb-2 flex items-center justify-between text-[10px] uppercase tracking-wider text-muted-foreground">
                        <span>Cover photo is marked with star</span>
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

                              {isCover && (
                                <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-primary-foreground shadow">
                                  <Star className="h-2.5 w-2.5 fill-current" /> Cover
                                </span>
                              )}

                              <div className="absolute inset-0 flex flex-col justify-between bg-black/60 p-2 opacity-0 transition-opacity group-hover:opacity-100">
                                <div className="flex justify-end">
                                  <button
                                    type="button"
                                    onClick={() => removeImage(index)}
                                    className="flex h-6 w-6 items-center justify-center rounded-full bg-destructive text-destructive-foreground"
                                    title="Delete photo"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                </div>

                                <div className="flex items-center justify-between gap-1">
                                  {!isCover && (
                                    <button
                                      type="button"
                                      onClick={() => makeCoverImage(index)}
                                      className="rounded bg-white/20 px-2 py-1 text-[9px] font-semibold text-white backdrop-blur hover:bg-primary hover:text-primary-foreground"
                                    >
                                      Set cover
                                    </button>
                                  )}

                                  <div className="ml-auto flex items-center gap-1">
                                    <button
                                      type="button"
                                      disabled={index === 0}
                                      onClick={() => moveImage(index, -1)}
                                      className="flex h-6 w-6 items-center justify-center rounded bg-white/20 text-white disabled:opacity-20"
                                    >
                                      <ChevronLeft className="h-3 w-3" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={index === formImages.length - 1}
                                      onClick={() => moveImage(index, 1)}
                                      className="flex h-6 w-6 items-center justify-center rounded bg-white/20 text-white disabled:opacity-20"
                                    >
                                      <ChevronRight className="h-3 w-3" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-background/50 p-8 text-center text-xs text-muted-foreground">
                      <ImageIcon className="h-8 w-8 text-muted-foreground/40" />
                      <p className="mt-2 font-medium">No photos attached</p>
                      <p className="text-[10px]">
                        Upload images or paste direct links to preview them here.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
                <Button type="submit" className="gap-2 px-6">
                  <Check className="h-4 w-4" />
                  {editingProduct ? "Save Changes" : "Publish Drop"}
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

        {/* Dynamic Category Filter Tabs */}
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
            const extraCount =
              hasImages && item.images.length > 1 ? item.images.length - 1 : 0;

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

                {/* Name, Category & Quick Badge Toggle */}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold">{item.name}</h3>

                    {/* Quick Badge Clicker: click to cycle badge or set Best Seller */}
                    <button
                      type="button"
                      onClick={() => cycleBadge(item.id, item.badge)}
                      title="Click to toggle: None → Best Seller → New → Low Stock"
                      className={`rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider transition-transform active:scale-95 ${
                        item.badge === "Best Seller"
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : item.badge
                            ? "bg-primary/10 text-primary border border-primary/20"
                            : "border border-dashed border-border text-muted-foreground hover:border-foreground/50 hover:text-foreground"
                      }`}
                    >
                      {item.badge ? item.badge : "+ Badge"}
                    </button>
                  </div>

                  <p className="mt-1 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">{item.category}</span> ·
                    Sizes: {item.sizes.join(", ")} · {item.images.length} photo
                    {item.images.length !== 1 ? "s" : ""}
                  </p>
                  <p className="mt-1 block text-xs font-semibold sm:hidden">
                    R {item.price}
                  </p>
                </div>

                {/* Price (ZAR) */}
                <div className="hidden sm:block">
                  <button
                    onClick={() => handleQuickPrice(item.id, item.price)}
                    className="group flex items-center gap-1.5 text-sm font-semibold hover:text-primary"
                    title="Click to edit price directly"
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

                {/* Actions: Edit, View Live, Delete */}
                <div className="flex items-center justify-end gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleStartEdit(item)}
                    className="h-8 gap-1.5 px-2.5 text-xs font-medium hover:border-primary hover:text-primary"
                    title="Edit all product details"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Edit</span>
                  </Button>

                  <Button asChild size="sm" variant="ghost" className="h-8 px-2 text-xs">
                    <Link
                      to="/product/$slug"
                      params={{ slug: item.slug }}
                      title="View live product page"
                    >
                      <Eye className="h-4 w-4" />
                    </Link>
                  </Button>

                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDeleteProduct(item.id, item.name)}
                    className="h-8 px-2 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                    title="Delete product"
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


