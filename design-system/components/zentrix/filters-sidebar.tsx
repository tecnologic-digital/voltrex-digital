"use client";

import { SlidersHorizontal, ShieldCheck, Tag, Zap, Package, Layers } from "lucide-react";
import { useStore } from "@/store/use-store";
import { getCategoryIcon } from "@/lib/category-icons";
import type { Category, Provider } from "@/lib/types";
import { cn } from "@/lib/utils";

export function FiltersSidebar({
  categories,
  providers,
}: {
  categories: Category[];
  providers: Provider[];
}) {
  const {
    selectedCategories,
    toggleCategory,
    selectedProvider,
    setProvider,
    maxPrice,
    setPriceRange,
    availability,
    setAvailability,
    verifiedOnly,
    toggleVerified,
    clearFilters,
    searchQuery,
    setSearch,
  } = useStore();

  const currentMaxPrice = maxPrice ?? 100;

  return (
    <aside className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-6 sticky top-28">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <h3 className="font-display font-bold text-sm text-slate-900 flex items-center gap-2">
          <SlidersHorizontal className="size-4 text-blue-600" />
          <span>Filtrar Productos</span>
        </h3>
        <button
          onClick={clearFilters}
          className="text-xs text-slate-400 hover:text-blue-600 font-medium cursor-pointer transition-colors"
        >
          Restablecer
        </button>
      </div>

      {/* Categorías */}
      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
          Categorías
        </label>
        <div className="space-y-1 max-h-56 overflow-y-auto no-scrollbar">
          {categories.map((cat) => {
            const Icon = getCategoryIcon(cat.icon);
            const isSelected = selectedCategories.includes(cat.slug);
            return (
              <button
                key={cat.slug}
                onClick={() => toggleCategory(cat.slug)}
                className={cn(
                  "w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all text-left cursor-pointer",
                  isSelected
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                    : "text-slate-700 hover:bg-slate-100"
                )}
              >
                <span className="flex items-center gap-2 truncate">
                  <Icon className={cn("size-3.5 shrink-0", isSelected ? "text-white" : "text-slate-400")} />
                  <span className="truncate">{cat.name}</span>
                </span>
                {isSelected && <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded">✓</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Rango de precio */}
      <div className="pt-4 border-t border-slate-100">
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Precio Máximo
          </label>
          <span className="text-xs font-extrabold text-blue-600 font-display">
            ${currentMaxPrice} USD
          </span>
        </div>
        <input
          type="range"
          min="5"
          max="100"
          step="5"
          value={currentMaxPrice}
          onChange={(e) => setPriceRange(null, parseFloat(e.target.value))}
          className="w-full accent-blue-600 cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-slate-400 font-medium mt-1">
          <span>$5</span>
          <span>$50</span>
          <span>$100+</span>
        </div>
      </div>

      {/* Etiquetas especiales */}
      <div className="pt-4 border-t border-slate-100">
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
          Etiquetas Especiales
        </label>
        <div className="flex flex-wrap gap-1.5">
          {[
            { tag: "OFERTA", label: "🔥 Ofertas" },
            { tag: "INSTANT", label: "⚡ Instantáneo" },
            { tag: "MAYORISTA", label: "📦 Mayorista" },
            { tag: "NUEVO", label: "✨ Nuevo" },
          ].map((item) => {
            const isTagActive = searchQuery.toUpperCase() === item.tag;
            return (
              <button
                key={item.tag}
                onClick={() => setSearch(isTagActive ? "" : item.tag)}
                className={cn(
                  "text-xs px-2.5 py-1 rounded-lg border font-semibold transition-all cursor-pointer",
                  isTagActive
                    ? "bg-blue-600 border-blue-600 text-white shadow-sm"
                    : "border-slate-200 text-slate-600 hover:border-blue-500 hover:text-blue-600 bg-white"
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Availability & Verified Filters */}
      <div className="pt-4 border-t border-slate-100 space-y-2.5">
        <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700 hover:text-slate-900">
          <input
            type="checkbox"
            checked={availability === "in_stock"}
            onChange={(e) => setAvailability(e.target.checked ? "in_stock" : "all")}
            className="rounded text-blue-600 focus:ring-blue-500 size-4 cursor-pointer"
          />
          <span>Solo productos en stock</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700 hover:text-slate-900">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={toggleVerified}
            className="rounded text-blue-600 focus:ring-blue-500 size-4 cursor-pointer"
          />
          <span>Solo proveedores verificados (🛡️)</span>
        </label>
      </div>

      {/* Provider Filter List */}
      {providers && providers.length > 0 && (
        <div className="pt-4 border-t border-slate-100">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
            Proveedores
          </label>
          <div className="space-y-1 max-h-40 overflow-y-auto no-scrollbar">
            {providers.map((p) => {
              const isSelected = selectedProvider === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setProvider(isSelected ? null : p.id)}
                  className={cn(
                    "w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium text-left transition-colors cursor-pointer",
                    isSelected
                      ? "bg-blue-50 text-blue-700 font-bold border border-blue-200"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  )}
                >
                  <span className="truncate">{p.name}</span>
                  {p.verified && <ShieldCheck className="size-3 text-blue-600 shrink-0 ml-1" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
}
