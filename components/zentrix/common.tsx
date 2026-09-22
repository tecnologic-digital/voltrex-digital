'use client';
import {Sparkles,Monitor,GraduationCap,Play,Palette,ShieldCheck,Gamepad2,Rocket,Code2,Layers3,Music2,Zap,ArrowRight,Share2,Cloud,Gift,Package,HelpCircle,PackageSearch,Key,Tv,Cpu,Globe,Headphones,Film,BookOpen} from 'lucide-react';
import {Select,SelectContent,SelectItem,SelectTrigger,SelectValue} from '@/components/ui/select';
import {Empty,EmptyHeader,EmptyTitle,EmptyDescription} from '@/components/ui/empty';
import type {Product} from '@/lib/types';

export const icons = {
  sparkles: Sparkles,
  monitor: Monitor,
  graduation: GraduationCap,
  'graduation-cap': GraduationCap,
  play: Play,
  palette: Palette,
  shield: ShieldCheck,
  'shield-check': ShieldCheck,
  gamepad: Gamepad2,
  'gamepad-2': Gamepad2,
  rocket: Rocket,
  code: Code2,
  cloud: Cloud,
  gift: Gift,
  package: Package,
  'share-2': Share2,
  share: Share2,
  layers: Layers3,
  music: Music2,
  zap: Zap,
  key: Key,
  tv: Tv,
  cpu: Cpu,
  globe: Globe,
  headphones: Headphones,
  film: Film,
  'book-open': BookOpen,
  'help-circle': HelpCircle,
  'package-search': PackageSearch,
};

export const categoryGradients: Record<string, string> = {
  streaming: 'linear-gradient(135deg, #1E3A8A 0%, #3B82F6 100%)',
  cursos: 'linear-gradient(135deg, #1D4ED8 0%, #60A5FA 100%)',
  social: 'linear-gradient(135deg, #7C3AED 0%, #A78BFA 100%)',
  ia: 'linear-gradient(135deg, #6D28D9 0%, #8B5CF6 100%)',
  software: 'linear-gradient(135deg, #0F172A 0%, #2563EB 100%)',
  gaming: 'linear-gradient(135deg, #4338CA 0%, #818CF8 100%)',
  combos: 'linear-gradient(135deg, #047857 0%, #10B981 100%)',
  vpn: 'linear-gradient(135deg, #334155 0%, #64748B 100%)',
};

export function Icon({name, ...rest}: {name: string; size?: number; className?: string}) {
  const C = icons[name as keyof typeof icons] || Sparkles;
  return <C {...rest} />;
}

export function Logo() {
  return (
    <a href="/" className="flex items-center gap-3 group shrink-0" aria-label="ZENTRIX DIGITAL, inicio">
      <div className="size-11 sm:size-12 rounded-2xl bg-slate-950/80 border border-blue-500/30 p-1 flex items-center justify-center shadow-[0_0_20px_rgba(37,99,235,0.4)] group-hover:scale-105 transition-transform overflow-hidden">
        <img
          src="/logo.png"
          alt="Zentrix Digital Logo"
          className="w-full h-full object-contain"
        />
      </div>
      <div>
        <div className="flex items-center gap-1.5">
          <span className="font-display font-black text-xl sm:text-2xl tracking-tight text-white">ZENTRIX</span>
          <span className="font-display font-extrabold text-xs px-1.5 py-0.5 bg-[#2563EB] text-white rounded tracking-wide">DIGITAL</span>
        </div>
        <span className="text-[10px] text-slate-400 tracking-wider hidden sm:block font-medium">MARKETPLACE AUTORIZADO</span>
      </div>
    </a>
  );
}

export function Picker({
  value,
  onChange,
  options,
  label,
  className = '',
}: {
  value: string;
  onChange: (v: string) => void;
  options: {value: string; label: string}[];
  label: string;
  className?: string;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className={'zx-select ' + className}>
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function ProductArt({product, large = false}: {product: Product; large?: boolean}) {
  const bg = categoryGradients[product.category.toLowerCase()] || product.color || 'linear-gradient(135deg, #1E293B, #0F172A)';
  return (
    <div
      className={'product-art ' + (large ? 'large' : '')}
      style={{'--art': bg, background: bg} as React.CSSProperties}
    >
      {product.gallery[0] ? (
        <img src={product.gallery[0]} alt={product.name} loading="lazy" />
      ) : (
        <>
          <span className="art-meta">ZENTRIX OFFICIAL</span>
          <span className="art-icon">
            <Icon name={product.icon} size={large ? 96 : 52} />
          </span>
          <span className="art-bottom">
            {product.category.toUpperCase()}
            <ArrowRight size={18} />
          </span>
        </>
      )}
    </div>
  );
}

export function EmptyState({title, text}: {title: string; text: string}) {
  return (
    <Empty className="empty-box">
      <EmptyHeader>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{text}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

export async function api<T>(path: string, body?: unknown, method = 'POST'): Promise<T> {
  const res = await fetch('/api/' + path, {
    method: body === undefined ? 'GET' : method,
    credentials: 'same-origin',
    headers: body === undefined ? {} : {'Content-Type': 'application/json'},
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = (await res.json()) as {error?: string};
  if (!res.ok) throw new Error(data.error || 'No se pudo completar la solicitud.');
  return data as T;
}
