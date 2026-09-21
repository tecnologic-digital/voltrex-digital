"use client";

import { useState, useEffect } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Search, Home, ChevronRight, Headphones, MessageSquare,
  Lock, FileText, Cookie, Package, ShieldCheck, ArrowRight,
  HelpCircle, X, CheckCircle2, Info, Sparkles, BookOpen,
  Bell, Lightbulb, ArrowLeft, Calendar, Zap, RefreshCw,
  ExternalLink, Layers, Smartphone, KeyRound, AlertTriangle,
} from "lucide-react";
import { useStore } from "@/store/use-store";
import { cn } from "@/lib/utils";

const faqs = [
  { q: "¿Cómo creo una cuenta en ZENTRIX DIGITAL?", a: "Para comprar no es obligatorio crear una cuenta previa: puedes agregar productos al carrito y coordinar la entrega directamente vía WhatsApp o Telegram. Para proveedores y administradores, el acceso se realiza mediante las credenciales oficiales autorizadas." },
  { q: "¿Cómo realizo una compra segura?", a: "Navega por nuestro marketplace, selecciona los productos o cuentas que necesitas, añádelos al carrito y haz clic en 'Continuar por WhatsApp o Telegram'. Un asesor validará la disponibilidad y te enviará las credenciales con garantía oficial." },
  { q: "¿Cómo puedo vender en ZENTRIX DIGITAL?", a: "Si eres proveedor de servicios o productos digitales autorizados, puedes solicitar tu verificación oficial. Una vez validada tu identidad y estándares de servicio, obtendrás acceso a tu catálogo dedicado." },
  { q: "¿Qué métodos de pago están disponibles?", a: "Aceptamos transferencias bancarias locales, billeteras electrónicas digitales (Yape, Plin, Mercado Pago, Nequi), USDT / Criptomonedas y pasarelas de pago según tu país de residencia." },
  { q: "¿Cómo gestiono una devolución?", a: "Todos nuestros productos cuentan con garantía de acceso. Si tienes algún inconveniente con una cuenta o servicio, contáctanos a soporte por WhatsApp o Telegram con tu SKU y recibirás reposición inmediata o reembolso." },
];

const policies = [
  { icon: Lock, title: "Privacidad", desc: "Conoce cómo protegemos tus datos y tu privacidad.", color: "bg-blue-50 text-blue-600" },
  { icon: FileText, title: "Términos", desc: "Consulta los términos y condiciones de uso.", color: "bg-indigo-50 text-indigo-600" },
  { icon: Cookie, title: "Cookies", desc: "Información sobre el uso de cookies en la plataforma.", color: "bg-cyan-50 text-cyan-600" },
  { icon: Package, title: "Devoluciones", desc: "Conoce nuestra política de devoluciones y garantías.", color: "bg-emerald-50 text-emerald-600" },
];

