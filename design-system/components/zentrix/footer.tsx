"use client";

import { Phone, Send, Mail, ShieldCheck, BadgeCheck } from "lucide-react";
import { useStore } from "@/store/use-store";

export function Footer() {
  const {
    openHelpCenter,
    openRestockModal,
    openAdmin,
    openProvider,
    toggleCategory,
    clearCategories,
    contactConfig,
  } = useStore();

  const phone = (contactConfig?.supportWhatsapp || "+51 935 245 236");
  const rawPhone = phone.replace(/[^0-9]/g, "");
  const telegram = (contactConfig?.supportTelegram || "@zentrix_soporte");
  const rawTelegram = telegram.replace("@", "");

  const handleCategoryClick = (slug: string) => {
    clearCategories();
    toggleCategory(slug);
    const el = document.getElementById("marketplace");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer className="bg-[#0B0F19] text-slate-400 text-xs border-t border-slate-800 pt-12 pb-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* CTA Top Strip for Wholesale */}
        <div className="bg-gradient-to-r from-blue-900/60 via-slate-900 to-slate-950 p-6 sm:p-8 rounded-3xl border border-blue-500/20 mb-12 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
          <div className="space-y-1 text-center md:text-left">
            <h3 className="text-xl sm:text-2xl font-display font-black text-white">
              ¿Necesitas compras por mayor o cuentas exclusivas?
            </h3>
            <p className="text-xs sm:text-sm text-slate-300">
              Nuestros asesores VIP te atienden de forma personalizada por WhatsApp o Telegram.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => openRestockModal()}
              className="px-5 py-3 rounded-xl bg-white text-slate-950 font-bold text-xs hover:bg-slate-100 transition-all shadow-md cursor-pointer"
            >
              Solicitar Lote Mayorista
            </button>
            <a
              href={`https://wa.me/${rawPhone}?text=Hola%20Zentrix%20Digital,%20deseo%20consultar%20por%20compras%20al%20por%20mayor%20o%20lotes%20exclusivos.`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-xl bg-[#25D366] text-white font-bold text-xs hover:bg-emerald-600 transition-all shadow-md flex items-center gap-2"
            >
              <Phone className="size-4" />
              <span>Asesor WhatsApp</span>
            </a>
          </div>
        </div>

        {/* 5 Columns Footer Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
          {/* Col 1: Brand Info */}
          <div className="col-span-2 md:col-span-2 space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="size-14 sm:size-16 rounded-2xl bg-slate-950/90 border border-blue-500/30 p-1.5 flex items-center justify-center shadow-lg shadow-blue-500/20 overflow-hidden shrink-0 hover:scale-105 transition-transform">
                <img
                  src="/logo.png"
                  alt="Zentrix Digital Logo"
                  className="size-full object-contain filter drop-shadow-md"
                  onError={(e) => {
                    (e.currentTarget as HTMLElement).style.display = "none";
                    const next = (e.currentTarget.nextElementSibling as HTMLElement);
                    if (next) next.style.display = "flex";
                  }}
                />
                <div className="hidden size-full rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 items-center justify-center font-black text-white text-xl">
                  Z
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display font-black text-2xl sm:text-3xl tracking-tight text-white">ZENTRIX</span>
                  <span className="font-display font-extrabold text-xs px-2 py-0.5 bg-blue-600 text-white rounded-md tracking-wide">DIGITAL</span>
                </div>
                <span className="text-[11px] text-slate-400 font-medium tracking-wider block mt-0.5">MARKETPLACE AUTORIZADO</span>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed pr-6">
              Plataforma líder en distribución de cuentas autorizadas, cursos oficiales, software con licencia y herramientas digitales de alto rendimiento.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href={`https://wa.me/${rawPhone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="size-8 rounded-lg bg-slate-900 hover:bg-blue-600 text-slate-400 hover:text-white flex items-center justify-center transition-colors border border-slate-800"
                title={`WhatsApp: ${phone}`}
              >
                <Phone className="size-4" />
              </a>
              <a
                href={`https://t.me/${rawTelegram}`}
                target="_blank"
                rel="noopener noreferrer"
                className="size-8 rounded-lg bg-slate-900 hover:bg-sky-600 text-slate-400 hover:text-white flex items-center justify-center transition-colors border border-slate-800"
                title={`Telegram: ${telegram}`}
              >
                <Send className="size-4" />
              </a>
              <a
                href="mailto:soporte@zentrix.digital"
                className="size-8 rounded-lg bg-slate-900 hover:bg-purple-600 text-slate-400 hover:text-white flex items-center justify-center transition-colors border border-slate-800"
                title="soporte@zentrix.digital"
              >
                <Mail className="size-4" />
              </a>
            </div>
          </div>

          {/* Col 2: Categorías */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Categorías</h4>
            <ul className="space-y-2">
              <li>
                <button onClick={() => handleCategoryClick("streaming")} className="hover:text-white transition-colors cursor-pointer text-left">
                  Streaming & Video
                </button>
              </li>
              <li>
                <button onClick={() => handleCategoryClick("cursos")} className="hover:text-white transition-colors cursor-pointer text-left">
                  Cursos & Educación
                </button>
              </li>
              <li>
                <button onClick={() => handleCategoryClick("software")} className="hover:text-white transition-colors cursor-pointer text-left">
                  Software & Licencias
                </button>
              </li>
              <li>
                <button onClick={() => handleCategoryClick("ia")} className="hover:text-white transition-colors cursor-pointer text-left">
                  Inteligencia Artificial
                </button>
              </li>
              <li>
                <button onClick={() => handleCategoryClick("combos")} className="hover:text-white transition-colors cursor-pointer text-left">
                  Combos con Descuento
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Soporte & Ayuda */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Soporte</h4>
            <ul className="space-y-2">
              <li>
                <button onClick={openHelpCenter} className="hover:text-white transition-colors cursor-pointer text-left">
                  Centro de Ayuda
                </button>
              </li>
              <li>
                <button onClick={openHelpCenter} className="hover:text-white transition-colors cursor-pointer text-left">
                  Garantía & Devoluciones
                </button>
              </li>
              <li>
                <button onClick={() => openRestockModal()} className="hover:text-white transition-colors cursor-pointer text-left">
                  Solicitar Restock
                </button>
              </li>
              <li>
                <button onClick={openProvider} className="hover:text-white transition-colors cursor-pointer text-left">
                  Portal Proveedores
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Legal & Acceso */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Legal & Paneles</h4>
            <ul className="space-y-2">
              <li>
                <button onClick={openHelpCenter} className="hover:text-white transition-colors cursor-pointer text-left">
                  Términos de Servicio
                </button>
              </li>
              <li>
                <button onClick={openHelpCenter} className="hover:text-white transition-colors cursor-pointer text-left">
                  Política de Privacidad
                </button>
              </li>
              <li>
                <button onClick={openAdmin} className="text-blue-400 hover:underline cursor-pointer text-left">
                  Acceso CEO / Admin
                </button>
              </li>
              <li>
                <button onClick={openProvider} className="text-purple-400 hover:underline cursor-pointer text-left">
                  Acceso Proveedor
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-800/80 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <div>
            © 2026 ZENTRIX DIGITAL. Todos los derechos reservados. Marketplace de productos autorizados.
          </div>
          <div className="flex items-center gap-3">
            <span>Métodos aceptados:</span>
            <span className="px-2 py-0.5 bg-slate-900 border border-slate-800 rounded font-semibold text-slate-300">
              Yape / Plin
            </span>
            <span className="px-2 py-0.5 bg-slate-900 border border-slate-800 rounded font-semibold text-slate-300">
              Transferencias
            </span>
            <span className="px-2 py-0.5 bg-slate-900 border border-slate-800 rounded font-semibold text-slate-300">
              USDT / Crypto
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
