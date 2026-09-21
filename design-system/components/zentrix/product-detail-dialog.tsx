"use client";

import { useEffect, useState, useTransition } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Star, ShieldCheck, ShoppingCart, Eye, Clock, Package,
  BookOpen, MonitorSmartphone, Headphones, Minus, Plus,
  Info, ChevronRight, Zap, RefreshCw, Send, Tag, Layers,
  CheckCircle2, ArrowRight, MessageSquare,
} from "lucide-react";
import { useStore } from "@/store/use-store";
import { CategoryIcon } from "@/lib/category-icons";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";

const categoryGradient: Record<string, string> = {
  streaming: "from-blue-600 via-blue-500 to-cyan-400",
  cursos: "from-blue-600 via-indigo-600 to-blue-800",
  "social-media": "from-violet-600 via-purple-600 to-fuchsia-500",
  servicios: "from-teal-600 via-cyan-600 to-teal-500",
  software: "from-blue-900 via-indigo-900 to-slate-900",
  "gift-cards": "from-amber-500 via-orange-500 to-amber-600",
  "vpn-proxy": "from-slate-700 via-slate-800 to-slate-900",
  gaming: "from-purple-700 via-fuchsia-700 to-indigo-800",
  ia: "from-violet-700 via-indigo-700 to-blue-800",
  combos: "from-emerald-600 via-green-600 to-teal-600",
};