const helpCenterUpdates = [
  {
    id: "funciones",
    category: "Nuevas Funciones",
    icon: Sparkles,
    badgeColor: "bg-blue-500/10 text-blue-600 border-blue-200",
    iconBg: "bg-blue-600 text-white",
    date: "Agosto 2026",
    title: "Nuevas funciones y mejoras en la plataforma",
    description: "Optimizaciones de experiencia para clientes y panel administrativo.",
    items: [
      "Panel CEO 2.0 con edición de carteles de productos, descripciones completas y control de inventario en tiempo real.",
      "Asignación y visualización de portadas reales de catálogo para cursos, suscripciones y licencias.",
      "Generador automático de SKU inteligente para cada nuevo producto registrado en SQLite.",
      "Sistema de cálculo de descuentos porcentuales en vivo para promociones y cupones especiales.",
      "Canales de entrega express integrados vía WhatsApp y Telegram con verificación de stock.",
    ],
  },
  {
    id: "guias",
    category: "Guías & Artículos",
    icon: BookOpen,
    badgeColor: "bg-purple-500/10 text-purple-600 border-purple-200",
    iconBg: "bg-purple-600 text-white",
    date: "Agosto 2026",
    title: "Actualizaciones en artículos y guías de ayuda",
    description: "Manuales paso a paso para activación, canje y resolución inmediata.",
    items: [
      "Guía paso a paso para la activación y acceso a suscripciones digitales (Streaming, IA y VPNs).",
      "Manual de canje y activación de Gift Cards (Steam, Xbox, PlayStation) y licencias de software.",
      "Guía de acceso a cursos digitales: visualización de temarios, módulos, proyectos y acreditación.",
      "Protocolo de verificación de cuentas y perfiles de proveedores autorizados.",
    ],
  },
  {
    id: "plataforma",
    category: "Cambios en Plataforma",
    icon: Zap,
    badgeColor: "bg-amber-500/10 text-amber-600 border-amber-200",
    iconBg: "bg-amber-600 text-white",
    date: "Agosto 2026",
    title: "Cambios importantes en la plataforma Zentrix",
    description: "Mejoras en la seguridad, estabilidad y rendimiento de transacciones.",
    items: [
      "Garantía de acceso 100% extendida en todos los productos con soporte de reposición inmediata.",
      "Infraestructura de almacenamiento y base de datos con persistencia local permanente y velocidad de carga ultrarrápida.",
      "Nuevo sistema de navegación con filtros por precio, stock, proveedores oficiales y categorías.",
      "Transparencia en auditoría: bitácora inmutable de eventos administrativos y compras.",
    ],
  },
  {
    id: "faqs",
    category: "Preguntas Frecuentes",
    icon: HelpCircle,
    badgeColor: "bg-emerald-500/10 text-emerald-600 border-emerald-200",
    iconBg: "bg-emerald-600 text-white",
    date: "Agosto 2026",
    title: "Nuevas preguntas frecuentes añadidas al Centro de Ayuda",
    description: "Respuestas directas a las inquietudes más comunes de nuestra comunidad.",
    items: [
      "¿Cómo recibir soporte prioritario por WhatsApp o Telegram si tengo una duda antes de comprar?",
      "¿Cómo aplicar cupones de descuento automáticos en el carrito de compras?",
      "¿Cuáles son los pasos para solicitar pedidos mayoristas y lotes de restock?",
      "¿Cómo funciona la reposición de credenciales en caso de requerir soporte técnico?",
    ],
  },
  {
    id: "soluciones",
    category: "Soluciones & Tips",
    icon: Lightbulb,
    badgeColor: "bg-cyan-500/10 text-cyan-600 border-cyan-200",
    iconBg: "bg-cyan-600 text-white",
    date: "Agosto 2026",
    title: "Recomendaciones y soluciones a problemas comunes",
    description: "Consejos clave para garantizar una experiencia óptima y segura.",
    items: [
      "Recomendación de seguridad: No cambiar las contraseñas principales en servicios compartidos con garantía activa.",
      "Solución de visualización: Si no visualizas los últimos cambios de catálogo, recarga el navegador con Ctrl + F5.",
      "Verificación de compras: Conserva siempre tu número de SKU para recibir atención prioritaria en soporte.",
      "Consejo móvil: Puedes abrir el carrito y coordinar pedidos directamente desde cualquier dispositivo móvil o tablet.",
    ],
  },
  {
    id: "avisos",
    category: "Avisos de Soporte",
    icon: Bell,
    badgeColor: "bg-rose-500/10 text-rose-600 border-rose-200",
    iconBg: "bg-rose-600 text-white",
    date: "Agosto 2026",
    title: "Avisos relevantes relacionados con soporte y asistencia",
    description: "Información oficial de canales de comunicación y seguridad.",
    items: [
      "Atención y soporte oficial disponible 24/7 a través de nuestros enlaces autorizados de WhatsApp y Telegram.",
      "Prevención de fraudes: Zentrix Digital únicamente opera a través de los canales oficiales listados en la plataforma.",
      "Línea de contacto directo con el CEO disponible para alianzas, proveedores y ventas corporativas.",
    ],
  },
];

