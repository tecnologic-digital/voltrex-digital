"use client";

import { useEffect, useState } from "react";
import { Phone, ArrowUp, ShoppingBag } from "lucide-react";
import { useStore } from "@/store/use-store";

export function FloatingButtons() {
  const { items, openCart, contactConfig, loadContactConfig } = useStore();
  const [showTop, setShowTop] = useState(false);
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);

  useEffect(() => {
    if (!contactConfig) loadContactConfig();
  }, [contactConfig, loadContactConfig]);

  useEffect(() => {
    const handler = () => setShowTop(window.scrollY > 400);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const rawPhone = (contactConfig?.supportWhatsapp || "+51 935 245 236").replace(/[^0-9]/g, "");
  const whatsappUrl = `https://wa.me/${rawPhone}?text=${encodeURIComponent("Hola Zentrix Digital, deseo consultar sobre sus productos.")}`;

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3 pointer-events-none [&>*]:pointer-events-auto">
      {/* Scroll to Top */}
      {showTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="size-11 rounded-full bg-white text-slate-700 shadow-xl border border-slate-200 flex items-center justify-center hover:bg-slate-50 hover:text-blue-600 transition-all cursor-pointer"
          aria-label="Volver arriba"
        >
          <ArrowUp className="size-5" />
        </button>
      )}

      {/* Floating WhatsApp with hover text */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="group relative flex items-center gap-2 px-4 py-3.5 bg-[#25D366] text-white rounded-full shadow-2xl shadow-emerald-950/40 hover:scale-105 transition-all"
        aria-label="Atención WhatsApp"
      >
        <span className="absolute -inset-1 rounded-full bg-[#25D366] opacity-40 animate-ping pointer-events-none" />
        <Phone className="size-5" />
        <span className="font-bold text-xs tracking-tight hidden group-hover:inline transition-all font-display">
          Atención WhatsApp ({contactConfig?.supportWhatsapp || "+51 935 245 236"})
        </span>
      </a>

      {/* Mobile Cart Floating */}
      <button
        onClick={openCart}
        className="lg:hidden size-12 rounded-full bg-blue-600 text-white shadow-xl flex items-center justify-center relative cursor-pointer"
        aria-label="Carrito"
      >
        <ShoppingBag className="size-5" />
        {itemCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-amber-400 text-slate-900 text-[10px] font-black flex items-center justify-center shadow">
            {itemCount}
          </span>
        )}
      </button>
    </div>
  );
}