export function ProductDetailDialog({ productId }: { productId: string }) {
  const { closeDetail, addItem, openCart, openRequestPreview, openRestockModal } = useStore();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<"includes" | "howToUse" | "compatibility" | "warranty" | "reviews">("includes");
  const [userReviews, setUserReviews] = useState<{ author: string; rating: number; comment: string; date: string }[]>([]);
  const [reviewAuthor, setReviewAuthor] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [, startTransition] = useTransition();

  useEffect(() => {
    let cancelled = false;
    startTransition(() => {
      setLoading(true);
    });
    fetch(`/api/products/${productId}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled && data.product) {
          startTransition(() => {
            setProduct(data.product);
            setLoading(false);
          });
        }
      })
      .catch(() => {
        if (!cancelled) startTransition(() => setLoading(false));
      });
    return () => {
      cancelled = true;
    };
  }, [productId, startTransition]);

  const finalPrice = product?.promoPrice != null ? product.promoPrice : (product?.price ?? 0);
  const penPrice = (finalPrice * 3.5).toFixed(2);
  const hasDiscount = product?.promoPrice != null && product.promoPrice < product.price;

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewComment.trim()) return;
    const newRev = {
      author: reviewAuthor.trim(),
      rating: reviewRating,
      comment: reviewComment.trim(),
      date: "Hoy",
    };
    setUserReviews([newRev, ...userReviews]);
    setReviewAuthor("");
    setReviewComment("");
    setReviewSubmitted(true);
    setTimeout(() => setReviewSubmitted(false), 3000);
  };

  return (
    <Dialog open={!!productId} onOpenChange={(o) => !o && closeDetail()}>
      <DialogContent className="max-w-5xl lg:max-w-6xl max-h-[92vh] overflow-y-auto p-0 gap-0 scrollbar-thin bg-white text-slate-900 rounded-3xl shadow-2xl border border-slate-200">
        <DialogHeader className="sr-only">
          <DialogTitle>{product?.name || "Detalle del Producto"} - Zentrix Digital</DialogTitle>
          <DialogDescription>{product?.description || "Especificaciones, entrega inmediata y garantía oficial"}</DialogDescription>
        </DialogHeader>

        {loading || !product ? (
          <div className="p-20 text-center">
            <div className="size-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm font-semibold text-slate-600 font-display">Cargando producto de Zentrix Digital...</p>
          </div>
        ) : (
          <div>
            {/* Top Breadcrumb / Category Bar */}
            <div className="px-6 sm:px-8 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/90 backdrop-blur-sm shrink-0">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                <span className="text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
                  {product.category?.name || "Digital"}
                </span>
                <ChevronRight className="size-3.5 text-slate-400" />
                <span className="text-slate-900 font-semibold truncate">{product.name}</span>
              </div>
            </div>

            {/* Main Body */}
            <div className="p-6 sm:p-8 lg:p-10 space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                {/* Left Column: Image Box & Stats */}
                <div className="lg:col-span-6 space-y-4">
                  <div
                    className={cn(
                      "aspect-[16/11] sm:aspect-[16/10] lg:aspect-[4/3] w-full rounded-3xl text-white p-6 sm:p-8 flex flex-col justify-between shadow-xl relative overflow-hidden group bg-gradient-to-br",
                      categoryGradient[product.category?.slug || ""] || "from-blue-600 to-slate-900"
                    )}
                  >
                    {/* Tag badge top left */}
                    <div className="flex justify-between items-start z-10">
                      <span className="px-3 py-1.5 rounded-lg text-[11px] font-black uppercase bg-white/95 text-slate-800 shadow-md">
                        {product.tags?.[0] || "OFERTA"}
                      </span>
                      <span className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-emerald-300 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 shadow">
                        <span className="size-2 rounded-full bg-emerald-400 animate-pulse" />
                        Stock: {product.stock} un.
                      </span>
                    </div>

                    {/* Center Icon */}
                    <div className="absolute inset-0 flex items-center justify-center z-0 pointer-events-none">
                      <div className="size-28 rounded-3xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center shadow-inner">
                        <CategoryIcon
                          name={product.category?.icon || "Package"}
                          className="size-14 text-white drop-shadow"
                          strokeWidth={1.5}
                        />
                      </div>
                    </div>

                    {/* SKU Bottom */}
                    <div className="z-10 mt-auto flex items-center justify-between">
                      <span className="text-xs text-white/90 font-mono block uppercase bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/10 font-bold">
                        SKU: {product.sku || "ZTX-DIGITAL"}
                      </span>
                    </div>
                  </div>

                  {/* 4 Stats Grid */}
                  <div className="grid grid-cols-4 gap-2.5 sm:gap-3 text-center">
                    <div className="p-3 bg-slate-50 hover:bg-slate-100 transition-colors rounded-2xl border border-slate-200/70 shadow-sm">
                      <span className="block text-[10px] text-slate-400 uppercase font-bold tracking-wider">Vistas</span>
                      <span className="text-sm sm:text-base font-extrabold text-slate-900 font-mono">{product.views ? (product.views >= 1000 ? `${(product.views / 1000).toFixed(1)}k` : product.views) : "12.4k"}</span>
                    </div>
                    <div className="p-3 bg-slate-50 hover:bg-slate-100 transition-colors rounded-2xl border border-slate-200/70 shadow-sm">
                      <span className="block text-[10px] text-slate-400 uppercase font-bold tracking-wider">Ventas</span>
                      <span className="text-sm sm:text-base font-extrabold text-slate-900 font-mono">{product.sales.toLocaleString()}</span>
                    </div>
                    <div className="p-3 bg-slate-50 hover:bg-slate-100 transition-colors rounded-2xl border border-slate-200/70 shadow-sm">
                      <span className="block text-[10px] text-slate-400 uppercase font-bold tracking-wider">Duración</span>
                      <span className="text-sm sm:text-base font-extrabold text-slate-900 font-mono">{product.duration || "30 días"}</span>
                    </div>
                    <div className="p-3 bg-slate-50 hover:bg-slate-100 transition-colors rounded-2xl border border-slate-200/70 shadow-sm">
                      <span className="block text-[10px] text-slate-400 uppercase font-bold tracking-wider">Región</span>
                      <span className="text-sm sm:text-base font-extrabold text-slate-900 font-mono">{product.region || "Global"}</span>
                    </div>
                  </div>
                </div>

                {/* Right Column: Product Details & Actions */}
                <div className="lg:col-span-6 space-y-5">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-display font-black text-slate-900 leading-tight">
                      {product.name}
                    </h2>
                    <div className="flex flex-wrap items-center gap-3.5 mt-3">
                      <button
                        type="button"
                        onClick={() => setActiveTab("reviews")}
                        className="flex items-center gap-1.5 text-amber-500 font-extrabold text-sm bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-xl border border-amber-200 transition-all cursor-pointer"
                        title="Ver reseñas"
                      >
                        <Star className="size-4 fill-amber-400 text-amber-400" />
                        <span>{product.rating.toFixed(1)}</span>
                        <span className="text-xs text-slate-500 font-normal underline">({product.reviewsCount} reseñas)</span>
                      </button>
                      <span className="text-slate-300">|</span>
                      <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-xl">
                        <ShieldCheck className="size-4 text-blue-600" />
                        <span>{product.provider?.name || "Zentrix Oficial"}</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                    {product.description || "Entrega digital inmediata con soporte oficial y garantía garantizada en Zentrix Digital."}
                  </p>

                  {/* Price & Quantity Picker */}
                  <div className="p-5 sm:p-6 bg-gradient-to-br from-slate-50 to-blue-50/40 rounded-3xl border border-slate-200/80 space-y-4 shadow-sm">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-baseline flex-wrap gap-2.5 font-display">
                          <span className="text-3xl sm:text-4xl font-display font-black text-blue-600 tracking-tight">
                            ${(finalPrice * quantity).toFixed(2)}
                          </span>
                          {hasDiscount && (
                            <span className="text-base sm:text-lg font-bold text-slate-400 line-through font-display">
                              ${(product.price * quantity).toFixed(2)}
                            </span>
                          )}
                          <span className="text-xs sm:text-sm text-slate-500 font-bold font-display uppercase">USD</span>
                          <span className="text-sm sm:text-base font-black text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-xl font-display border border-emerald-300">
                            S/ {(parseFloat(penPrice) * quantity).toFixed(2)} PEN
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mt-1 flex-wrap font-display">
                          <span className="text-xs sm:text-sm text-emerald-600 font-bold flex items-center gap-1.5">
                            <Zap className="size-3.5 fill-emerald-500 text-emerald-500" />
                            Entrega inmediata verificada
                          </span>
                          <span className="text-[11px] text-slate-400 font-medium">
                            (Tipo de cambio: $1 USD = S/ 3.50 PEN)
                          </span>
                        </div>
                      </div>

                      {/* Quantity Stepper */}
                      <div className="flex items-center border-2 border-slate-200 rounded-2xl bg-white p-1.5 shadow-sm font-display shrink-0">
                        <button
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          className="size-8 rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-700 font-black text-base transition-colors cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-10 text-center text-sm font-black text-slate-900">{quantity}</span>
                        <button
                          onClick={() => setQuantity((q) => q + 1)}
                          className="size-8 rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-700 font-black text-base transition-colors cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="text-xs text-blue-800 bg-blue-50 p-2.5 rounded-xl border border-blue-100 font-semibold flex items-center gap-2">
                      <Tag className="size-4 text-blue-600 shrink-0" />
                      <span>Descuento por volumen disponible al solicitar 3 o más unidades.</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                    <Button
                      onClick={() => {
                        addItem(product, quantity);
                        openCart();
                      }}
                      className="w-full py-4 px-6 h-12 bg-blue-600 hover:bg-blue-700 text-white font-display font-bold text-sm sm:text-base rounded-2xl shadow-xl shadow-blue-600/30 flex items-center justify-center gap-2.5 cursor-pointer"
                    >
                      <ShoppingCart className="size-5" />
                      <span>Agregar al Carrito</span>
                    </Button>
                    <Button
                      onClick={() =>
                        openRequestPreview({
                          products: [
                            {
                              name: product.name,
                              sku: product.sku,
                              quantity,
                              price: finalPrice,
                              currency: product.currency,
                            },
                          ],
                          source: "product",
                        })
                      }
                      className="w-full py-4 px-6 h-12 bg-slate-900 hover:bg-slate-950 text-white font-display font-bold text-sm sm:text-base rounded-2xl shadow-md flex items-center justify-center gap-2.5 cursor-pointer"
                    >
                      <Send className="size-5 text-cyan-400" />
                      <span>Solicitar Ahora</span>
                    </Button>
                  </div>

                  {/* Wholesale / Lotes Button */}
                  <button
                    type="button"
                    onClick={() => openRestockModal(product.name)}
                    className="w-full mt-2 py-3 px-4 rounded-2xl bg-gradient-to-r from-violet-900/10 via-indigo-900/10 to-blue-900/10 hover:from-violet-900/20 hover:to-blue-900/20 border border-violet-200 hover:border-violet-400 text-slate-800 flex items-center justify-between transition-all group cursor-pointer"
                  >
                    <div className="flex items-center gap-3 text-left">
                      <div className="size-9 rounded-xl bg-violet-600 text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform shrink-0">
                        <Layers className="size-5" />
                      </div>
                      <div>
                        <span className="block font-black text-xs sm:text-sm text-slate-900 leading-tight">
                          ¿Deseas comprar por lote o al por mayor?
                        </span>
                        <span className="block text-[11px] text-slate-500 font-medium">
                          Cotiza lotes de 5 a 100+ unidades con precios especiales
                        </span>
                      </div>
                    </div>
                    <span className="px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white text-xs font-black rounded-xl transition-colors shadow-sm shrink-0 flex items-center gap-1">
                      <span>Pedir Lote</span>
                      <ArrowRight className="size-3.5" />
                    </span>
                  </button>
                </div>
              </div>

              {/* Tabbed Information Section */}
              <div className="border-t border-slate-200 pt-8">
                <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3 overflow-x-auto no-scrollbar">
                  {[
                    { key: "includes", label: "📦 Qué incluye" },
                    { key: "howToUse", label: "📖 Cómo usarlo" },
                    { key: "compatibility", label: "💻 Compatibilidad" },
                    { key: "warranty", label: "🛡️ Garantía & Soporte" },
                    { key: "reviews", label: "⭐ Reseñas" },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key as any)}
                      className={cn(
                        "px-5 py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer shrink-0",
                        activeTab === tab.key
                          ? "bg-blue-50 text-blue-600 border border-blue-200 shadow-sm"
                          : "text-slate-600 hover:bg-slate-100"
                      )}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="pt-6 text-sm sm:text-base text-slate-700">
                  {activeTab === "includes" && (
                    <ul className="space-y-2.5">
                      {(product.includes && product.includes.length > 0 ? product.includes : [
                        "Acceso completo a la plataforma con credenciales privadas",
                        "Activación express en menos de 10 minutos tras confirmación",
                        "Garantía oficial durante todo el periodo contratado",
                        "Soporte directo en español por WhatsApp y Telegram"
                      ]).map((inc, i) => (
                        <li key={i} className="flex items-center gap-2.5">
                          <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {activeTab === "howToUse" && (
                    <div className="space-y-3">
                      {(product.howToUse && product.howToUse.length > 0 ? product.howToUse : [
                        "Paso 1: Realiza tu solicitud a través del carrito o WhatsApp directo.",
                        "Paso 2: Un asesor confirmará la disponibilidad y te facilitará los métodos de pago.",
                        "Paso 3: Recibe tus credenciales y accede de forma inmediata con las instrucciones detalladas."
                      ]).map((step, i) => (
                        <div key={i} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-3">
                          <span className="size-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                            {i + 1}
                          </span>
                          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{step}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeTab === "compatibility" && (
                    <div className="space-y-2">
                      <p className="text-xs sm:text-sm text-slate-600 mb-3">
                        Compatible con las siguientes plataformas y dispositivos:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {(product.compatibility && product.compatibility.length > 0 ? product.compatibility : [
                          "Smart TV", "Android & iOS", "Windows & Mac", "Navegadores Web", "TV Box / Fire TV"
                        ]).map((c, i) => (
                          <span key={i} className="px-3 py-1.5 bg-slate-100 rounded-xl text-xs font-semibold text-slate-800 border border-slate-200">
                            ✓ {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeTab === "warranty" && (
                    <div className="p-5 bg-blue-50/70 border border-blue-100 rounded-2xl space-y-3">
                      <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                        <ShieldCheck className="size-5 text-blue-600" />
                        Garantía Oficial Zentrix Digital
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        Todos nuestros productos cuentan con garantía de reposición inmediata ante cualquier caída o bloqueo durante la vigencia del servicio. Si surge cualquier inconveniente, nuestro equipo de soporte te repondrá el acceso de inmediato.
                      </p>
                    </div>
                  )}

                  {activeTab === "reviews" && (
                    <div className="space-y-6">
                      {/* Add Review Form */}
                      <form onSubmit={handleAddReview} className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                        <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                          <MessageSquare className="size-4 text-blue-600" />
                          Dejar una calificación
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            placeholder="Tu nombre o apodo"
                            value={reviewAuthor}
                            onChange={(e) => setReviewAuthor(e.target.value)}
                            className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                          />
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-500 font-bold">Estrellas:</span>
                            <div className="flex gap-1">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star
                                  key={s}
                                  onClick={() => setReviewRating(s)}
                                  className={cn(
                                    "size-5 cursor-pointer transition-colors",
                                    s <= reviewRating ? "fill-amber-400 text-amber-400" : "text-slate-300"
                                  )}
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                        <textarea
                          placeholder="Escribe tu opinión sobre este producto..."
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          rows={3}
                          className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                        <div className="flex items-center justify-between">
                          {reviewSubmitted && (
                            <span className="text-xs font-bold text-emerald-600">
                              ✓ ¡Gracias por tu reseña!
                            </span>
                          )}
                          <Button type="submit" className="ml-auto bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-xl">
                            Publicar Reseña
                          </Button>
                        </div>
                      </form>

                      {/* Reviews List */}
                      <div className="space-y-3">
                        {userReviews.map((rev, idx) => (
                          <div key={idx} className="p-4 bg-white rounded-xl border border-slate-100 shadow-xs space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-xs text-slate-900">{rev.author}</span>
                              <div className="flex gap-0.5">
                                {[...Array(rev.rating)].map((_, i) => (
                                  <Star key={i} className="size-3 fill-amber-400 text-amber-400" />
                                ))}
                              </div>
                            </div>
                            <p className="text-xs text-slate-600">{rev.comment}</p>
                          </div>
                        ))}
                        <div className="p-4 bg-white rounded-xl border border-slate-100 shadow-xs space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-xs text-slate-900">Carlos M. — Cliente Verificado</span>
                            <div className="flex gap-0.5">
                              {[...Array(5)].map((_, i) => (
                                <Star key={i} className="size-3 fill-amber-400 text-amber-400" />
                              ))}
                            </div>
                          </div>
                          <p className="text-xs text-slate-600">
                            Excelente servicio. Me entregaron las credenciales en menos de 5 minutos por WhatsApp y funciona perfecto en 4K.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
