"use client";

import { useState } from "react";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  X, Minus, Plus, Trash2, ShoppingBag, Info, Tag, Phone, Send, FileText,
} from "lucide-react";
import { useStore } from "@/store/use-store";
import { CategoryIcon } from "@/lib/category-icons";
import { cn } from "@/lib/utils";

const categoryGradient: Record<string, string> = {
  streaming: "from-blue-600 to-cyan-400",
  cursos: "from-blue-500 to-sky-400",
  "social-media": "from-violet-500 to-fuchsia-400",
  servicios: "from-teal-500 to-cyan-400",
  software: "from-blue-800 to-blue-500",
  "gift-cards": "from-amber-500 to-yellow-400",
  "vpn-proxy": "from-slate-600 to-slate-500",
  gaming: "from-purple-600 to-fuchsia-500",
  ia: "from-violet-600 to-indigo-500",
  combos: "from-emerald-500 to-green-400",
};

function categorySlugFromName(name: string): string {
  const map: Record<string, string> = {
    "Streaming y entretenimiento": "streaming",
    "Cursos y educación": "cursos",
    "Social media": "social-media",
    "Servicios digitales": "servicios",
    "Software y herramientas": "software",
    "Gift cards": "gift-cards",
    "VPN & Proxy": "vpn-proxy",
    "Gaming": "gaming",
    "Inteligencia artificial": "ia",
    "Combos y promociones": "combos",
  };
  return map[name] || "streaming";
}

