"use client";

import { useMemo } from "react";
import { Search, ArrowRight } from "lucide-react";
import { useStore } from "@/store/use-store";

export function Hero() {
  const { searchQuery, setSearch } = useStore();

  // Generate deterministic background particles
  const particles = useMemo(
    () =>
      Array.from({ length: 24 }).map((_, i) => ({
        id: i,
        left: `${(i * 37) % 100}%`,
        top: `${(i * 53) % 100}%`,
        size: `${2 + (i % 4)}px`,
        delay: `${(i * 0.3) % 8}s`,
        duration: `${6 + (i % 5)}s`,
        color: i % 3 === 0 ? "#00D4FF" : i % 3 === 1 ? "#3B82F6" : "#8B5CF6",
      })),
    []
  );

  return (
    <section className="relative bg-slate-900 text-white overflow-hidden py-12 sm:py-16 lg:py-20 border-b border-slate-800">
      {/* Animated particles */}
      <div className="absolute inset-0 pointer-events-none opacity-40">
        {particles.map((p) => (
          <span
            key={p.id}
            className="particle absolute rounded-full"
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              boxShadow: `0 0 ${parseInt(p.size) * 3}px ${p.color}`,
              animationDelay: p.delay,
              animationDuration: p.duration,
            }}
          />
        ))}
      </div>

      {/* Radial glow blurs */}
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-blue-600/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-10 w-[400px] h-[250px] bg-cyan-400/15 blur-[100px] rounded-full pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-xs sm:text-sm font-semibold text-blue-200 mb-6 shadow-inner">
          <span className="size-2 rounded-full bg-cyan-400 animate-ping" />
          <span className="text-white">Catálogo Actualizado 2026</span>
          <span className="text-slate-400">|</span>
          <span className="text-amber-300 font-bold">Entrega Instantánea</span>
        </div>

        {/* Headline */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-display font-black tracking-tight leading-tight max-w-4xl mx-auto mb-5">
          Productos Digitales Autorizados con{" "}
          <span className="bg-gradient-to-r from-blue-400 via-sky-300 to-cyan-400 bg-clip-text text-transparent">
            Garantía Inmediata
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-sm sm:text-base lg:text-lg text-slate-300 max-w-2xl mx-auto mb-8 font-normal leading-relaxed">
          Streaming premium, licencias de software original, cursos de formación, herramientas de inteligencia artificial y combos al mejor precio verificado.
        </p>

        {/* Search bar */}
        <div className="max-w-2xl mx-auto">
          <div className="p-1.5 sm:p-2 bg-white rounded-2xl shadow-2xl shadow-slate-950/60 border-2 border-white/90 flex items-center gap-2 transition-all focus-within:ring-4 focus-within:ring-blue-500/40">
            <div className="pl-3 text-slate-400">
              <Search className="size-5 text-blue-600" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="¿Qué servicio o cuenta estás buscando hoy? Ej: Netflix, ChatGPT, Office..."
              className="w-full bg-transparent text-slate-900 placeholder-slate-400 text-sm sm:text-base font-semibold focus:outline-none px-2 py-2"
            />
            <button
              onClick={() => {
                const el = document.getElementById("marketplace");
                el?.scrollIntoView({ behavior: "smooth" });
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl transition-all shadow-md shrink-0 flex items-center gap-2 cursor-pointer"
            >
              <span>Buscar</span>
              <ArrowRight className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