export function HelpCenterDialog() {
  const { helpCenterOpen, closeHelpCenter, contactConfig, loadContactConfig } = useStore();
  const [view, setView] = useState<"main" | "updates">("main");
  const [search, setSearch] = useState("");
  const [updateCategory, setUpdateCategory] = useState("all");

  useEffect(() => {
    if (helpCenterOpen && !contactConfig) {
      loadContactConfig();
    }
  }, [helpCenterOpen, contactConfig, loadContactConfig]);

  const handleClose = () => {
    setView("main");
    setSearch("");
    setUpdateCategory("all");
    closeHelpCenter();
  };

  const filteredFaqs = faqs.filter(
    (f) => f.q.toLowerCase().includes(search.toLowerCase()) || f.a.toLowerCase().includes(search.toLowerCase())
  );

  const filteredUpdates = helpCenterUpdates.filter((up) => {
    const matchesCat = updateCategory === "all" || up.id === updateCategory;
    const matchesSearch =
      up.title.toLowerCase().includes(search.toLowerCase()) ||
      up.description.toLowerCase().includes(search.toLowerCase()) ||
      up.items.some((it) => it.toLowerCase().includes(search.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  const supportWhatsapp = contactConfig?.supportWhatsapp || "+51 935 245 236";
  const supportTelegram = contactConfig?.supportTelegram || "@zentrix_soporte";

  const whatsappUrl = `https://wa.me/${supportWhatsapp.replace(/[^0-9]/g, "")}`;
  const telegramUrl = `https://t.me/${supportTelegram.replace("@", "")}`;

  return (
    <Dialog open={helpCenterOpen} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="max-w-6xl max-h-[92vh] overflow-y-auto p-0 gap-0 scrollbar-thin bg-white text-slate-900 rounded-3xl shadow-2xl border-0">
        <DialogHeader className="sr-only">
          <DialogTitle>
            {view === "updates" ? "Novedades del Centro de Ayuda" : "Ayuda y políticas"}
          </DialogTitle>
          <DialogDescription>
            Centro de ayuda, soporte y actualizaciones de la plataforma Zentrix Digital
          </DialogDescription>
        </DialogHeader>

        {/* Top Breadcrumb Header */}
        <div className="px-6 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70 sticky top-0 z-20 backdrop-blur-md">
          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
            <button
              onClick={() => setView("main")}
              className="flex items-center gap-1 hover:text-blue-600 transition-colors"
            >
              <Home className="size-3.5 text-slate-400" />
              <span>Ayuda y políticas</span>
            </button>
            {view === "updates" && (
              <>
                <ChevronRight className="size-3 text-slate-400" />
                <span className="text-blue-600 font-bold">Novedades del Centro de Ayuda</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            {view === "updates" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setView("main")}
                className="h-8 text-xs border-slate-200 text-slate-700 hover:bg-slate-100 gap-1.5 rounded-xl font-semibold"
              >
                <ArrowLeft className="size-3.5" />
                Volver al Centro de Ayuda
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={closeHelpCenter}
              className="size-8 text-slate-400 hover:text-slate-700 rounded-xl"
            >
              <X className="size-4" />
            </Button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* VIEW 1: VISTA DE NOVEDADES DEL CENTRO DE AYUDA (NUEVA SECCIÓN REQUERIDA)  */}
        {/* ========================================================================= */}
        {view === "updates" ? (
          <div className="p-6 md:p-8 space-y-6">
            {/* Header Banner */}
            <div className="rounded-3xl bg-gradient-to-r from-[#030917] via-[#0b1b3d] to-[#04122d] text-white p-6 md:p-8 relative overflow-hidden shadow-xl border border-blue-900/40">
              <div
                className="absolute inset-0 opacity-20 pointer-events-none"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 70% 30%, rgba(59,130,246,0.6) 0%, transparent 60%)",
                }}
              />
              <div className="relative z-10 max-w-3xl space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-semibold">
                  <Sparkles className="size-3.5 text-blue-400" />
                  Centro de Ayuda v2.0 • Novedades & Recursos
                </div>
                <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">
                  Novedades del Centro de Ayuda
                </h1>
                <p className="text-xs md:text-sm text-slate-300 leading-relaxed max-w-2xl">
                  Accede a las <strong>últimas actualizaciones, mejoras, guías de soporte y avisos relevantes</strong>.
                  Mantente informado sobre los cambios recientes y aprovecha al máximo todos los recursos de asistencia de Zentrix Digital.
                </p>
              </div>
            </div>

            {/* Category Filter Tabs & Search */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
                {[
                  { id: "all", label: "Todas las Novedades" },
                  { id: "funciones", label: "✨ Funciones" },
                  { id: "guias", label: "📚 Guías" },
                  { id: "plataforma", label: "⚡ Plataforma" },
                  { id: "faqs", label: "❓ Preguntas" },
                  { id: "soluciones", label: "💡 Soluciones" },
                  { id: "avisos", label: "📢 Avisos" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setUpdateCategory(tab.id)}
                    className={cn(
                      "px-3.5 py-1.5 text-xs font-bold rounded-xl whitespace-nowrap transition-all",
                      updateCategory === tab.id
                        ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar en novedades..."
                  className="w-full h-9 pl-9 pr-3 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Updates Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              {filteredUpdates.map((update) => {
                const IconComponent = update.icon;
                return (
                  <div
                    key={update.id}
                    className="p-5 md:p-6 bg-white border border-slate-200 rounded-3xl shadow-sm hover:shadow-md hover:border-blue-300 transition-all flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className={cn("size-9 rounded-xl flex items-center justify-center shadow-sm", update.iconBg)}>
                            <IconComponent className="size-4.5" />
                          </div>
                          <Badge variant="outline" className={cn("text-[11px] font-bold px-2.5 py-0.5", update.badgeColor)}>
                            {update.category}
                          </Badge>
                        </div>
                        <span className="text-[11px] font-mono font-semibold text-slate-400 flex items-center gap-1">
                          <Calendar className="size-3" />
                          {update.date}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-base font-bold text-slate-900 leading-snug">
                          {update.title}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                          {update.description}
                        </p>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-slate-100">
                        {update.items.map((item, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                            <CheckCircle2 className="size-3.5 text-blue-600 shrink-0 mt-0.5" />
                            <span className="leading-relaxed">{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Fast Assistance Bar */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <Headphones className="size-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">¿Tienes dudas adicionales o necesitas ayuda personalizada?</h4>
                  <p className="text-[11px] text-slate-600">Nuestro equipo de soporte oficial te atiende de forma directa en WhatsApp y Telegram.</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
                >
                  <MessageSquare className="size-3.5" />
                  WhatsApp
                </a>
                <a
                  href={telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md shadow-blue-600/20"
                >
                  <Headphones className="size-3.5" />
                  Telegram
                </a>
              </div>
            </div>
          </div>
        ) : (
          /* ========================================================================= */
          /* VIEW 2: VISTA PRINCIPAL DEL CENTRO DE AYUDA Y POLÍTICAS                    */
          /* ========================================================================= */
          <>
            {/* Main Header */}
            <div className="px-6 pt-6 pb-2">
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">Ayuda y políticas</h1>
              <p className="text-xs text-slate-500 mt-1 max-w-xl leading-relaxed">
                Encuentra respuestas, ponte en contacto con nuestro equipo y consulta nuestras políticas para comprar y vender con confianza.
              </p>
            </div>

            {/* Hero Search Banner */}
            <div className="px-6 py-4">
              <div className="rounded-2xl bg-gradient-to-r from-[#030917] via-[#0b1b3d] to-[#030917] text-white p-8 relative overflow-hidden shadow-xl border border-blue-900/30">
                <div
                  className="absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle at 50% 50%, rgba(59,130,246,0.5) 0%, transparent 70%)",
                  }}
                />
                <div className="max-w-2xl mx-auto text-center relative z-10 space-y-4">
                  <h2 className="text-2xl font-bold tracking-tight">¿Cómo podemos ayudarte?</h2>
                  <p className="text-xs text-blue-200">Busca respuestas en nuestro centro de ayuda.</p>
                  <div className="relative max-w-xl mx-auto">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Buscar artículos, guías y políticas..."
                      className="w-full h-12 pl-11 pr-4 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 text-xs shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Info Banner & 2 Action Cards */}
            <div className="px-6 py-2 grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Info Card */}
              <div className="p-4 rounded-2xl bg-blue-50/80 border border-blue-100 flex items-start gap-3">
                <div className="size-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Info className="size-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900">Estamos aquí para ayudarte</h3>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                    Nuestro equipo de soporte responde en el menor tiempo posible durante nuestro horario de atención.
                  </p>
                </div>
              </div>

              {/* Contact Support Card */}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-2xl bg-white border border-slate-200/90 hover:border-blue-500 shadow-sm flex items-center justify-between group transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Headphones className="size-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900">Contactar soporte</h3>
                    <p className="text-[11px] text-slate-500">Abre una solicitud y te responderemos</p>
                  </div>
                </div>
                <ChevronRight className="size-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
              </a>

              {/* Messaging Card */}
              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-2xl bg-white border border-slate-200/90 hover:border-blue-500 shadow-sm flex items-center justify-between group transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <MessageSquare className="size-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900">Mensajería</h3>
                    <p className="text-[11px] text-slate-500">Envía y gestiona tus consultas</p>
                  </div>
                </div>
                <ChevronRight className="size-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
              </a>
            </div>

            {/* 2 Main Columns */}
            <div className="px-6 py-4 grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column: Preguntas Frecuentes */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <HelpCircle className="size-4 text-blue-600" />
                  <h2 className="text-sm font-bold text-slate-900">Preguntas frecuentes</h2>
                </div>
                <Accordion type="single" collapsible className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                  {filteredFaqs.map((faq, i) => (
                    <AccordionItem key={i} value={`item-${i}`} className="border-b border-slate-100 last:border-0">
                      <AccordionTrigger className="px-4 py-3 text-xs font-bold text-slate-900 hover:no-underline hover:bg-slate-50 text-left">
                        {faq.q}
                      </AccordionTrigger>
                      <AccordionContent className="px-4 pb-3 text-xs text-slate-600 leading-relaxed">
                        {faq.a}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>

              {/* Right Column: Políticas */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="size-4 text-blue-600" />
                  <h2 className="text-sm font-bold text-slate-900">Políticas</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {policies.map((p, i) => (
                    <div
                      key={i}
                      className="p-4 bg-white border border-slate-200/90 rounded-2xl hover:border-blue-500 shadow-sm flex flex-col justify-between space-y-3 transition-all cursor-pointer group"
                    >
                      <div className="size-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <p.icon className="size-5" />
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-slate-900 mb-1">{p.title}</h3>
                        <p className="text-[11px] text-slate-500 leading-relaxed">{p.desc}</p>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-blue-600 font-semibold group-hover:gap-1.5 transition-all">
                        <ChevronRight className="size-3.5" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Banner with interactive 'Ver novedades del centro de ayuda' button */}
            <div className="px-6 pb-6 pt-2">
              <div className="bg-slate-50 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="size-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                    <CheckCircle2 className="size-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900">Tu experiencia es importante</h3>
                    <p className="text-[11px] text-slate-600">
                      Trabajamos cada día para ofrecerte una plataforma segura, confiable y transparente.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setView("updates")}
                  className="text-xs text-blue-600 hover:text-blue-700 font-bold flex items-center gap-1 shrink-0 group transition-colors cursor-pointer"
                >
                  Ver novedades del centro de ayuda
                  <ArrowRight className="size-3.5 ml-0.5 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