export function CartDrawer() {
  const {
    items, isOpen, closeCart, updateQuantity, removeItem, clearCart,
    openRequestPreview, contactConfig, appliedCoupon, applyCoupon,
  } = useStore();

  const [couponInput, setCouponInput] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState("");

  const rawSubtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const discountAmount = appliedCoupon ? (rawSubtotal * appliedCoupon.discount) / 100 : 0;
  const finalSubtotal = Math.max(0, rawSubtotal - discountAmount);
  const penSubtotal = (finalSubtotal * 3.5).toFixed(2);
  const currency = items[0]?.currency || "USD";

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;

    setCouponLoading(true);
    setCouponError("");

    try {
      const res = await fetch(`/api/promotions?code=${encodeURIComponent(couponInput.trim())}`);
      const data = await res.json();

      if (res.ok && data.valid && data.promotion) {
        applyCoupon({
          code: data.promotion.code,
          discount: data.promotion.discount,
          name: data.promotion.name,
        });
        setCouponInput("");
      } else {
        // Local fallback coupons if API not seeded
        const code = couponInput.trim().toUpperCase();
        if (code === "ZENTRIX10") {
          applyCoupon({ code: "ZENTRIX10", discount: 10, name: "Descuento 10%" });
          setCouponInput("");
        } else if (code === "ZENTRIX15") {
          applyCoupon({ code: "ZENTRIX15", discount: 15, name: "Descuento 15%" });
          setCouponInput("");
        } else if (code === "PROMO5") {
          applyCoupon({ code: "PROMO5", discount: 5, name: "Descuento 5%" });
          setCouponInput("");
        } else {
          setCouponError(data.error || "Cupón no válido o inactivo");
        }
      }
    } catch (err) {
      console.error("Error validating coupon:", err);
      setCouponError("Error al validar el cupón");
    } finally {
      setCouponLoading(false);
    }
  };

  const handlePrepareRequest = () => {
    openRequestPreview({
      products: items.map((i) => ({
        name: i.name,
        sku: i.sku,
        quantity: i.quantity,
        price: i.price,
        currency: i.currency,
      })),
      source: "cart",
    });
    closeCart();
  };

  return (
    <Sheet open={isOpen} onOpenChange={(o) => !o && closeCart()}>
      <SheetContent className="w-full sm:max-w-md p-0 flex flex-col gap-0 bg-white text-slate-900 shadow-2xl border-l border-slate-200">
        {/* Header */}
        <SheetHeader className="px-6 py-4 border-b border-slate-100 flex-row items-center justify-between space-y-0 bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <ShoppingBag className="size-5" />
            </div>
            <div>
              <SheetTitle className="text-base font-display font-black text-slate-900">Tu Carrito de Pedido</SheetTitle>
              <SheetDescription className="text-xs text-slate-500 font-display">
                {items.length} producto{items.length !== 1 ? "s" : ""} seleccionado{items.length !== 1 ? "s" : ""}
              </SheetDescription>
            </div>
          </div>
          <button onClick={closeCart} className="size-8 rounded-full bg-slate-200/70 hover:bg-slate-300 text-slate-700 flex items-center justify-center cursor-pointer">
            <X className="size-4" />
          </button>
        </SheetHeader>

        {/* Items List */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="size-20 rounded-full bg-blue-50 text-blue-400 flex items-center justify-center mb-4">
              <ShoppingBag className="size-9" />
            </div>
            <h3 className="font-display font-bold text-base text-slate-800 mb-1">Tu carrito está vacío</h3>
            <p className="text-xs text-slate-500 mb-5 max-w-xs">
              Explora nuestro catálogo y agrega productos digitales de calidad a tu pedido.
            </p>
            <Button onClick={closeCart} className="bg-blue-600 hover:bg-blue-700 text-white font-display font-bold rounded-xl text-xs h-10 px-6 tracking-wide cursor-pointer">
              Explorar Catálogo
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto no-scrollbar px-5 py-4 space-y-3">
              {items.map((item) => {
                const slug = categorySlugFromName(item.category);
                const iconName = ({
                  streaming: "Play", cursos: "GraduationCap", "social-media": "Share2",
                  servicios: "Cloud", software: "Code2", "gift-cards": "Gift",
                  "vpn-proxy": "ShieldCheck", gaming: "Gamepad2", ia: "BrainCircuit", combos: "Package",
                } as Record<string, string>)[slug] || "Play";

                return (
                  <div
                    key={item.productId}
                    className="flex gap-3.5 p-3 rounded-2xl border border-slate-100 bg-white shadow-xs"
                  >
                    {/* Thumbnail */}
                    <div
                      className={cn(
                        "size-14 shrink-0 rounded-xl bg-gradient-to-br flex items-center justify-center shadow-inner text-white",
                        categoryGradient[slug] || "from-blue-600 to-indigo-600"
                      )}
                    >
                      <CategoryIcon name={iconName} className="size-6 text-white" strokeWidth={1.5} />
                    </div>

                    {/* Product details */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-1">
                        <div className="min-w-0">
                          <h4 className="text-xs font-display font-bold text-slate-900 line-clamp-1 leading-snug">
                            {item.name}
                          </h4>
                          <span className="text-[10px] text-slate-400 font-mono">SKU: {item.sku}</span>
                        </div>
                        <button
                          onClick={() => removeItem(item.productId)}
                          className="size-6 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        {/* Stepper */}
                        <div className="inline-flex items-center rounded-lg border border-slate-200 overflow-hidden bg-slate-50 font-display font-bold">
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                            className="size-6 flex items-center justify-center hover:bg-slate-200/70 text-slate-600 transition-colors cursor-pointer"
                          >
                            <Minus className="size-2.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-black text-slate-800">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                            className="size-6 flex items-center justify-center hover:bg-slate-200/70 text-slate-600 transition-colors cursor-pointer"
                          >
                            <Plus className="size-2.5" />
                          </button>
                        </div>

                        {/* Price */}
                        <div className="text-right font-display">
                          <div className="text-xs font-black text-slate-900">
                            ${(item.price * item.quantity).toFixed(2)}
                          </div>
                          <div className="text-[10px] text-emerald-600 font-bold">
                            S/ {((item.price * item.quantity) * 3.5).toFixed(2)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Coupon Section */}
              <div className="pt-2 border-t border-slate-100">
                {appliedCoupon ? (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs font-display">
                    <div className="flex items-center gap-2">
                      <Tag className="size-4 text-emerald-600" />
                      <div>
                        <span className="font-black text-emerald-800">{appliedCoupon.code}</span>
                        <span className="text-emerald-600 ml-1 font-bold">({appliedCoupon.discount}% OFF aplicado)</span>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => applyCoupon(null)}
                      className="h-6 px-2 text-[10px] font-bold text-red-500 hover:bg-red-50 cursor-pointer"
                    >
                      Quitar
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="space-y-1.5">
                    <div className="flex gap-2">
                      <Input
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="Código de cupón (Ej: ZENTRIX10)"
                        className="h-9 text-xs font-semibold uppercase bg-white border-slate-200 text-slate-800 rounded-xl"
                      />
                      <Button
                        type="submit"
                        disabled={couponLoading || !couponInput.trim()}
                        className="h-9 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl cursor-pointer"
                      >
                        {couponLoading ? "..." : "Aplicar"}
                      </Button>
                    </div>
                    {couponError && (
                      <p className="text-[11px] text-red-500 font-medium font-display">{couponError}</p>
                    )}
                  </form>
                )}
              </div>

              <button
                onClick={clearCart}
                className="w-full text-center text-xs text-slate-400 hover:text-red-500 py-1 transition-colors font-display font-semibold cursor-pointer"
              >
                Vaciar todo el carrito
              </button>
            </div>

            {/* Footer Summary */}
            <div className="p-5 border-t border-slate-100 bg-slate-50 space-y-4 shrink-0 font-display">
              <div className="space-y-1.5 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal catálogo:</span>
                  <span className="font-bold text-slate-900">${rawSubtotal.toFixed(2)} USD</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Descuento cupón ({appliedCoupon.code}):</span>
                    <span>-${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between items-baseline text-sm font-black text-slate-900 pt-2 border-t border-slate-200">
                  <span>Total Informativo:</span>
                  <div className="text-right">
                    <span className="text-blue-600 text-base font-mono block">${finalSubtotal.toFixed(2)} USD</span>
                    <span className="text-xs text-emerald-600 font-bold font-mono block">S/ {penSubtotal} PEN</span>
                  </div>
                </div>
              </div>

              <p className="text-[10px] text-slate-400 text-center leading-tight">
                ℹ️ Solicitar no confirma venta. Un asesor verificará el stock y te enviará las credenciales.
              </p>

              <button
                onClick={handlePrepareRequest}
                className="w-full py-3.5 bg-slate-900 hover:bg-slate-950 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <FileText className="size-4 text-cyan-400" />
                <span>Preparar Solicitud</span>
              </button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
