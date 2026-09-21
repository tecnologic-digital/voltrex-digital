"use client";

import { useEffect, useState, useCallback } from "react";
import { useStore } from "@/store/use-store";
import { FiltersSidebar } from "./filters-sidebar";
import { ProductCard } from "./product-card";
import { ProductDetailDialog } from "./product-detail-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { LayoutGrid, List, PackageSearch, ChevronRight, Filter, X } from "lucide-react";
import type { Product, Category, Provider } from "@/lib/types";
import { cn } from "@/lib/utils";

export function Marketplace({
  initialProducts,
  categories,
  providers,
}: {
  initialProducts: Product[];
  categories: Category[];
  providers: Provider[];
}) {
  const {
    searchQuery, setSearch, selectedCategories, toggleCategory, clearCategories,
    selectedProvider, setProvider, minPrice, maxPrice, setPriceRange,
    availability, setAvailability, verifiedOnly, toggleVerified,
    sortBy, setSortBy, clearFilters, detailProductId,
  } = useStore();

  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.set("search", searchQuery);
      if (selectedCategories.length) params.set("categories", selectedCategories.join(","));
      if (selectedProvider) params.set("providerId", selectedProvider);
      if (minPrice !== null) params.set("minPrice", String(minPrice));
      if (maxPrice !== null) params.set("maxPrice", String(maxPrice));
      if (availability !== "all") params.set("availability", availability);
      if (verifiedOnly) params.set("verifiedOnly", "true");
      params.set("sort", sortBy);

      const res = await fetch(`/api/products?${params.toString()}`);
      const data = await res.json();
      setProducts(data.products || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedCategories, selectedProvider, minPrice, maxPrice, availability, verifiedOnly, sortBy]);

  useEffect(() => {
    const t = setTimeout(fetchProducts, 200);
    return () => clearTimeout(t);
  }, [fetchProducts]);

  const hasActiveFilters =
    selectedCategories.length > 0 ||
    selectedProvider !== null ||
    minPrice !== null ||
    maxPrice !== null ||
    availability !== "all" ||
    verifiedOnly ||
    searchQuery !== "";

  return (
    <section id="marketplace" className="py-10 flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-20">
      {/* Section Header with Active Results & Layout Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 mb-6">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <span className="hover:text-blue-600 cursor-pointer" onClick={clearFilters}>
              Catálogo
            </span>
            <ChevronRight className="size-3 text-slate-400" />
            <span className="font-semibold text-slate-800">
              {selectedCategories.length === 1
                ? categories.find((c) => c.slug === selectedCategories[0])?.name
                : "Todos los productos"}
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <span>Catálogo Completo</span>
            <span className="text-xs font-bold px-2.5 py-0.5 bg-blue-100 text-blue-700 rounded-full">
              {products.length} producto{products.length !== 1 ? "s" : ""}
            </span>
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Mobile Filter Toggle */}
          <button
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            className="md:hidden flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 shadow-sm"
          >
            <Filter className="size-3.5 text-blue-600" />
            <span>Filtros</span>
          </button>

          {/* Sort dropdown */}
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-1.5 shadow-sm">
            <span className="text-xs text-slate-400 font-medium">Ordenar:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="text-xs font-bold text-slate-800 bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="popular">🔥 Más populares</option>
              <option value="price-asc">💵 Menor precio</option>
              <option value="price-desc">💎 Mayor precio</option>
              <option value="rating">⭐ Mejor calificados</option>
              <option value="recent">✨ Más recientes</option>
            </select>
          </div>

          {/* View mode toggle */}
          <div className="flex items-center bg-slate-200/80 p-1 rounded-xl">
            <button
              onClick={() => setView("grid")}
              className={cn(
                "p-1.5 rounded-lg transition-all cursor-pointer",
                view === "grid" ? "bg-white text-blue-600 shadow-sm" : "text-slate-600 hover:text-slate-900"
              )}
              title="Vista Cuadrícula"
            >
              <LayoutGrid className="size-4" />
            </button>
            <button
              onClick={() => setView("list")}
              className={cn(
                "p-1.5 rounded-lg transition-all cursor-pointer",
                view === "list" ? "bg-white text-blue-600 shadow-sm" : "text-slate-600 hover:text-slate-900"
              )}
              title="Vista Lista"
            >
              <List className="size-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Active Filters Chips Bar */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 mb-6 p-3 bg-blue-50/70 border border-blue-100 rounded-xl">
          <span className="text-xs font-bold text-blue-900 flex items-center gap-1">
            <Filter className="size-3.5 text-blue-600" /> Filtros activos:
          </span>
          {searchQuery && (
            <span className="inline-flex items-center gap-1 text-xs bg-white text-slate-800 px-2 py-0.5 rounded-md border border-blue-200 shadow-xs">
              Búsqueda: "{searchQuery}"
              <X className="size-3 cursor-pointer text-slate-400 hover:text-slate-700" onClick={() => setSearch("")} />
            </span>
          )}
          {selectedCategories.map((slug) => {
            const cat = categories.find((c) => c.slug === slug);
            return (
              <span key={slug} className="inline-flex items-center gap-1 text-xs bg-white text-slate-800 px-2 py-0.5 rounded-md border border-blue-200 shadow-xs">
                {cat?.name || slug}
                <X className="size-3 cursor-pointer text-slate-400 hover:text-slate-700" onClick={() => toggleCategory(slug)} />
              </span>
            );
          })}
          {selectedProvider && (
            <span className="inline-flex items-center gap-1 text-xs bg-white text-slate-800 px-2 py-0.5 rounded-md border border-blue-200 shadow-xs">
              Proveedor: {providers.find((p) => p.id === selectedProvider)?.name || "Filtrado"}
              <X className="size-3 cursor-pointer text-slate-400 hover:text-slate-700" onClick={() => setProvider(null)} />
            </span>
          )}
          {verifiedOnly && (
            <span className="inline-flex items-center gap-1 text-xs bg-white text-slate-800 px-2 py-0.5 rounded-md border border-blue-200 shadow-xs">
              🛡️ Solo verificados
              <X className="size-3 cursor-pointer text-slate-400 hover:text-slate-700" onClick={toggleVerified} />
            </span>
          )}
          {availability === "in_stock" && (
            <span className="inline-flex items-center gap-1 text-xs bg-white text-slate-800 px-2 py-0.5 rounded-md border border-blue-200 shadow-xs">
              ⚡ En stock
              <X className="size-3 cursor-pointer text-slate-400 hover:text-slate-700" onClick={() => setAvailability("all")} />
            </span>
          )}
          <button
            onClick={clearFilters}
            className="text-xs font-semibold text-blue-700 hover:text-blue-900 underline ml-auto cursor-pointer"
          >
            Limpiar todo
          </button>
        </div>
      )}

      {/* Marketplace Body: Sidebar Filters + Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Sidebar Filters */}
        <div className={cn("md:block md:col-span-1", mobileFiltersOpen ? "block" : "hidden md:block")}>
          <FiltersSidebar categories={categories} providers={providers} />
        </div>

        {/* Product Grid / List */}
        <main className="col-span-1 md:col-span-3">
          {loading ? (
            <div className={view === "grid" ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" : "space-y-4"}>
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                  <Skeleton className="aspect-[4/3] w-full rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-6 w-1/3" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-16 px-4 bg-white rounded-3xl border border-slate-200 shadow-sm">
              <div className="size-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4">
                <PackageSearch className="size-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-1">No se encontraron productos</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mb-6">
                Prueba con otros términos de búsqueda o restablece los filtros para ver todo el catálogo.
              </p>
              <button
                onClick={clearFilters}
                className="px-5 py-2.5 bg-blue-600 text-white text-xs font-bold rounded-xl shadow hover:bg-blue-700 transition-colors cursor-pointer"
              >
                Ver todos los productos
              </button>
            </div>
          ) : (
            <div className={view === "grid" ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" : "space-y-4"}>
              {products.map((p) => (
                <ProductCard key={p.id} product={p} view={view} />
              ))}
            </div>
          )}
        </main>
      </div>

      {detailProductId && <ProductDetailDialog productId={detailProductId} />}
    </section>
  );
}
