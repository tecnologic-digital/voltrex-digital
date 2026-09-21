"use client";

import { LayoutGrid } from "lucide-react";
import { useStore } from "@/store/use-store";
import { getCategoryIcon } from "@/lib/category-icons";
import type { Category } from "@/lib/types";
import { cn } from "@/lib/utils";

export function CategoryPills({ categories }: { categories?: Category[] }) {
  const { selectedCategories, toggleCategory, clearCategories } = useStore();

  const fallback = [
    { name: "Streaming", slug: "streaming", icon: "Play", gradient: "from-blue-600 to-blue-500", order: 1 },
    { name: "Cursos", slug: "cursos", icon: "GraduationCap", gradient: "from-blue-500 to-sky-400", order: 2 },
    { name: "Social media", slug: "social-media", icon: "Share2", gradient: "from-violet-500 to-purple-400", order: 3 },
    { name: "Servicios", slug: "servicios", icon: "Cloud", gradient: "from-teal-500 to-cyan-400", order: 4 },
    { name: "Software", slug: "software", icon: "Code2", gradient: "from-blue-800 to-blue-600", order: 5 },
    { name: "Gift cards", slug: "gift-cards", icon: "Gift", gradient: "from-amber-500 to-yellow-400", order: 6 },
    { name: "VPN & Proxy", slug: "vpn-proxy", icon: "ShieldCheck", gradient: "from-slate-600 to-slate-500", order: 7 },
    { name: "Gaming", slug: "gaming", icon: "Gamepad2", gradient: "from-purple-600 to-fuchsia-500", order: 8 },
    { name: "IA", slug: "ia", icon: "BrainCircuit", gradient: "from-violet-600 to-indigo-500", order: 9 },
    { name: "Combos", slug: "combos", icon: "Package", gradient: "from-emerald-500 to-green-400", order: 10 },
  ];

  const cats = categories || fallback;

  return (
    <div className="container mx-auto max-w-7xl px-4">
      <div className="bg-white rounded-2xl shadow-xl shadow-blue-900/10 border border-slate-100 p-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {/* "All" pill */}
          <button
            onClick={clearCategories}
            className={cn(
              "shrink-0 flex items-center gap-2 px-4 h-10 rounded-xl text-sm font-medium transition-all whitespace-nowrap",
              selectedCategories.length === 0
                ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                : "bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-700 border border-slate-200"
            )}
          >
            <LayoutGrid className="size-4" />
            Todos
          </button>

          {cats.map((cat) => {
            const Icon = getCategoryIcon(cat.icon);
            const active = selectedCategories.includes(cat.slug);
            return (
              <button
                key={cat.slug}
                onClick={() => toggleCategory(cat.slug)}
                className={cn(
                  "shrink-0 flex items-center gap-2 px-4 h-10 rounded-xl text-sm font-medium transition-all whitespace-nowrap",
                  active
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                    : "bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-700 border border-slate-200"
                )}
              >
                <Icon className="size-4" />
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
