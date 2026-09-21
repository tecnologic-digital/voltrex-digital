"use client";

import { Star, ShoppingCart, Eye, BadgeCheck, Zap, Tag, Layers, Package, Clock, RefreshCw } from "lucide-react";
import type { Product } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { useStore } from "@/store/use-store";
import { CategoryIcon } from "@/lib/category-icons";
import { cn } from "@/lib/utils";

const tagStyles: Record<string, string> = {
  OFERTA: "bg-red-500 text-white",
  PROMO: "bg-amber-500 text-white",
  NUEVO: "bg-emerald-500 text-white",
  INSTANT: "bg-blue-600 text-white",
  MAYORISTA: "bg-violet-600 text-white",
};

const tagIcons: Record<string, typeof Zap> = {
  OFERTA: Tag,
  PROMO: Tag,
  NUEVO: Package,
  INSTANT: Zap,
  MAYORISTA: Layers,
};

const categoryGradient: Record<string, string> = {
  streaming: "from-blue-600 via-blue-500 to-cyan-400",
  cursos: "from-blue-500 via-sky-500 to-cyan-400",
  "social-media": "from-violet-500 via-purple-500 to-fuchsia-400",
  servicios: "from-teal-500 via-cyan-500 to-teal-400",
  software: "from-blue-800 via-blue-700 to-blue-500",
  "gift-cards": "from-amber-500 via-yellow-500 to-amber-400",
  "vpn-proxy": "from-slate-700 via-slate-600 to-slate-500",
  gaming: "from-purple-600 via-fuchsia-600 to-purple-500",
  ia: "from-violet-600 via-indigo-600 to-violet-500",
  combos: "from-emerald-500 via-green-500 to-emerald-400",
};

