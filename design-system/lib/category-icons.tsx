"use client";

import {
  Play, GraduationCap, Share2, Cloud, Code2, Gift,
  ShieldCheck, Gamepad2, BrainCircuit, Package, LayoutGrid, type LucideIcon,
} from "lucide-react";

const categoryIcons: Record<string, LucideIcon> = {
  Play, GraduationCap, Share2, Cloud, Code2, Gift,
  ShieldCheck, Gamepad2, BrainCircuit, Package,
};

export function getCategoryIcon(name: string): LucideIcon {
  return categoryIcons[name] || LayoutGrid;
}

export function CategoryIcon({
  name,
  className,
  strokeWidth = 2,
}: {
  name: string;
  className?: string;
  strokeWidth?: number;
}) {
  const Cmp = categoryIcons[name] || LayoutGrid;
  return <Cmp className={className} strokeWidth={strokeWidth} />;
}
