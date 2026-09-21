"use client";

import { useState, useEffect } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ShieldCheck, CheckCircle2, Star, Clock, FileText, Mail,
  MessageSquare, HelpCircle, AlertCircle, ShoppingBag,
  ExternalLink, ChevronRight, X, Sparkles, Shield, ArrowRight,
  Headphones, Lock, Phone, Send,
} from "lucide-react";
import { useStore } from "@/store/use-store";
import { cn } from "@/lib/utils";
import type { Product, Review } from "@/lib/types";

export function ProviderPanel() {
  const { providerOpen, closeProvider, openDetail, openHelpCenter } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (providerOpen) {
      let isMounted = true;
      const loadProviderProducts = async () => {
        try {
          setLoading(true);
          const res = await fetch("/api/products?limit=5");
          const data = await res.json();
          if (isMounted && data.products) setProducts(data.products);
        } catch (e) {
          console.error(e);
        } finally {
          if (isMounted) setLoading(false);
        }
      };
      loadProviderProducts();
      return () => {
        isMounted = false;
      };
    }
  }, [providerOpen]);

  return (
    <Dialog open={providerOpen} onOpenChange={(o) => !o && closeProvider()}>
      <DialogContent className="max-w-6xl max-h-[92vh] overflow-y-auto p-0 gap-0 scrollbar-thin bg-[#f8fafc] text-slate-900 rounded-2xl shadow-2xl">
        <DialogHeader className="sr-only">
          <DialogTitle>Perfil Oficial del Proveedor - ZENTRIX DIGITAL</DialogTitle>
          <DialogDescription>Información del vendedor verificado, catálogo publicado y reseñas de clientes</DialogDescription>
        </DialogHeader>

        {/* Top Header Bar matching Image 2 */}
        <div className="px-6 py-3.5 border-b border-slate-200/80 bg-white flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="hover:text-slate-800 cursor-pointer">Inicio</span>
            <ChevronRight className="size-3 text-slate-400" />
            <span className="hover:text-slate-800 cursor-pointer">Proveedores</span>
            <ChevronRight className="size-3 text-slate-400" />
            <span className="text-slate-900 font-bold">ZENTRIX DIGITAL</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={closeProvider}
            className="size-8 text-slate-400 hover:text-slate-700"
          >
            <X className="size-4" />
          </Button>
        </div>

        {/* Main Content Area */}
        <div className="p-6 md:p-8 space-y-6">
          {/* Hero Profile Banner matching Image 2 */}
          <div className="p-6 md:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm flex flex-col md:flex-row items-start md:items-center gap-6">
            {/* Big Blue Shield Logo */}
            <div className="size-24 md:size-28 rounded-3xl bg-blue-50 border-2 border-blue-100 flex items-center justify-center text-blue-600 shadow-inner shrink-0">
              <Shield className="size-14" />
            </div>

            {/* Provider Info */}
            <div className="flex-1 space-y-2.5">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
                  ZENTRIX DIGITAL
                </h1>
                <Badge className="bg-blue-50 text-blue-700 border border-blue-200/80 font-bold text-xs px-3 py-1 flex items-center gap-1.5 rounded-xl">
                  <ShieldCheck className="size-4 text-blue-600" />
                  Proveedor verificado
                </Badge>
              </div>

              <p className="text-xs md:text-sm text-slate-600 max-w-2xl leading-relaxed">
                Ofrecemos productos digitales autorizados con entrega segura e inmediata. Comprometidos con la calidad, la transparencia y la satisfacción del cliente.
              </p>

              {/* Status Badges matching Image 2 */}
              <div className="flex flex-wrap items-center gap-4 text-xs font-semibold pt-1">
                <span className="flex items-center gap-1.5 text-emerald-600">
                  <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                  Disponible ahora
                </span>
                <span className="flex items-center gap-1.5 text-slate-600">
                  <Clock className="size-3.5 text-slate-400" />
                  Responde rápido
                </span>
                <span className="flex items-center gap-1.5 text-blue-600">
                  <ShieldCheck className="size-3.5 text-blue-500" />
                  Cumple con las políticas
                </span>
              </div>
            </div>
          </div>

          {/* 3 Top Action Cards matching Image 2 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Card 1: Proveedor verificado */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-5 text-blue-600" />
                <h3 className="font-bold text-slate-900 text-sm">Proveedor verificado</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Este proveedor ha completado nuestro proceso de verificación de identidad y cumplimiento. Esto ayuda a garantizar transacciones más seguras en la plataforma.
              </p>
            </div>

            {/* Card 2: Atención directa */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-3">
              <h3 className="font-bold text-slate-900 text-sm">Atención directa</h3>
              <p className="text-xs text-slate-500">Canales habilitados para brindarte soporte.</p>
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2 text-slate-700">
                  <MessageSquare className="size-4 text-blue-600 shrink-0" />
                  <div>
                    <span className="font-semibold block">Mensajes del marketplace</span>
                    <span className="text-[11px] text-slate-400">Respuesta rápida</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Mail className="size-4 text-blue-600 shrink-0" />
                  <div>
                    <span className="font-semibold block">Correo electrónico</span>
                    <span className="text-[11px] text-slate-400">Soporte por correo</span>
                  </div>
                </div>
                <div
                  onClick={() => {
                    closeProvider();
                    openHelpCenter();
                  }}
                  className="flex items-center gap-2 text-blue-600 hover:text-blue-700 cursor-pointer pt-1 font-semibold"
                >
                  <HelpCircle className="size-4 shrink-0" />
                  <span>Centro de ayuda (Guías y preguntas)</span>
                </div>
              </div>
            </div>

            {/* Card 3: Políticas y contacto */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-2.5">
              <h3 className="font-bold text-slate-900 text-sm">Políticas y contacto</h3>
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2 text-slate-700">
                  <FileText className="size-4 text-slate-400 shrink-0" />
                  <div>
                    <span className="font-semibold block">Política de envíos digitales</span>
                    <span className="text-[11px] text-slate-400">Entrega inmediata</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Clock className="size-4 text-slate-400 shrink-0" />
                  <div>
                    <span className="font-semibold block">Política de reembolsos</span>
                    <span className="text-[11px] text-slate-400">Devoluciones según política</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <FileText className="size-4 text-slate-400 shrink-0" />
                  <div>
                    <span className="font-semibold block">Términos del proveedor</span>
                    <span className="text-[11px] text-slate-400">Consulta los términos</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-amber-600 font-semibold pt-1">
                  <AlertCircle className="size-4 shrink-0" />
                  <span>Reportar un problema</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Grid: Productos Publicados (Left) + Reseñas Verificadas (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Productos Publicados */}
            <div className="lg:col-span-8 p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="size-5 text-blue-600" />
                  <h3 className="font-bold text-slate-900 text-base">Productos publicados</h3>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {products.map((prod) => (
                  <div
                    key={prod.id}
                    className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-blue-300 shadow-sm flex flex-col justify-between space-y-3 transition-all"
                  >
                    <div className="aspect-square rounded-xl bg-blue-100/60 flex items-center justify-center text-blue-600">
                      <ShieldCheck className="size-8" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 line-clamp-2 leading-tight">
                        {prod.name}
                      </h4>
                      <span className="text-[10px] text-slate-400 block mt-0.5">Autorizado</span>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => {
                        closeProvider();
                        openDetail(prod.id);
                      }}
                      className="w-full h-8 text-[11px] font-semibold bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white rounded-xl transition-colors"
                    >
                      Ver producto
                    </Button>
                  </div>
                ))}
              </div>

              <div className="pt-2 text-center">
                <button
                  onClick={closeProvider}
                  className="text-xs font-bold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
                >
                  Ver todos los productos <ChevronRight className="size-3.5" />
                </button>
              </div>
            </div>

            {/* Right Column: Reseñas Verificadas */}
            <div className="lg:col-span-4 p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Star className="size-5 text-amber-500 fill-amber-500" />
                  <h3 className="font-bold text-slate-900 text-base">Reseñas verificadas</h3>
                </div>
                <span className="text-xs text-blue-600 font-semibold cursor-pointer">Ver todas</span>
              </div>

              <div className="p-2.5 bg-blue-50/70 rounded-xl text-[11px] text-blue-800 flex items-center gap-2">
                <ShieldCheck className="size-4 text-blue-600 shrink-0" />
                <span>Estas reseñas provienen de compras verificadas en la plataforma.</span>
              </div>

              <div className="space-y-4">
                {[
                  { author: "Carlos M.", stars: 5, comment: "Entrega instantánea y credenciales 100% funcionales. Excelente atención." },
                  { author: "Agencia Digital Pro", stars: 5, comment: "Compramos un lote de 20 cuentas para nuestro equipo de trabajo. Todo perfecto." },
                  { author: "Valeria R.", stars: 5, comment: "El soporte respondió en menos de 5 minutos por WhatsApp. Muy recomendado." },
                ].map((rev, idx) => (
                  <div key={idx} className="space-y-1.5 border-b border-slate-100 last:border-0 pb-3">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: rev.stars }).map((_, i) => (
                        <Star key={i} className="size-3.5 text-amber-400 fill-amber-400" />
                      ))}
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed font-medium">"{rev.comment}"</p>
                    <span className="text-[11px] text-slate-400 font-mono">— {rev.author}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Trust Footer matching Image 2 */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <ShieldCheck className="size-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Transacciones seguras</h4>
                <p className="text-[11px] text-slate-500">Tus compras están protegidas</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="size-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <CheckCircle2 className="size-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Proveedores verificados</h4>
                <p className="text-[11px] text-slate-500">Evaluamos el cumplimiento</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="size-10 rounded-2xl bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0">
                <Lock className="size-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Privacidad protegida</h4>
                <p className="text-[11px] text-slate-500">Tu información segura</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="size-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <Headphones className="size-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Soporte disponible</h4>
                <p className="text-[11px] text-slate-500">Nuestro equipo está listo</p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
