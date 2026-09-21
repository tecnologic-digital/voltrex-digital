"use client";

import { useEffect, useState } from "react";
import {
  Search, ShoppingCart, ChevronDown, ShieldCheck, BadgeCheck,
  Lock, HelpCircle, UserCog, Store, LogOut, User, Phone, Send,
  LayoutGrid, PackageSearch, X
} from "lucide-react";
import { useStore } from "@/store/use-store";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export function Header() {
  const {
    items, searchQuery, setSearch, openCart,
    openHelpCenter, openAdmin, openProvider, openRestockModal,
    userRole, logout, loadContactConfig, contactConfig,
    toggleCategory, clearCategories,
  } = useStore();

  const [categories, setCategories] = useState<{ id: string; name: string; slug: string; icon: string }[]>([]);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  useEffect(() => {
    loadContactConfig();
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => {
        if (d.categories) setCategories(d.categories);
      })
      .catch(() => {});
  }, [loadContactConfig]);

  const roleLabel = userRole === "ceo" ? "CEO" : userRole === "provider" ? "Proveedor" : null;

  return (
    <header className="sticky top-0 z-40 bg-slate-900 border-b border-slate-800 text-white shadow-xl">
      {/* Top trust / notification bar */}
      <div className="bg-[#0B0F19] text-slate-300 text-xs py-2 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4 text-[11px] sm:text-xs">
            <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <span className="size-2 rounded-full bg-emerald-400 animate-ping inline-block" />
              Sistema de entrega express activo
            </span>
            <span className="hidden md:inline-flex items-center gap-1 text-slate-400">
              <ShieldCheck className="size-3.5 text-blue-400" />
              Garantía de reposición en todas las cuentas
            </span>
          </div>
          <div className="flex items-center gap-4 text-[11px] sm:text-xs">
            <span className="hidden sm:inline text-slate-400">Canales oficiales:</span>
            <a
              href={`https://wa.me/${(contactConfig?.supportWhatsapp || "+51935245236").replace(/[^0-9]/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-emerald-400 transition-colors flex items-center gap-1"
            >
              <Phone className="size-3 text-emerald-400" />
              <span>{contactConfig?.supportWhatsapp || "+51 935 245 236"}</span>
            </a>
            <a
              href={`https://t.me/${(contactConfig?.supportTelegram || "@zentrix_soporte").replace("@", "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-sky-400 transition-colors flex items-center gap-1"
            >
              <Send className="size-3 text-sky-400" />
              <span>{contactConfig?.supportTelegram || "@zentrix_soporte"}</span>
            </a>
            <button
              onClick={openHelpCenter}
              className="text-blue-300 hover:text-white underline ml-2 cursor-pointer"
            >
              Ayuda & FAQ
            </button>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-3">
          {/* Logo Brand */}
          <a href="#" className="flex items-center gap-3 group shrink-0">
            <div className="size-11 sm:size-12 rounded-2xl bg-slate-950/80 border border-blue-500/30 p-1 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform overflow-hidden">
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
              <div className="hidden size-full rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 items-center justify-center font-black text-white text-lg">
                Z
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display font-black text-xl sm:text-2xl tracking-tight text-white">ZENTRIX</span>
                <span className="font-display font-extrabold text-xs px-1.5 py-0.5 bg-blue-600 text-white rounded tracking-wide">DIGITAL</span>
              </div>
              <span className="text-[10px] text-slate-400 tracking-wider hidden sm:block">MARKETPLACE AUTORIZADO</span>
            </div>
          </a>

          {/* Header Search Bar */}
          <div className="flex-1 max-w-lg hidden lg:block mx-4">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar cuentas, software, licencias, cursos..."
                className="w-full bg-white text-slate-900 placeholder-slate-400 text-sm rounded-xl pl-10 pr-9 py-2.5 font-medium border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
              />
              <Search className="size-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
              {searchQuery && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-full p-1"
                >
                  <X className="size-3" />
                </button>
              )}
            </div>
          </div>

          {/* Header Actions: Navigation & Role Status & Cart */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Explore / Categorías Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-200 hover:text-white px-3 py-2 rounded-lg hover:bg-slate-800/80 transition-colors cursor-pointer">
                  <LayoutGrid className="size-4 text-blue-400" />
                  <span className="hidden sm:inline">Explorar</span>
                  <ChevronDown className="size-3.5 text-slate-400" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-100 p-2 z-50">
                <DropdownMenuLabel className="text-[10px] font-bold text-slate-400 px-3 py-1 uppercase tracking-wider">
                  Categorías
                </DropdownMenuLabel>
                <div className="space-y-0.5 max-h-48 overflow-y-auto no-scrollbar">
                  <DropdownMenuItem
                    onClick={() => {
                      clearCategories();
                      const el = document.getElementById("marketplace");
                      el?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="cursor-pointer font-semibold"
                  >
                    📦 Todos los productos
                  </DropdownMenuItem>
                  {categories.map((cat) => (
                    <DropdownMenuItem
                      key={cat.slug}
                      onClick={() => {
                        clearCategories();
                        toggleCategory(cat.slug);
                        const el = document.getElementById("marketplace");
                        el?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="cursor-pointer text-xs"
                    >
                      {cat.name}
                    </DropdownMenuItem>
                  ))}
                </div>

                <DropdownMenuSeparator className="my-1" />
                <DropdownMenuLabel className="text-[10px] font-bold text-slate-400 px-3 py-1 uppercase tracking-wider">
                  Paneles & Ayuda
                </DropdownMenuLabel>
                <DropdownMenuItem onClick={openHelpCenter} className="cursor-pointer text-xs font-semibold text-slate-700 hover:text-blue-600">
                  <HelpCircle className="size-4 text-blue-500 mr-2" />
                  Centro de Ayuda
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => openRestockModal()} className="cursor-pointer text-xs font-semibold text-slate-700 hover:text-amber-600">
                  <PackageSearch className="size-4 text-amber-500 mr-2" />
                  Solicitar Restock / Mayorista
                </DropdownMenuItem>

                <DropdownMenuSeparator className="my-1" />
                {userRole === "guest" ? (
                  <>
                    <DropdownMenuItem onClick={openAdmin} className="cursor-pointer text-xs text-blue-600">
                      <UserCog className="size-4 mr-2" /> Acceso CEO / Admin
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={openProvider} className="cursor-pointer text-xs text-violet-600">
                      <Store className="size-4 mr-2" /> Acceso Proveedor
                    </DropdownMenuItem>
                  </>
                ) : (
                  <>
                    {userRole === "ceo" && (
                      <DropdownMenuItem onClick={openAdmin} className="cursor-pointer text-xs text-blue-600">
                        <UserCog className="size-4 mr-2" /> Panel CEO
                      </DropdownMenuItem>
                    )}
                    {userRole === "provider" && (
                      <DropdownMenuItem onClick={openProvider} className="cursor-pointer text-xs text-violet-600">
                        <Store className="size-4 mr-2" /> Panel Proveedor
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem onClick={logout} className="cursor-pointer text-xs text-red-600">
                      <LogOut className="size-4 mr-2" /> Cerrar sesión
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Role Badge when active */}
            {roleLabel && (
              <button
                onClick={() => {
                  if (userRole === "ceo") openAdmin();
                  if (userRole === "provider") openProvider();
                }}
                className={cn(
                  "hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all shadow-sm",
                  userRole === "ceo"
                    ? "bg-blue-600 text-white shadow-blue-500/30 hover:bg-blue-700"
                    : "bg-violet-600 text-white shadow-violet-500/30 hover:bg-violet-700"
                )}
              >
                <span className="size-2 rounded-full bg-white animate-pulse" />
                <span>Panel {roleLabel}</span>
              </button>
            )}

            {/* Cart Button with Count Badge */}
            <button
              onClick={openCart}
              className="relative flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-semibold text-xs sm:text-sm px-3.5 sm:px-4 py-2.5 rounded-xl shadow-lg shadow-blue-950/40 hover:shadow-blue-500/40 transition-all active:scale-95 cursor-pointer"
            >
              <ShoppingCart className="size-4 sm:size-5" />
              <span className="hidden md:inline font-bold">Carrito</span>
              <span className="bg-amber-400 text-slate-900 font-extrabold text-[11px] size-5 rounded-full flex items-center justify-center shadow">
                {itemCount}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="pb-3 lg:hidden">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar cuentas, software, cursos..."
              className="w-full bg-white text-slate-900 placeholder-slate-400 text-xs sm:text-sm rounded-xl pl-9 pr-4 py-2 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <Search className="size-4 text-slate-400 absolute left-3 top-2.5" />
          </div>
        </div>
      </div>
    </header>
  );
}