export function ProductCard({
  product,
  view = "grid",
}: {
  product: Product;
  view?: "grid" | "list";
}) {
  const { addItem, openDetail, openRestockModal } = useStore();
  const gradient = categoryGradient[product.category?.slug || ""] || "from-blue-600 to-cyan-400";
  const finalPrice = product.promoPrice ?? product.price;
  const penPrice = (finalPrice * 3.5).toFixed(2);
  const hasDiscount = product.promoPrice != null && product.promoPrice < product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.price - product.promoPrice!) / product.price) * 100)
    : 0;

  const coverImage =
    product.gallery && product.gallery.length > 0 && product.gallery[0] && !product.gallery[0].startsWith("image") && product.gallery[0] !== "default"
      ? product.gallery[0]
      : ((product as any).image || null);

  if (view === "list") {
    return (
      <article className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl hover:border-blue-200 transition-all p-4 flex flex-col sm:flex-row items-center gap-4">
        {/* Thumbnail Box */}
        <div
          onClick={() => openDetail(product.slug)}
          className={cn(
            "relative w-full sm:w-44 aspect-[16/10] sm:aspect-square rounded-xl overflow-hidden cursor-pointer shrink-0 bg-gradient-to-br flex items-center justify-center shadow-inner",
            gradient
          )}
        >
          {coverImage ? (
            <img src={coverImage} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          ) : (
            <div className="size-12 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
              <CategoryIcon name={product.category?.icon || "Package"} className="size-6 text-white" strokeWidth={1.5} />
            </div>
          )}
          {hasDiscount && (
            <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-red-500 text-white text-[10px] font-black">
              -{discountPct}%
            </span>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 w-full flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                {product.category?.name || "Digital"}
              </span>
              {product.provider?.verified && (
                <span className="flex items-center gap-0.5 text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded-md">
                  <BadgeCheck className="size-3 text-blue-600" /> Verificado
                </span>
              )}
            </div>

            <h3
              onClick={() => openDetail(product.slug)}
              className="font-display font-bold text-slate-900 text-base leading-snug cursor-pointer hover:text-blue-600 transition-colors mb-1"
            >
              {product.name}
            </h3>

            <p className="text-xs text-slate-500 line-clamp-2 mb-3">
              {product.description || "Entrega digital inmediata con soporte oficial y garantía garantizada."}
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1 font-bold text-amber-500">
              <Star className="size-3.5 fill-amber-400 text-amber-400" />
              {product.rating.toFixed(1)}
            </span>
            <span>·</span>
            <span>{product.sales.toLocaleString()} ventas</span>
            <span>·</span>
            <span className="text-emerald-600 font-semibold flex items-center gap-1">
              <Zap className="size-3" /> Entrega Inmediata
            </span>
          </div>
        </div>

        {/* Price & Buttons */}
        <div className="shrink-0 text-right sm:border-l sm:border-slate-100 sm:pl-4 flex flex-col justify-between w-full sm:w-auto">
          <div>
            <div className="flex sm:flex-col items-baseline sm:items-end justify-between gap-1">
              <span className="text-xl font-black text-slate-900 font-display">
                ${finalPrice.toFixed(2)} <span className="text-xs text-slate-400 font-bold">USD</span>
              </span>
              <span className="text-xs font-black text-emerald-600 font-display">
                S/ {penPrice} PEN
              </span>
            </div>
          </div>

          <div className="flex sm:flex-col gap-2 mt-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => openDetail(product.slug)}
              className="rounded-xl text-xs font-bold"
            >
              <Eye className="size-3.5 mr-1" /> Detalles
            </Button>
            {product.stock > 0 ? (
              <Button
                size="sm"
                onClick={() => addItem(product)}
                className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow"
              >
                <ShoppingCart className="size-3.5 mr-1" /> Agregar
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => openRestockModal(product.name)}
                className="rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-900 text-xs font-bold shadow"
              >
                <RefreshCw className="size-3.5 mr-1" /> Pedir Lote
              </Button>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl hover:shadow-blue-900/10 hover:border-blue-200 hover:-translate-y-1 transition-all duration-300 flex flex-col">
      {/* Image / Hero area */}
      <div
        className={cn(
          "relative aspect-[4/3] bg-gradient-to-br overflow-hidden cursor-pointer flex items-center justify-center",
          gradient
        )}
        onClick={() => openDetail(product.slug)}
      >
        {coverImage ? (
          <div className="absolute inset-0 z-0">
            <img
              src={coverImage}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={(e) => {
                (e.currentTarget as HTMLElement).style.display = "none";
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/30 pointer-events-none" />
          </div>
        ) : (
          <div className="size-20 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
            <CategoryIcon name={product.category?.icon || "Package"} className="size-10 text-white" strokeWidth={1.5} />
          </div>
        )}

        {/* Top-left: category badge */}
        <div className="absolute top-3 left-3 z-10">
          <span className="px-2.5 py-1 rounded-md bg-white/90 backdrop-blur-sm text-[10px] font-bold uppercase tracking-wide text-slate-700 shadow-sm">
            {product.category?.name?.split(" ")[0] || "Digital"}
          </span>
        </div>

        {/* Top-right: tags */}
        <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5 items-end">
          {product.tags.slice(0, 2).map((tag) => {
            const TagIcon = tagIcons[tag] || Tag;
            return (
              <span
                key={tag}
                className={cn(
                  "px-2 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1 shadow-sm",
                  tagStyles[tag] || "bg-slate-700 text-white"
                )}
              >
                <TagIcon className="size-2.5" />
                {tag}
              </span>
            );
          })}
        </div>

        {/* Discount badge */}
        {hasDiscount && (
          <div className="absolute bottom-3 left-3 z-10">
            <span className="px-2 py-0.5 rounded-md bg-red-500 text-white text-[11px] font-black shadow-lg">
              -{discountPct}%
            </span>
          </div>
        )}

        {/* Stock indicator */}
        <div className="absolute bottom-3 right-3 z-10">
          {product.stock > 0 ? (
            <span className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-black/40 backdrop-blur-sm text-white text-[11px] font-medium border border-white/10">
              <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {product.stock > 50 ? `Stock: ${product.stock} un.` : `${product.stock} disp.`}
            </span>
          ) : (
            <span className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-amber-500/90 backdrop-blur-sm text-slate-950 text-[11px] font-bold shadow">
              <Clock className="size-3" />
              Agotado / Lote
            </span>
          )}
        </div>
      </div>

      {/* Card Content */}
      <div className="p-4 flex flex-col flex-1">
        {/* Title */}
        <h3
          className="font-display font-bold text-slate-900 text-sm leading-snug line-clamp-2 cursor-pointer hover:text-blue-600 transition-colors mb-1.5 min-h-[2.5rem] tracking-wide"
          onClick={() => openDetail(product.slug)}
        >
          {product.name}
        </h3>

        {/* Provider */}
        <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-2 font-display">
          {product.provider?.verified && (
            <BadgeCheck className="size-3.5 text-blue-500 shrink-0" />
          )}
          <span className="truncate text-slate-600 font-medium">
            {product.provider?.name || "Zentrix Oficial"}
          </span>
          {product.provider?.verified && (
            <span className="text-blue-600 font-bold text-[10px] shrink-0">Verificado</span>
          )}
        </div>

        {/* Rating + sales */}
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-3 font-display">
          <span className="flex items-center gap-1 text-amber-500 font-bold">
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            {product.rating.toFixed(1)}
            <span className="text-slate-400 text-[11px] font-normal">({product.reviewsCount})</span>
          </span>
          <span className="text-slate-300">·</span>
          <span className="font-semibold text-slate-600 text-[11px]">{product.sales.toLocaleString()} ventas</span>
        </div>

        {/* Dual Pricing */}
        <div className="mt-auto pt-3 border-t border-slate-100 font-display">
          <div className="flex items-baseline justify-between gap-1 mb-3">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-black text-slate-900 tracking-tight">
                  ${finalPrice.toFixed(2)}
                </span>
                <span className="text-xs text-slate-400 font-bold uppercase">{product.currency}</span>
                {hasDiscount && (
                  <span className="text-xs text-slate-400 line-through font-bold">
                    ${product.price.toFixed(2)}
                  </span>
                )}
              </div>
              <span className="block text-xs font-black text-emerald-600">
                S/ {penPrice} PEN
              </span>
            </div>
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded flex items-center gap-1 shrink-0">
              <Zap className="size-2.5" /> Entrega 24/7
            </span>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2 font-display">
            <Button
              variant="outline"
              size="sm"
              onClick={() => openDetail(product.slug)}
              className="h-9 rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 text-xs font-bold tracking-wide cursor-pointer"
            >
              <Eye className="size-3.5 mr-1" />
              Detalles
            </Button>
            {product.stock > 0 ? (
              <Button
                size="sm"
                onClick={() => addItem(product)}
                className="h-9 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-600/20 tracking-wide cursor-pointer"
              >
                <ShoppingCart className="size-3.5 mr-1" />
                Agregar
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => openRestockModal(product.name)}
                className="h-9 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold shadow-md shadow-amber-500/20 tracking-wide cursor-pointer"
              >
                <RefreshCw className="size-3.5 mr-1" />
                Pedir Lote
              </Button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
