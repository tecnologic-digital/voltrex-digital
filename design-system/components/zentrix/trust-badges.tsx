"use client";

import { useRef } from "react";
import { Zap, ShieldCheck, Lock, Headphones, Flame, ChevronLeft, ChevronRight, Star } from "lucide-react";
import { useStore } from "@/store/use-store";
import type { Product } from "@/lib/types";

export function TrustBadges() {
  return (
    <section className="bg-white border-b border-slate-200 py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          <div className="flex items-center gap-3.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
            <div className="size-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Zap className="size-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-slate-900 leading-tight">Entrega Inmediata</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Acceso express por WhatsApp</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
            <div className="size-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="size-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-slate-900 leading-tight">Proveedores Verificados</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Vendedores 100% calificados</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
            <div className="size-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
              <Lock className="size-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-slate-900 leading-tight">Garantía Total</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Reposición o soporte directo</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
            <div className="size-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Headphones className="size-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-slate-900 leading-tight">Soporte 24/7</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Asesoría en español en vivo</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FeaturedSlider({ products }: { products: Product[] }) {
  const { openDetail } = useStore();
  const carouselRef = useRef<HTMLDivElement>(null);

  if (!products || products.length === 0) return null;

  const scroll = (direction: "left" | "right") => {
    if (carouselRef.current) {
      const amount = direction === "left" ? -300 : 300;
      carouselRef.current.scrollBy({ left: amount, behavior: "smooth" });
    }
  };

  return (
    <section className="py-10 bg-slate-100/70 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-lg bg-amber-500 text-white flex items-center justify-center shadow-md">
              <Flame className="size-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-display font-extrabold text-slate-900">
                Más Vendidos & Destacados
              </h2>
              <p className="text-xs text-slate-500">
                Los productos digitales con mayor demanda y mejores calificaciones
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => scroll("left")}
              className="size-8 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center justify-center shadow-sm cursor-pointer"
              title="Anterior"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              onClick={() => scroll("right")}
              className="size-8 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center justify-center shadow-sm cursor-pointer"
              title="Siguiente"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>

        <div
          ref={carouselRef}
          className="flex gap-4 overflow-x-auto pb-3 pt-1 scroll-smooth no-scrollbar"
        >
          {products.map((p) => {
            const finalPrice = p.promoPrice ?? p.price;
            const penPrice = (finalPrice * 3.5).toFixed(2);
            const discountPct = p.promoPrice
              ? Math.round(((p.price - p.promoPrice) / p.price) * 100)
              : null;

            return (
              <div
                key={p.id}
                onClick={() => openDetail(p.slug)}
                className="shrink-0 w-64 bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-blue-300 transition-all p-4 cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-2.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-blue-50 text-blue-600">
                      {p.category?.name?.split(" ")[0] || "Digital"}
                    </span>
                    {discountPct && (
                      <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-red-500 text-white">
                        -{discountPct}%
                      </span>
                    )}
                  </div>

                  <h3 className="font-display font-bold text-xs sm:text-sm text-slate-900 line-clamp-2 leading-snug group-hover:text-blue-600 transition-colors mb-2">
                    {p.name}
                  </h3>

                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                    <span className="flex items-center gap-1 font-bold text-amber-500">
                      <Star className="size-3.5 fill-amber-400 text-amber-400" />
                      {p.rating.toFixed(1)}
                    </span>
                    <span>·</span>
                    <span className="text-[11px] text-slate-500">{p.sales.toLocaleString()} ventas</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-baseline justify-between">
                  <div>
                    <span className="text-base font-black text-blue-600 font-display">
                      ${finalPrice.toFixed(2)}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold ml-1 uppercase">USD</span>
                    <span className="block text-[10px] font-bold text-emerald-600 font-display">
                      S/ {penPrice} PEN
                    </span>
                  </div>
                  <span className="text-xs text-blue-600 font-bold group-hover:translate-x-1 transition-transform">
                    Ver →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
