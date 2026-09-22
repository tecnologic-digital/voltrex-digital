'use client';
import {useEffect, useState, useRef, useMemo} from 'react';
import {
  Search,
  Bot,
  ShoppingBag,
  ShoppingCart,
  Heart,
  ArrowUpRight,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Check,
  Minus,
  Plus,
  Trash2,
  MessageCircle,
  Menu,
  SlidersHorizontal,
  LayoutGrid,
  Layers3,
  X,
  ShieldCheck,
  Headphones,
  Globe,
  Mail,
  LockKeyhole,
  Copy,
  Package,
  Clock,
  CheckCircle2,
  RotateCcw,
  Wallet,
  Loader2,
  Zap,
  Star,
  Sparkles,
  Phone,
  Send,
  HelpCircle,
  PackageSearch,
  RotateCw,
  FileText,
  Smartphone,
} from 'lucide-react';
import {Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription} from '@/components/ui/sheet';
import {Checkbox} from '@/components/ui/checkbox';
import {Accordion, AccordionItem, AccordionTrigger, AccordionContent} from '@/components/ui/accordion';
import {Tabs, TabsList, TabsTrigger, TabsContent} from '@/components/ui/tabs';
import {Pagination, PaginationContent, PaginationItem, PaginationLink} from '@/components/ui/pagination';
import {Skeleton} from '@/components/ui/skeleton';
import {Toaster} from '@/components/ui/sonner';
import {toast} from 'sonner';
import {Logo, Icon, Picker, ProductArt, EmptyState, api} from './common';
import {defaultSettings} from '@/lib/defaults';
import {displayPrice, whatsappLink} from '@/lib/commerce';
import type {Catalog, Product, CartItem, Settings, Category} from '@/lib/types';

type View = 'home' | 'market' | 'promos' | 'cursos' | 'favorites' | 'product' | 'checkout' | 'help' | 'contact' | 'legal';

const FAQs = [
  [
    '¿Necesito crear una cuenta para comprar?',
    'No. Explora el catálogo, agrega tus productos al carrito y completa tus datos de contacto al solicitar el pedido. No hay registro obligatorio ni contraseñas.',
  ],
  [
    '¿Cómo se completa mi pedido?',
    'Revisa tu carrito y envía la solicitud por WhatsApp con un solo clic. Allí coordinamos disponibilidad inmediata, método de pago y entrega en vivo.',
  ],
  [
    '¿Cómo recibo mi producto?',
    'La entrega es 100% digital e instantánea. Recibes tus credenciales, licencias o accesos directamente por WhatsApp o correo electrónico.',
  ],
  [
    '¿Qué métodos de pago puedo usar?',
    'Aceptamos Yape, Plin, transferencias bancarias (BCP, BBVA, Interbank) y métodos internacionales. Los datos de pago se confirman en el chat.',
  ],
  [
    '¿Tienen garantía los productos?',
    'Sí. Todas las cuentas y licencias cuentan con garantía total de reposición durante el periodo contratado con soporte técnico prioritario.',
  ],
  [
    '¿Por qué veo productos de ejemplo?',
    'Mientras la tienda está en demostración, el catálogo sirve para probar la navegación y el carrito sin generar cobros reales.',
  ],
];

function MatrixBackground() {
  return (
    <div className="matrix-container absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-0">
      {Array.from({ length: 5 }).map((_, pIdx) => (
        <div key={pIdx} className="matrix-pattern">
          {Array.from({ length: 40 }).map((_, cIdx) => (
            <div key={cIdx} className="matrix-column" />
          ))}
        </div>
      ))}
    </div>
  );
}

const DEFAULT_PROVIDERS = [
  { id: 'techstream-hub', name: 'TechStream Hub', verified: true },
  { id: 'edupro-academy', name: 'EduPro Academy', verified: true },
  { id: 'softwarehouse', name: 'SoftWarehouse', verified: true },
  { id: 'ai-solutions', name: 'AI Solutions Co', verified: true },
  { id: 'securenet-vpn', name: 'SecureNet VPN', verified: true },
];

function TopCategoryBar({
  categories,
  selectedCategory,
  onSelectCategory,
  totalProductsCount,
  categoryCountMap,
}: {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (id: string) => void;
  totalProductsCount: number;
  categoryCountMap: Record<string, number>;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 280;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  return (
    <div className="relative mb-6 lg:mb-8 group">
      {/* Botón desplazar izquierda */}
      <button
        type="button"
        onClick={() => scroll('left')}
        aria-label="Desplazar categorías a la izquierda"
        className="hidden md:flex absolute -left-3 top-1/2 -translate-y-1/2 z-10 size-8 rounded-full bg-slate-900/95 border border-slate-700 text-slate-300 hover:text-white hover:bg-blue-600 hover:border-blue-500 items-center justify-center shadow-lg shadow-black/60 transition-all cursor-pointer opacity-0 group-hover:opacity-100"
      >
        <ChevronLeft size={16} />
      </button>

      {/* Contenedor horizontal de píldoras de categoría */}
      <div
        ref={scrollRef}
        className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth py-1 px-0.5"
      >
        {/* Píldora 'Todas las categorías' */}
        <button
          type="button"
          onClick={() => onSelectCategory('all')}
          className={`galaxy-btn shrink-0 ${selectedCategory === 'all' ? 'active' : ''}`}
        >
          <span className="galaxy-btn__content">
            <Layers3 className={`galaxy-btn__icon ${selectedCategory === 'all' ? 'text-cyan-300' : 'text-[#067DF5]'}`} />
            <span className={`galaxy-btn__text ${selectedCategory === 'all' ? 'text-white' : 'text-[#B6BDC4]'}`}>Todas las categorías</span>
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded-full font-extrabold ${
                selectedCategory === 'all' ? 'bg-white/20 text-white border border-white/30' : 'bg-[#232830] text-[#9AA1AA] border border-[#3D434D]'
              }`}
            >
              {totalProductsCount}
            </span>
          </span>
          <span className="galaxy-btn__glow"></span>
          <span className="galaxy-btn__stars"></span>
        </button>

        {/* Cada categoría */}
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          const count = categoryCountMap[cat.id] || 0;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`galaxy-btn shrink-0 ${isSelected ? 'active' : ''}`}
            >
              <span className="galaxy-btn__content">
                <Icon
                  name={cat.icon}
                  size={14}
                  className={`galaxy-btn__icon ${isSelected ? 'text-cyan-300' : 'text-[#067DF5]'}`}
                />
                <span className={`galaxy-btn__text ${isSelected ? 'text-white' : 'text-[#B6BDC4]'}`}>{cat.name}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-extrabold ${
                    isSelected ? 'bg-white/20 text-white border border-white/30' : 'bg-[#232830] text-[#9AA1AA] border border-[#3D434D]'
                  }`}
                >
                  {count}
                </span>
              </span>
              <span className="galaxy-btn__glow"></span>
              <span className="galaxy-btn__stars"></span>
            </button>
          );
        })}
      </div>

      {/* Botón desplazar derecha */}
      <button
        type="button"
        onClick={() => scroll('right')}
        aria-label="Desplazar categorías a la derecha"
        className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 size-8 rounded-full bg-slate-900/95 border border-slate-700 text-slate-300 hover:text-white hover:bg-blue-600 hover:border-blue-500 items-center justify-center shadow-lg shadow-black/60 transition-all cursor-pointer opacity-0 group-hover:opacity-100"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}

function FiltersSidebar({
  maxPrice,
  onMaxPriceChange,
  currency,
  selectedTag,
  onToggleTag,
  stockOnly,
  onToggleStock,
  verifiedOnly,
  onToggleVerified,
  selectedProvider,
  onSelectProvider,
  onResetFilters,
}: {
  maxPrice: number;
  onMaxPriceChange: (p: number) => void;
  currency: string;
  selectedTag: string | null;
  onToggleTag: (t: string | null) => void;
  stockOnly: boolean;
  onToggleStock: (v: boolean) => void;
  verifiedOnly: boolean;
  onToggleVerified: (v: boolean) => void;
  selectedProvider: string | null;
  onSelectProvider: (p: string | null) => void;
  onResetFilters: () => void;
}) {
  return (
    <aside className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <h3 className="font-display font-bold text-sm text-slate-900 flex items-center gap-2">
          <SlidersHorizontal className="size-4 text-slate-900" />
          <span>Filtrar Productos</span>
        </h3>
        <button
          type="button"
          onClick={onResetFilters}
          className="text-xs text-slate-400 hover:text-black font-medium cursor-pointer transition-colors"
        >
          Restablecer
        </button>
      </div>

      {/* Precio Máximo */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Precio Máximo
          </label>
          <span className="text-xs font-extrabold text-slate-950 font-display">
            {currency === 'USD' ? `$${maxPrice} USD` : `S/ ${maxPrice} PEN`}
          </span>
        </div>
        <input
          type="range"
          min="5"
          max="100"
          step="5"
          value={maxPrice}
          onChange={(e) => onMaxPriceChange(Number(e.target.value))}
          className="w-full accent-black cursor-pointer h-1.5 bg-slate-200 rounded-lg appearance-none"
        />
        <div className="flex justify-between text-[10px] text-slate-400 font-medium mt-1">
          <span>{currency === 'USD' ? '$5' : 'S/ 5'}</span>
          <span>{currency === 'USD' ? '$50' : 'S/ 50'}</span>
          <span>{currency === 'USD' ? '$100+' : 'S/ 100+'}</span>
        </div>
      </div>

      {/* Etiquetas Especiales */}
      <div className="pt-4 border-t border-slate-100">
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
          Etiquetas Especiales
        </label>
        <div className="flex flex-wrap gap-1.5">
          {[
            { tag: 'OFERTA', label: '🔥 Ofertas' },
            { tag: 'INSTANT', label: '⚡ Instantáneo' },
            { tag: 'MAYORISTA', label: '📦 Mayorista' },
            { tag: 'NUEVO', label: '✨ Nuevo' },
          ].map((item) => {
            const isActive = selectedTag === item.tag;
            return (
              <button
                key={item.tag}
                type="button"
                onClick={() => onToggleTag(isActive ? null : item.tag)}
                className={`text-xs px-2.5 py-1 rounded-lg border font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-black border-black text-white shadow-sm'
                    : 'border-slate-200 text-slate-600 hover:border-black hover:text-black bg-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Availability & Verified Filters */}
      <div className="pt-4 border-t border-slate-100 space-y-2.5">
        <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700 hover:text-slate-900 select-none">
          <input
            type="checkbox"
            checked={stockOnly}
            onChange={(e) => onToggleStock(e.target.checked)}
            className="rounded text-black focus:ring-black size-4 cursor-pointer accent-black"
          />
          <span>Solo productos en stock</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700 hover:text-slate-900 select-none">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => onToggleVerified(e.target.checked)}
            className="rounded text-black focus:ring-black size-4 cursor-pointer accent-black"
          />
          <span>Solo proveedores verificados (🛡️)</span>
        </label>
      </div>

      {/* Proveedores */}
      <div className="pt-4 border-t border-slate-100">
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
          Proveedores
        </label>
        <div className="space-y-1 max-h-40 overflow-y-auto pr-1 no-scrollbar">
          {DEFAULT_PROVIDERS.map((p) => {
            const isSelected = selectedProvider === p.id;
            return (
              <label
                key={p.id}
                className={`flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-50 cursor-pointer text-xs transition-colors ${
                  isSelected ? 'bg-slate-100 font-semibold text-black' : 'text-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="provider-sidebar"
                  checked={isSelected}
                  onChange={() => onSelectProvider(isSelected ? null : p.id)}
                  onClick={() => {
                    if (isSelected) onSelectProvider(null);
                  }}
                  className="text-black focus:ring-black size-3.5 accent-black cursor-pointer"
                />
                <span className="truncate flex items-center gap-1 font-medium">
                  {p.name}
                  {p.verified && <ShieldCheck className="size-3.5 text-black shrink-0" />}
                </span>
              </label>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

function ProductFloatingModal({
  product,
  tab,
  onTabChange,
  onClose,
  onAddToCart,
  money,
  whatsappNumber,
}: {
  product: Product;
  tab: 'detalles' | 'requisitos' | 'terminos';
  onTabChange: (t: 'detalles' | 'requisitos' | 'terminos') => void;
  onClose: () => void;
  onAddToCart: () => void;
  money: (amount: number) => string;
  whatsappNumber: string;
}) {
  const detailLines = useMemo(() => {
    const lines: string[] = [];
    if (product.features && product.features.length > 0) {
      product.features.forEach((f) => {
        const trimmed = f.trim();
        if (trimmed) lines.push(trimmed);
      });
    }
    if (lines.length === 0 && product.description) {
      lines.push(product.description);
    }
    if (lines.length === 0) {
      lines.push('📱💻 Puedes ingresar desde Celular, Tablet o PC (solo 1 dispositivo).');
      lines.push('🌍 Servicio disponible y funcional en cualquier país.');
    }
    return lines;
  }, [product]);

  const requisitosLines = useMemo(() => {
    const lines: string[] = [];
    if (product.delivery) {
      const rawLines = product.delivery.split('\n').map((l) => l.trim()).filter(Boolean);
      rawLines.forEach((l) => {
        const lower = l.toLowerCase();
        if (
          lower !== 'plazo a confirmar por whatsapp' &&
          lower !== 'entrega ~15 min' &&
          lower !== 'entrega ~5 min'
        ) {
          lines.push(l.startsWith('✅') || l.startsWith('⚡') || l.startsWith('✔️') || l.startsWith('•') ? l : `✅ ${l}`);
        }
      });
    }
    if (lines.length === 0) {
      lines.push('✅ Ninguno');
    }
    return lines;
  }, [product]);

  const terminosLines = useMemo(() => {
    const lines: string[] = [];
    if (product.warranty) {
      const rawLines = product.warranty.split('\n').map((l) => l.trim()).filter(Boolean);
      rawLines.forEach((l) => {
        const lower = l.toLowerCase();
        if (
          lower !== 'condiciones a confirmar antes del pago' &&
          lower !== 'condiciones a confirmar'
        ) {
          lines.push(l);
        }
      });
    }
    if (lines.length === 0) {
      lines.push('🔒 Acceso válido únicamente para 1 dispositivo.');
      lines.push('🚫 Prohibido cambiar el plan o modificar la cuenta.');
      lines.push('⚠️ No ingresar solo a "probar el servicio". Si eres vendedor, entrégalo directamente al cliente.');
      lines.push('👤 El perfil es PRIVADO, con PIN y PERFIL ya asignados (prohibido cambiarlos).');
    }
    return lines;
  }, [product]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl bg-[#0c101c] border border-slate-700/90 shadow-[0_25px_60px_rgba(0,0,0,0.95)] p-5 sm:p-6 text-left animate-in zoom-in-95 duration-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Row */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-purple-400 font-extrabold text-[11px] tracking-widest uppercase">
              {tab === 'detalles'
                ? 'DETALLES'
                : tab === 'requisitos'
                ? 'REQUISITOS'
                : 'TERMINOS Y CONDICIONES'}
            </span>
            <h3 className="text-base sm:text-lg font-black text-white font-display mt-1 leading-snug uppercase">
              {product.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="size-8 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            aria-label="Cerrar modal"
          >
            <X size={16} />
          </button>
        </div>

        {/* Subtitle / Explanatory label */}
        <p className="text-xs text-slate-400 mt-2 mb-3 leading-relaxed">
          {tab === 'detalles'
            ? 'Información registrada en Detalles Adicionales para este producto.'
            : tab === 'requisitos'
            ? 'Información registrada en Requerimientos para este producto.'
            : 'Información registrada en Términos y Condiciones para este producto.'}
        </p>

        {/* 3 Interactive Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-900/90 border border-slate-800 rounded-xl mb-3.5">
          <button
            type="button"
            onClick={() => onTabChange('detalles')}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              tab === 'detalles'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-900/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Search size={13} />
            <span>Detalles</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange('requisitos')}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              tab === 'requisitos'
                ? 'bg-rose-600 text-white shadow-md shadow-rose-900/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bot size={13} />
            <span>Requisitos</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange('terminos')}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              tab === 'terminos'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText size={13} />
            <span>Términos</span>
          </button>
        </div>

        {/* Content Box */}
        <div className="bg-[#131929] border border-slate-800/90 rounded-xl p-4 sm:p-5 max-h-[260px] overflow-y-auto space-y-2.5">
          {tab === 'detalles' && (
            <div className="space-y-2.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
              {detailLines.map((line, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <span className="leading-relaxed">{line}</span>
                </div>
              ))}
            </div>
          )}

          {tab === 'requisitos' && (
            <div className="space-y-2.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
              {requisitosLines.map((line, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <span className="leading-relaxed">{line}</span>
                </div>
              ))}
            </div>
          )}

          {tab === 'terminos' && (
            <div className="space-y-2.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
              {terminosLines.map((line, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <span className="leading-relaxed">{line}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer with Price and Quick Purchase Buttons */}
        <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-black text-purple-400 font-display">
              {money(product.price)}
            </span>
            <span className="text-[11px] text-slate-400 font-medium">
              / {product.duration ? product.duration.split(' ')[0] : '1 mes'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!product.stock}
              onClick={() => {
                onAddToCart();
                onClose();
              }}
              className="py-2 px-3 rounded-xl border-2 border-indigo-500/70 bg-indigo-950/50 hover:bg-indigo-900/70 active:scale-95 text-indigo-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-indigo-950/40 cursor-pointer disabled:opacity-50"
            >
              <ShoppingCart size={13} className="text-indigo-300 shrink-0" />
              <span>{product.stock ? 'Añadir' : 'Agotado'}</span>
            </button>

            <a
              href={whatsappLink(whatsappNumber, `Hola VOLTREX DIGITAL, deseo comprar ${product.name} (${money(product.price)}).`) || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2 px-3 rounded-xl border-2 border-purple-500/70 bg-purple-950/50 hover:bg-purple-900/70 active:scale-95 text-purple-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-purple-950/40 cursor-pointer text-center"
            >
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Storefront({view, slug}: {view: View; slug?: string}) {
  const [data, setData] = useState<Catalog | null>(null);
  const [error, setError] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [currency, setCurrency] = useState('PEN');
  const [ready, setReady] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [category, setCategory] = useState(view === 'cursos' ? 'cursos' : 'all');
  const [sort, setSort] = useState('featured');
  const [stockOnly, setStockOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [gallery, setGallery] = useState(0);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [maxPrice, setMaxPrice] = useState(100);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);
  const exploreRef = useRef<HTMLDivElement>(null);
  const [modalProduct, setModalProduct] = useState<Product | null>(null);
  const [modalTab, setModalTab] = useState<'detalles' | 'requisitos' | 'terminos'>('detalles');

  const s = data?.settings || defaultSettings;
  const products = data?.products || [];

  function openProductModal(p: Product, tab: 'detalles' | 'requisitos' | 'terminos' = 'detalles') {
    setModalProduct(p);
    setModalTab(tab);
  }

  function closeProductModal() {
    setModalProduct(null);
    if (view === 'product') {
      window.history.pushState(null, '', '/market');
    }
  }

  useEffect(() => {
    if (view === 'product' && slug && products.length > 0) {
      const found = products.find((p) => p.slug === slug);
      if (found) {
        setModalProduct(found);
        setModalTab('detalles');
      }
    }
  }, [view, slug, products]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        closeProductModal();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    api<Catalog>('catalog')
      .then(setData)
      .catch((e) => setError(e.message));

    try {
      const saved = JSON.parse(localStorage.getItem('zx-cart') || '[]');
      if (Array.isArray(saved)) {
        setCart(saved.filter((x) => typeof x.id === 'string' && Number.isInteger(x.quantity) && x.quantity > 0 && x.quantity <= 50).slice(0, 30));
      }
      const f = JSON.parse(localStorage.getItem('zx-favorites') || '[]');
      if (Array.isArray(f)) setFavorites(f.filter((x) => typeof x === 'string'));
      const c = localStorage.getItem('zx-currency');
      if (c === 'USD') setCurrency(c);
    } catch {}

    const params = new URLSearchParams(location.search);
    if (params.get('cat')) setCategory(params.get('cat')!);
    if (params.get('q')) {
      setQuery(params.get('q')!);
      setSearchInput(params.get('q')!);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem('zx-cart', JSON.stringify(cart));
      localStorage.setItem('zx-favorites', JSON.stringify(favorites));
      localStorage.setItem('zx-currency', currency);
    } catch {}
  }, [cart, favorites, currency, ready]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (exploreRef.current && !exploreRef.current.contains(event.target as Node)) {
        setExploreOpen(false);
      }
    }
    if (exploreOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [exploreOpen]);

  useEffect(() => setPage(1), [query, category, sort, stockOnly, maxPrice, selectedTag, verifiedOnly, selectedProvider]);

  const money = (n: number) => displayPrice(n, currency, s);

  const categoryCountMap = useMemo(() => {
    const map: Record<string, number> = {};
    products.forEach((p) => {
      map[p.category] = (map[p.category] || 0) + 1;
    });
    return map;
  }, [products]);

  function resetAllFilters() {
    setCategory(view === 'cursos' ? 'cursos' : 'all');
    setQuery('');
    setSearchInput('');
    setStockOnly(false);
    setMaxPrice(100);
    setSelectedTag(null);
    setVerifiedOnly(false);
    setSelectedProvider(null);
  }
  const count = cart.reduce((n, c) => n + c.quantity, 0);
  const subtotal = cart.reduce((n, c) => n + (products.find((p) => p.id === c.id)?.price || 0) * c.quantity, 0);

  function add(p: Product) {
    const q = cart.find((c) => c.id === p.id)?.quantity || 0;
    if (q >= p.stock || q >= 50) {
      toast.error('No hay más unidades disponibles.');
      return;
    }
    setCart((c) => (q ? c.map((x) => (x.id === p.id ? {...x, quantity: x.quantity + 1} : x)) : [...c, {id: p.id, quantity: 1}]));
    toast.success(p.name + ' agregado al carrito', {
      action: {
        label: 'Ver carrito',
        onClick: () => setCartOpen(true),
      },
    });
  }

  function favorite(p: Product) {
    setFavorites((f) => (f.includes(p.id) ? f.filter((id) => id !== p.id) : [...f, p.id]));
  }

  function quantity(id: string, delta: number) {
    const p = products.find((x) => x.id === id);
    setCart((c) =>
      c.map((x) => (x.id === id ? {...x, quantity: Math.max(1, Math.min(x.quantity + delta, p?.stock || 1, 50))} : x))
    );
  }

  function selectCat(id: string) {
    setCategory(id);
    setFilterOpen(false);
    setExploreOpen(false);
    if (view !== 'home' && view !== 'market') {
      window.location.href = `/market?cat=${id}`;
      return;
    }
    document.getElementById('catalogo')?.scrollIntoView({behavior: 'smooth', block: 'start'});
  }

  const contact = whatsappLink(s.whatsapp || '51935245236', 'Hola, VOLTREX DIGITAL. Quisiera información y disponibilidad de sus productos.');
  const categoryName = (id: string) => s.categories.find((c) => c.id === id)?.name || id;

  const filtered = products
    .filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (stockOnly && p.stock <= 0) return false;
      if (verifiedOnly && !p.authorized && !p.demo) return false;
      if (maxPrice < 100) {
        const itemPrice = currency === 'USD' ? p.price / (s.usdRate || 3.8) : p.price;
        if (itemPrice > maxPrice) return false;
      }
      if (selectedTag) {
        if (selectedTag === 'OFERTA' && p.badge !== 'PROMO' && p.originalPrice <= p.price && !p.badge?.includes('OFF') && p.price > 50) return false;
        if (selectedTag === 'INSTANT' && !p.delivery.toLowerCase().includes('inmediat') && !p.delivery.toLowerCase().includes('instant') && !p.delivery.toLowerCase().includes('digital') && p.stock <= 0 && p.badge !== 'DESTACADO') return false;
        if (selectedTag === 'MAYORISTA' && !p.description.toLowerCase().includes('mayor') && !p.subtitle.toLowerCase().includes('pack') && !p.badge?.toLowerCase().includes('tokens') && p.price < 80) return false;
        if (selectedTag === 'NUEVO' && p.badge !== 'NUEVO' && !p.name.includes('FW') && !p.badge?.includes('FW')) return false;
      }
      if (selectedProvider) {
        const provIndex = DEFAULT_PROVIDERS.findIndex((x) => x.id === selectedProvider);
        const pIndex = products.findIndex((x) => x.id === p.id);
        if (pIndex % DEFAULT_PROVIDERS.length !== provIndex) return false;
      }
      if (view === 'favorites' && !favorites.includes(p.id)) return false;
      if (view === 'promos' && p.originalPrice <= p.price) return false;
      if (query && !`${p.name} ${p.subtitle} ${categoryName(p.category)}`.toLocaleLowerCase('es').includes(query.toLocaleLowerCase('es'))) return false;
      return true;
    })
    .sort((a, b) =>
      sort === 'low'
        ? a.price - b.price
        : sort === 'high'
        ? b.price - a.price
        : sort === 'name'
        ? a.name.localeCompare(b.name)
        : sort === 'new'
        ? b.updatedAt.localeCompare(a.updatedAt)
        : Number(b.featured) - Number(a.featured)
    );

  const pageSize = 12;
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));

  function Card({p}: {p: Product}) {
    const hasDiscount = p.originalPrice > p.price;
    const catName = categoryName(p.category);
    const catShort = (catName.slice(0, 2) || 'ZX').toUpperCase();
    const isFav = favorites.includes(p.id);
    const hasOffer = hasDiscount || p.badge?.toLowerCase().includes('promo') || p.badge?.toLowerCase().includes('oferta') || p.badge?.toLowerCase().includes('off');
    const badgeText = p.badge ? p.badge.toUpperCase() : hasOffer ? 'OFERTA' : 'DISPONIBLE';
    const renewablePrice = money(hasDiscount ? p.originalPrice : Number((p.price * 1.15).toFixed(2)));

    return (
      <article className="relative rounded-[26px] bg-[#0b0f19] border border-amber-500/35 hover:border-amber-400/90 p-3.5 flex flex-col justify-between shadow-[0_8px_30px_rgb(0,0,0,0.6)] hover:shadow-[0_0_25px_rgba(245,158,11,0.25)] transition-all duration-300 hover:-translate-y-1.5 group overflow-hidden">
        <div>
          {/* Top Badges Bar: Category Glowing Pill + Stock Count Pill */}
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-950/40 border border-amber-400/80 text-amber-300 font-extrabold text-[11px] tracking-wider uppercase shadow-[0_0_12px_rgba(251,191,36,0.3)]">
              <span className="size-4 rounded-full bg-amber-400 text-slate-950 font-black flex items-center justify-center text-[9px]">
                {catShort}
              </span>
              <span className="truncate max-w-[130px]">{catName}</span>
            </div>

            {p.stock > 0 ? (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 font-bold text-[11px] shrink-0 shadow-[0_0_8px_rgba(16,185,129,0.25)]">
                <span className="relative flex size-2 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full size-2 bg-emerald-400"></span>
                </span>
                <span>{p.stock} disponibles</span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-950/40 border border-rose-500/40 text-rose-300 font-bold text-[11px] shrink-0 shadow-[0_0_8px_rgba(244,63,94,0.25)]">
                <span className="relative flex size-2 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75"></span>
                  <span className="relative inline-flex rounded-full size-2 bg-rose-500"></span>
                </span>
                <span>Sin stock</span>
              </div>
            )}
          </div>

          {/* Product Image Container with Top OFERTA Ribbon & Seller Badge */}
          <div className="relative w-full h-44 rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 flex items-center justify-center group/img">
            {/* Top Red Marquee Ribbon (Moving to the Right) */}
            <div className="absolute top-0 inset-x-0 overflow-hidden bg-gradient-to-r from-red-600 via-rose-600 to-red-600 text-white py-0.5 shadow-md z-20 select-none pointer-events-none">
              <div className="animate-marquee-right flex items-center whitespace-nowrap">
                {Array.from({ length: 16 }).map((_, i) => (
                  <span key={i} className="inline-flex items-center gap-1.5 text-[10px] font-black tracking-widest uppercase px-3 shrink-0">
                    <span>🔥</span>
                    <span>{badgeText}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Favorite Button on Image (top-right) */}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                favorite(p);
              }}
              className={`absolute top-2.5 right-2.5 size-7 rounded-full border flex items-center justify-center transition-all shadow-md z-30 cursor-pointer ${
                isFav
                  ? 'bg-rose-950/80 border-rose-500/80 text-rose-400'
                  : 'bg-slate-950/80 border-white/20 text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
              title={isFav ? 'Quitar de favoritos' : 'Agregar a favoritos'}
              aria-label={'Favorito ' + p.name}
            >
              <Heart size={12} fill={isFav ? 'currentColor' : 'none'} />
            </button>

            {/* Product Image / Art */}
            <a
              href={'/producto/' + p.slug}
              onClick={(e) => {
                e.preventDefault();
                openProductModal(p, 'detalles');
              }}
              className="w-full h-full flex items-center justify-center cursor-pointer"
              tabIndex={-1}
            >
              {p.gallery && p.gallery[0] ? (
                <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-b from-slate-900 to-slate-950">
                  <img
                    src={p.gallery[0]}
                    alt={p.name}
                    loading="lazy"
                    className="w-full h-full object-contain p-3 pt-6 group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      const fallback = e.currentTarget.parentElement?.querySelector('.art-fallback') as HTMLElement | null;
                      if (fallback) fallback.style.display = 'flex';
                    }}
                  />
                  <div className="art-fallback hidden size-full flex-col items-center justify-center p-3 pt-6 bg-gradient-to-tr from-slate-950 via-slate-900 to-slate-800 text-center">
                    <span className="size-14 rounded-2xl bg-white/10 border border-white/20 text-white flex items-center justify-center mb-1">
                      <Icon name={p.icon || 'sparkles'} size={32} />
                    </span>
                    <span className="text-xs font-bold text-white line-clamp-1">{p.name}</span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-3 pt-6 bg-gradient-to-tr from-slate-950 via-slate-900 to-slate-800 text-center">
                  <span className="size-14 rounded-2xl bg-white/10 border border-white/20 text-white flex items-center justify-center mb-1">
                    <Icon name={p.icon || 'sparkles'} size={32} />
                  </span>
                  <span className="text-xs font-bold text-white line-clamp-1">{p.name}</span>
                </div>
              )}
            </a>

            {/* Seller / Verified Avatar Badge (bottom-right) */}
            <div className="absolute bottom-2 right-2 size-8 rounded-full bg-slate-950/95 border border-white/20 p-0.5 shadow-lg flex items-center justify-center overflow-hidden z-20" title="Vendedor Verificado">
              <div className="size-full rounded-full bg-gradient-to-tr from-purple-600 to-blue-500 flex items-center justify-center text-[10px] font-black text-white">
                ZX
              </div>
            </div>
          </div>

          {/* Category Title Below Image */}
          <div className="flex items-center justify-center gap-1.5 mt-3">
            <span className="size-4 rounded-full bg-amber-400 text-slate-950 font-black flex items-center justify-center text-[9px]">
              {catShort}
            </span>
            <span className="text-xs font-black tracking-wider uppercase text-slate-400">
              {catName}
            </span>
          </div>

          {/* Product Title */}
          <a
            href={'/producto/' + p.slug}
            onClick={(e) => {
              e.preventDefault();
              openProductModal(p, 'detalles');
            }}
            className="block text-center font-bold text-white text-sm sm:text-base leading-snug mt-1 line-clamp-2 hover:text-amber-300 transition-colors cursor-pointer"
          >
            {p.name}
          </a>

          {/* Highlight Subtitle */}
          <div className="text-center text-xs font-extrabold text-purple-400 mt-1">
            {p.subtitle || 'Cuenta completa y garantizada'}
          </div>

          {/* Description Snippet */}
          <p className="text-[11px] text-slate-400 text-center line-clamp-2 mt-1.5 leading-relaxed px-1">
            {p.features && p.features.length ? p.features.slice(0, 5).join(' • ') : p.description}
          </p>

          {/* Specs Badges Row 1 */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 mt-3">
            <span className="px-2.5 py-0.5 rounded-full bg-slate-800/90 border border-slate-700/80 text-slate-300 text-[10px] font-semibold">
              {p.duration || '1 mes'}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-950/40 border border-amber-400/80 text-amber-300 text-[10px] font-bold shadow-[0_0_8px_rgba(251,191,36,0.2)]">
              {p.warranty?.includes('Garantía') ? p.warranty : 'Garantía 30 días'}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-800/90 border border-slate-700/80 text-slate-300 text-[10px] font-semibold">
              {p.region || '1 pantalla'}
            </span>
          </div>

          {/* Specs Badges Row 2 */}
          <div className="flex items-center justify-center gap-1.5 mt-2">
            <span className="px-2.5 py-0.5 rounded-full bg-slate-800/90 border border-slate-700/80 text-slate-300 text-[10px] font-medium flex items-center gap-1">
              <span className="text-cyan-400 text-[11px]">📱</span> Todos los dispositivos
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-purple-950/40 border border-purple-500/40 text-purple-300 text-[10px] font-medium flex items-center gap-1">
              <span className="text-purple-400 text-[11px]">⏱️</span> {p.delivery?.replace('Plazo a confirmar por WhatsApp', 'Entrega ~15 min') || 'Entrega ~15 min'}
            </span>
          </div>

          {/* Green "RENOVABLE" Banner */}
          <div className="mt-3 w-full py-2 px-3 rounded-xl border border-emerald-500/50 bg-emerald-950/30 text-emerald-400 font-black text-xs flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.15)] font-mono tracking-wide">
            <RotateCw size={13} className="text-emerald-400 shrink-0" />
            <span>RENOVABLE: {renewablePrice}</span>
          </div>
        </div>

        {/* Bottom Section: Price Row + Quick Actions + Dual Action Buttons */}
        <div className="mt-4 pt-3 border-t border-slate-800/80">
          {/* Price & Quick Action Icons */}
          <div className="flex items-center justify-between gap-2 mb-3">
            {/* Price Display */}
            <div className="flex items-baseline gap-1.5">
              {hasDiscount && (
                <del className="text-xs text-slate-500 line-through font-bold">
                  {money(p.originalPrice)}
                </del>
              )}
              <span className="text-lg sm:text-xl font-black text-purple-400 font-display">
                {money(p.price)}
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                / {p.duration ? p.duration.split(' ')[0] : '1 mes'}
              </span>
            </div>

            {/* Quick Action Icons (Detalles, Requisitos, Términos) */}
            <div className="flex items-center gap-1.5 shrink-0">
              {/* Botón 1: 🔍 Detalles */}
              <button
                type="button"
                onClick={() => openProductModal(p, 'detalles')}
                className="size-8 rounded-lg bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700 text-cyan-300 hover:text-white flex items-center justify-center transition-all shadow-sm active:scale-95 cursor-pointer"
                title="Ver Detalles"
                aria-label={'Detalles de ' + p.name}
              >
                <Search size={14} />
              </button>

              {/* Botón 2: 🤖 Requisitos (rojo como en la imagen) */}
              <button
                type="button"
                onClick={() => openProductModal(p, 'requisitos')}
                className="size-8 rounded-lg bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700 text-rose-400 hover:text-rose-300 flex items-center justify-center transition-all shadow-sm active:scale-95 cursor-pointer"
                title="Ver Requerimientos"
                aria-label={'Requisitos de ' + p.name}
              >
                <Bot size={14} className="text-rose-400" />
              </button>

              {/* Botón 3: 📄 Términos y Condiciones */}
              <button
                type="button"
                onClick={() => openProductModal(p, 'terminos')}
                className="size-8 rounded-lg bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700 text-slate-200 hover:text-white flex items-center justify-center transition-all shadow-sm active:scale-95 cursor-pointer"
                title="Ver Términos y Condiciones"
                aria-label={'Términos de ' + p.name}
              >
                <FileText size={14} />
              </button>
            </div>
          </div>

          {/* Dual Action Buttons (Add to Cart & WhatsApp) */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!p.stock}
              onClick={() => add(p)}
              className="flex-1 py-2.5 px-3 rounded-xl border-2 border-indigo-500/70 bg-indigo-950/40 hover:bg-indigo-900/60 active:scale-95 text-indigo-200 font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-indigo-950/40 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer tracking-wide"
            >
              <ShoppingCart size={14} className="text-indigo-300 shrink-0" />
              <span className="truncate">{p.stock ? 'Añadir al carrito' : 'Agotado'}</span>
            </button>
            <a
              href={whatsappLink(s.whatsapp || '51935245236', `Hola VOLTREX DIGITAL, deseo comprar ${p.name} por ${money(p.price)}.`) || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-2.5 px-3 rounded-xl border-2 border-purple-500/70 bg-purple-950/40 hover:bg-purple-900/60 active:scale-95 text-purple-200 font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-purple-950/40 cursor-pointer tracking-wide text-center"
            >
              <span className="truncate">WhatsApp</span>
            </a>
          </div>
        </div>
      </article>
    );
  }

  const FilterContent = () => (
    <>
      <div className="filter-title">
        <span>CATEGORÍAS</span>
        <SlidersHorizontal size={14} />
      </div>
      <button
        className={'category-filter ' + (category === 'all' ? 'active' : '')}
        onClick={() => selectCat('all')}
      >
        <Package size={16} />
        <span>Todos los productos</span>
        <small>{products.length}</small>
      </button>
      {s.categories.map((c) => (
        <button
          key={c.id}
          className={'category-filter ' + (category === c.id ? 'active' : '')}
          onClick={() => selectCat(c.id)}
        >
          <Icon name={c.icon} size={16} />
          <span>{c.name}</span>
          <small>{products.filter((p) => p.category === c.id).length}</small>
        </button>
      ))}
      <div className="filter-divider" />
      <label className="check-label">
        <Checkbox checked={stockOnly} onCheckedChange={(v) => setStockOnly(v === true)} />
        Solo disponibles en stock
      </label>
      <div className="sidebar-help">
        <Headphones size={24} />
        <h3>¿Necesitas asesoría?</h3>
        <p>Escríbenos en vivo por WhatsApp para ayudarte a elegir tu cuenta o licencia.</p>
        <a href="/contacto">
          Consultar ahora <ArrowUpRight size={15} />
        </a>
      </div>
    </>
  );

  function CartContents() {
    return (
      <>
        {!cart.length ? (
          <EmptyState
            title="Tu carrito está vacío"
            text="Explora nuestro catálogo y agrega productos digitales con entrega inmediata."
          />
        ) : (
          <>
            <div className="cart-lines">
              {cart.map((item) => {
                const p = products.find((p) => p.id === item.id);
                return (
                  <div className="cart-line" key={item.id}>
                    {p ? (
                      <>
                        <a href={'/producto/' + p.slug}>
                          <span className="mini-art">
                            <Icon name={p.icon} size={24} />
                          </span>
                        </a>
                        <div className="cart-line-copy">
                          <a href={'/producto/' + p.slug}>{p.name}</a>
                          <span>{money(p.price)}</span>
                          <div className="quantity">
                            <button
                              aria-label={'Reducir cantidad de ' + p.name}
                              onClick={() => quantity(p.id, -1)}
                              disabled={item.quantity <= 1}
                            >
                              <Minus size={12} />
                            </button>
                            <span>{item.quantity}</span>
                            <button
                              aria-label={'Aumentar cantidad de ' + p.name}
                              onClick={() => quantity(p.id, 1)}
                              disabled={item.quantity >= p.stock}
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                          {item.quantity > p.stock && <small className="error-text">Stock insuficiente.</small>}
                        </div>
                      </>
                    ) : (
                      <span>Producto no disponible ({item.id})</span>
                    )}
                    <button
                      className="icon-button remove"
                      onClick={() => setCart((c) => c.filter((x) => x.id !== item.id))}
                      aria-label={'Eliminar ' + (p?.name || item.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="cart-summary">
              <p>
                <span>Subtotal estimado</span>
                <strong>{money(subtotal)}</strong>
              </p>
              <p>
                <span>Entrega inmediata</span>
                <span className="text-emerald-400 font-semibold">Digital sin costo</span>
              </p>
              <a href="/checkout" className="button primary full">
                Continuar con el pedido <ArrowRight size={16} />
              </a>
              <small>Revisa tus datos antes de enviar. El pago se coordina directamente por WhatsApp.</small>
            </div>
          </>
        )}
      </>
    );
  }

  return (
    <>
      <Toaster position="bottom-left" richColors />
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>

      {/* Top Banner / Status Bar */}
      <div className="bg-[#040B24] border-b border-[#232830] text-[#B6BDC4] py-1.5 px-4 text-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#F6F6F7]">
              <span className="size-2 rounded-full bg-[#1CCEFB] animate-pulse inline-block" style={{boxShadow: '0 0 8px #1CCEFB'}} />
              Sistema de entrega express activo
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 text-[#9AA1AA]">
              <ShieldCheck size={14} className="text-[#067DF5]" />
              Garantía de reposición en todas las cuentas
            </span>
          </div>
          <div className="flex items-center gap-4 text-[11px] sm:text-xs">
            <span className="hidden sm:inline text-[#7A818B]">Canales oficiales:</span>
            <a
              href={contact || 'https://wa.me/51935245236'}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#1CCEFB] text-[#D0D0D5] transition-colors flex items-center gap-1"
            >
              <Phone size={12} className="text-[#067DF5]" />
              <span>+51 935 245 236</span>
            </a>
            <a
              href="https://t.me/voltrex_soporte"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#1CCEFB] text-[#D0D0D5] transition-colors flex items-center gap-1"
            >
              <Send size={12} className="text-[#067DF5]" />
              <span>@voltrex_soporte</span>
            </a>
            <a href="/ayuda" className="text-[#067DF5] hover:text-[#1CCEFB] underline ml-1 font-medium">
              Ayuda & FAQ
            </a>
          </div>
        </div>
      </div>

      {/* ================= MAIN HEADER (NAVBAR) ================= */}
      <header className="sticky top-0 z-40 bg-[#000000]/95 backdrop-blur-md border-b border-[#232830] text-white shadow-xl shadow-black/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-3">
            <button className="icon-button mobile-only lg:hidden mr-1" aria-label="Abrir menú" onClick={() => setMenuOpen(true)}>
              <Menu size={22} />
            </button>

            {/* Logo Brand */}
            <Logo />

            {/* Spacer */}
            <div className="flex-1" />

            {/* Header Actions: Explorar, Panel CEO, Carrito */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Explore / Categorías Dropdown */}
              <div className="relative" ref={exploreRef}>
                <button
                  type="button"
                  onClick={() => setExploreOpen((prev) => !prev)}
                  className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#D0D0D5] hover:text-white px-3 py-2 rounded-lg hover:bg-[#232830] border border-transparent hover:border-[#3D434D] transition-colors cursor-pointer"
                  aria-expanded={exploreOpen}
                  aria-haspopup="true"
                >
                  <LayoutGrid size={16} className="text-[#067DF5]" />
                  <span className="hidden sm:inline">Explorar</span>
                  <ChevronDown size={14} className={`text-[#9AA1AA] transition-transform duration-150 ${exploreOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Menu */}
                {exploreOpen && (
                  <div className="absolute right-0 sm:left-0 mt-2 w-64 bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-100 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="text-[10px] font-bold text-slate-400 px-3 py-1.5 uppercase tracking-wider">
                      Categorías
                    </div>
                    <div className="space-y-0.5 max-h-72 overflow-y-auto">
                      {s.categories.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            selectCat(cat.id);
                          }}
                          className={`w-full flex items-center gap-2.5 px-3 py-1.5 text-xs font-medium rounded-lg text-left transition-colors cursor-pointer ${
                            category === cat.id
                              ? 'bg-blue-600 text-white font-semibold'
                              : 'text-slate-700 hover:bg-slate-100 hover:text-black'
                          }`}
                        >
                          <Icon name={cat.icon} size={15} className={category === cat.id ? 'text-white' : 'text-slate-400'} />
                          <span className="truncate">{cat.name}</span>
                        </button>
                      ))}
                    </div>

                    <div className="border-t border-slate-100 my-1.5"></div>
                    <div className="text-[10px] font-bold text-slate-400 px-3 py-1.5 uppercase tracking-wider">
                      Paneles & Ayuda
                    </div>
                    <a
                      href="/ayuda"
                      onClick={() => setExploreOpen(false)}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-colors"
                    >
                      <HelpCircle size={16} className="text-blue-600" />
                      <span>Centro de Ayuda</span>
                    </a>
                    <a
                      href="/contacto"
                      onClick={() => setExploreOpen(false)}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-amber-50 hover:text-amber-600 rounded-xl transition-colors"
                    >
                      <PackageSearch size={16} className="text-amber-500" />
                      <span>Solicitar Restock / Mayorista</span>
                    </a>
                  </div>
                )}
              </div>

              {/* Currency Selector */}
              <Picker
                value={currency}
                onChange={setCurrency}
                label="Moneda"
                options={[
                  {value: 'PEN', label: 'PEN · S/'},
                  {value: 'USD', label: 'USD · $'},
                ]}
                className="hidden xl:inline-flex text-xs h-9 min-w-[85px]"
              />

              {/* Cart Button with Shake & Yellow Badge */}
              <button
                onClick={() => setCartOpen(true)}
                className="relative flex items-center gap-2 bg-[#0248DB] hover:bg-[#067DF5] text-white font-semibold text-xs sm:text-sm px-3.5 sm:px-4 py-2.5 rounded-xl shadow-lg shadow-[#0248DB]/30 hover:shadow-[0_0_20px_rgba(6,125,245,0.5)] transition-all active:scale-95 cursor-pointer"
                aria-label={'Abrir carrito, ' + count + ' productos'}
              >
                <ShoppingCart size={18} />
                <span className="hidden md:inline font-bold">Carrito</span>
                <span className="bg-[#EF0A15] text-white font-extrabold text-[11px] size-5 rounded-full flex items-center justify-center shadow">
                  {count}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Search Bar */}
          <div className="pb-3 lg:hidden">
            <form
              className="relative"
              onSubmit={(e) => {
                e.preventDefault();
                if (['home', 'market', 'promos', 'cursos', 'favorites'].includes(view)) {
                  setQuery(searchInput);
                  document.getElementById('catalogo')?.scrollIntoView({behavior: 'smooth'});
                } else location.href = '/market?q=' + encodeURIComponent(searchInput);
              }}
            >
              <input
                type="text"
                placeholder="Buscar cuentas, software, licencias, cursos..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full bg-[#040B24] text-white placeholder-[#5B626C] text-xs sm:text-sm rounded-xl pl-9 pr-4 py-2 border border-[#232830] focus:outline-none focus:ring-2 focus:ring-[#067DF5]"
              />
              <Search size={15} className="text-[#9AA1AA] absolute left-3 top-2.5" />
            </form>
          </div>
        </div>
      </header>

      <main id="contenido">
        {/* ================= HERO SECTION (MATCHING USER SCREENSHOT) ================= */}
        {view === 'home' && (
          <section className="relative bg-black text-white overflow-hidden py-14 sm:py-20 lg:py-24 border-b border-[#232830]">
            <MatrixBackground />

            {/* Glowing radial ambient lights & subtle vignette overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#040B24]/80 via-black/40 to-[#040B24]/90 pointer-events-none z-0" />
            <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[750px] h-[350px] bg-[#0248DB]/15 blur-[120px] rounded-full pointer-events-none z-0" />
            <div className="absolute bottom-0 right-10 w-[420px] h-[260px] bg-[#1CCEFB]/15 blur-[100px] rounded-full pointer-events-none z-0" />

            <div className="relative z-10 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center text-center">
              {/* Category Pill Tag at Top */}
              <div className="inline-flex items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-[#040B24]/90 border border-[#232830] backdrop-blur-md text-xs sm:text-sm font-semibold text-[#D0D0D5] mb-6 shadow-inner mx-auto">
                <span className="size-2 rounded-full bg-[#EF0A15] animate-ping" />
                <span className="text-[#F6F6F7]">Catálogo Actualizado 2026</span>
                <span className="text-[#5B626C]">|</span>
                <span className="text-[#1CCEFB] font-bold">Entrega Instantánea</span>
              </div>

              {/* Main Techno Display Title (Centered Orbitron Font) */}
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-display font-black tracking-tight leading-[1.18] text-center w-full max-w-4xl mx-auto mb-6 text-white">
                <span className="block text-center text-[#F6F6F7]">Productos Digitales</span>
                <span className="block text-center mt-1 sm:mt-2">
                  Autorizados con{' '}
                  <span className="bg-gradient-to-r from-[#067DF5] via-[#1CCEFB] to-[#F6F6F7] bg-clip-text text-transparent">
                    Garantía
                  </span>
                </span>
                <span className="block text-center mt-1 sm:mt-2">
                  <span className="bg-gradient-to-r from-[#1CCEFB] via-[#067DF5] to-[#EF0A15] bg-clip-text text-transparent">
                    Inmediata
                  </span>
                </span>
              </h1>

              {/* Subtitle */}
              <p className="text-sm sm:text-base lg:text-lg text-[#B6BDC4] max-w-2xl w-full mx-auto mb-8 font-normal leading-relaxed text-center">
                Streaming premium, licencias de software original, cursos de formación, herramientas de inteligencia artificial y combos al mejor precio verificado.
              </p>

              {/* Animated Centered Search Box (Uiverse #poda by Lakshay-art) */}
              <div id="poda-wrapper" className="my-2">
                <div className="poda-grid" aria-hidden="true" />
                <form
                  id="poda"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setQuery(searchInput);
                    document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  <div className="glow" aria-hidden="true" />
                  <div className="darkBorderBg" aria-hidden="true" />
                  <div className="darkBorderBg" aria-hidden="true" />
                  <div className="darkBorderBg" aria-hidden="true" />
                  <div className="white" aria-hidden="true" />
                  <div className="border" aria-hidden="true" />

                  <div id="main">
                    <input
                      placeholder="¿Qué servicio o cuenta estás buscando hoy? Ej: Netflix, Chat..."
                      type="text"
                      name="text"
                      id="hero-search-input"
                      className="input"
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                    />
                    <div id="input-mask" aria-hidden="true" />
                    <div id="pink-mask" aria-hidden="true" />
                    <div className="filterBorder" aria-hidden="true" />
                    <button
                      type="submit"
                      id="filter-icon"
                      title="Buscar"
                      aria-label="Buscar"
                    >
                      <svg
                        preserveAspectRatio="none"
                        height="24"
                        width="24"
                        viewBox="4.8 4.56 14.832 15.408"
                        fill="none"
                      >
                        <path
                          d="M8.16 6.65002H15.83C16.47 6.65002 16.99 7.17002 16.99 7.81002V9.09002C16.99 9.56002 16.7 10.14 16.41 10.43L13.91 12.64C13.56 12.93 13.33 13.51 13.33 13.98V16.48C13.33 16.83 13.1 17.29 12.81 17.47L12 17.98C11.24 18.45 10.2 17.92 10.2 16.99V13.91C10.2 13.5 9.97 12.98 9.73 12.69L7.52 10.36C7.23 10.08 7 9.55002 7 9.20002V7.87002C7 7.17002 7.52 6.65002 8.16 6.65002Z"
                          stroke="#d6d6e6"
                          strokeWidth="1"
                          strokeMiterlimit="10"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                    <div id="search-icon" aria-hidden="true">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="22"
                        viewBox="0 0 24 24"
                        strokeWidth="2"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        height="22"
                        fill="none"
                        className="feather feather-search"
                      >
                        <circle stroke="url(#search-grad)" r="8" cy="11" cx="11" />
                        <line
                          stroke="url(#searchl-grad)"
                          y2="16.65"
                          y1="22"
                          x2="16.65"
                          x1="22"
                        />
                        <defs>
                          <linearGradient gradientTransform="rotate(50)" id="search-grad">
                            <stop stopColor="#f8e7f8" offset="0%" />
                            <stop stopColor="#b6a9b7" offset="50%" />
                          </linearGradient>
                          <linearGradient id="searchl-grad">
                            <stop stopColor="#b6a9b7" offset="0%" />
                            <stop stopColor="#837484" offset="50%" />
                          </linearGradient>
                        </defs>
                      </svg>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </section>
        )}

        {/* ================= CATALOG & MARKETPLACE SECTION ================= */}
        {['home', 'market', 'promos', 'cursos', 'favorites', 'product'].includes(view) && (
          <section className="wrap catalog-section" id="catalogo">
            {/* ================= BARRA DE CATEGORÍAS SUPERIOR (MOVIDA DESDE EL SIDEBAR) ================= */}
            <TopCategoryBar
              categories={s.categories}
              selectedCategory={category}
              onSelectCategory={selectCat}
              totalProductsCount={products.length}
              categoryCountMap={categoryCountMap}
            />

            {/* ================= PRODUCTS GRID ================= */}
            <div className="w-full mt-8">
              {error ? (
                <div className="error-box">
                  <p>{error}</p>
                  <button className="button secondary" onClick={() => location.reload()}>
                    <RotateCcw size={16} /> Reintentar
                  </button>
                </div>
              ) : !data ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <Skeleton key={n} className="h-80 rounded-xl" />
                  ))}
                </div>
              ) : filtered.length ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
                    {filtered.slice((Math.min(page, pages) - 1) * pageSize, Math.min(page, pages) * pageSize).map((p) => (
                      <Card p={p} key={p.id} />
                    ))}
                  </div>
                  {pages > 1 && (
                    <div className="pagination-row">
                      <small>
                        Mostrando {Math.min(pageSize, filtered.length - (Math.min(page, pages) - 1) * pageSize)} de {filtered.length} productos
                      </small>
                      <Pagination>
                        <PaginationContent>
                          {Array.from({length: pages}, (_, i) => (
                            <PaginationItem key={i}>
                              <PaginationLink href="#catalogo" isActive={page === i + 1} onClick={() => setPage(i + 1)}>
                                {i + 1}
                              </PaginationLink>
                            </PaginationItem>
                          ))}
                        </PaginationContent>
                      </Pagination>
                    </div>
                  )}
                </>
              ) : (
                <div className="w-full my-auto flex-1 min-h-[460px] flex flex-col items-center justify-center text-center p-8 sm:p-14 bg-[#0b0f19] rounded-3xl border border-slate-800 shadow-sm mt-4">
                  <div className="size-20 rounded-2xl bg-slate-900 text-white flex items-center justify-center mx-auto mb-5 shadow-sm border border-slate-800">
                    <Package size={38} className="text-white" />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-white mb-2 font-display text-center">
                    No se encontraron productos
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto mb-6 leading-relaxed text-center">
                    Prueba con otros términos de búsqueda o selecciona otra categoría en la barra superior.
                  </p>
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white hover:bg-slate-200 active:scale-95 text-black text-xs sm:text-sm font-bold rounded-xl shadow-lg transition-all cursor-pointer mx-auto"
                  >
                    <span>Ver todos los productos</span>
                  </button>
                </div>
              )}
            </div>

            {currency === 'USD' && (
              <p className="currency-note">
                Precios referenciales en USD · 1 USD = S/ {s.usdRate.toFixed(2)} · {s.rateDate || 'Tipo de cambio del día'}. El pedido se coordina en soles.
              </p>
            )}
          </section>
        )}

        {/* Checkout View */}
        {view === 'checkout' && (
          <section className="wrap checkout-section">
            <a className="text-link" href="/market">
              <ChevronLeft size={16} /> Volver al catálogo
            </a>
            <h1>Finalizar solicitud de pedido</h1>
            <p className="muted-text">Completa tus datos y coordinaremos el pago y la entrega por WhatsApp en segundos.</p>
            {!data ? (
              <div className="error-box">{error || 'Cargando tu carrito…'}</div>
            ) : cart.length ? (
              <div className="checkout-grid">
                <CheckoutForm cart={cart} settings={s} subtotal={subtotal} />
                <aside className="checkout-order">
                  <h2>
                    Tu pedido <span>{count}</span>
                  </h2>
                  <CartContents />
                </aside>
              </div>
            ) : (
              <EmptyState title="Tu carrito está vacío" text="Agrega un producto del catálogo para poder continuar." />
            )}
          </section>
        )}

        {/* How It Works */}
        {(view === 'home' || view === 'help') && (
          <section className="wrap how-section">
            <div className="section-top">
              <div>
                <p className="eyebrow muted">PROCESO RÁPIDO & SEGURO</p>
                <h2>¿Cómo funciona VOLTREX DIGITAL?</h2>
              </div>
              <span className="muted-text">Tu compra digital en 3 simples pasos.</span>
            </div>
            <div className="steps-grid">
              {[
                ['01', 'Elige tu producto o servicio', 'Explora streaming, software, cursos e IA con garantía verificada.'],
                ['02', 'Arma tu solicitud express', 'Sin crear cuentas ni contraseñas. Solo indica tu WhatsApp de contacto.'],
                ['03', 'Recibe y activa al instante', 'Confirmamos tu pago por Yape, Plin o banco y recibes tus accesos al momento.'],
              ].map(([n, title, text]) => (
                <article key={n}>
                  <span>{n}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* FAQ Section */}
        {(view === 'home' || view === 'help') && (
          <section className="wrap faq-section">
            <div>
              <p className="eyebrow muted">CENTRO DE RESPUESTAS</p>
              <h2>Preguntas frecuentes</h2>
              <p>Todo lo que necesitas saber antes de solicitar tus productos digitales.</p>
              <a className="text-link" href="/contacto">
                Consultar asesor en vivo <ArrowUpRight size={17} />
              </a>
            </div>
            <Accordion type="single" collapsible>
              {FAQs.filter((_, i) => s.demoMode || i !== 5).map(([q, a], i) => (
                <AccordionItem value={String(i)} key={q}>
                  <AccordionTrigger>{q}</AccordionTrigger>
                  <AccordionContent>{a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        )}

        {/* Contact View */}
        {view === 'contact' && (
          <section className="wrap contact-section">
            <p className="eyebrow muted">ATENCIÓN PERSONALIZADA</p>
            <h1>
              Canales oficiales de <em>VOLTREX DIGITAL</em>
            </h1>
            <p>Estamos disponibles todos los días para resolver tus dudas y coordinar tus entregas express.</p>
            <div className="contact-grid">
              <article>
                <MessageCircle size={32} className="text-white" />
                <h2>WhatsApp Oficial</h2>
                <p>{contact ? 'Atención rápida en español para compras, entregas y soporte de garantías.' : 'Canal en configuración.'}</p>
                {contact ? (
                  <a href={contact} target="_blank" rel="noopener noreferrer" className="button primary">
                    Iniciar chat de WhatsApp <ArrowUpRight size={16} />
                  </a>
                ) : (
                  <span className="demo-note">Aún no configurado</span>
                )}
              </article>
              <article>
                <Mail size={32} className="text-white" />
                <h2>Correo Electrónico</h2>
                <p>{s.email || 'contacto@voltrexdigital.com'}</p>
                {s.email && (
                  <a className="text-link" href={'mailto:' + s.email}>
                    Escribir un correo <ArrowUpRight size={15} />
                  </a>
                )}
                <p className="contact-hours">
                  <Clock size={15} /> {s.hours || 'Atención de Lunes a Domingo: 8:00 AM – 11:00 PM'}
                </p>
              </article>
            </div>
          </section>
        )}

        {/* Legal Pages */}
        {view === 'legal' && (
          <section className="wrap legal-section">
            <a className="text-link" href="/">
              Volver al inicio <ArrowUpRight size={15} />
            </a>
            <h1>
              {slug === 'privacidad'
                ? 'Política de Privacidad'
                : slug === 'devoluciones'
                ? 'Política de Garantía y Devoluciones'
                : slug === 'cookies'
                ? 'Cookies y Almacenamiento Local'
                : 'Términos y Condiciones'}
            </h1>
            {s.demoMode && (
              <p className="demo-note">Contenido legal y condiciones de servicio del marketplace VOLTREX DIGITAL.</p>
            )}
            <p className="preline">
              {slug === 'privacidad'
                ? s.privacy
                : slug === 'devoluciones'
                ? s.returns
                : slug === 'cookies'
                ? 'Usamos almacenamiento local en tu navegador exclusivamente para persistir tu carrito de compras, moneda seleccionada y favoritos. No utilizamos cookies de rastreo publicitario de terceros.'
                : s.terms}
            </p>
            <p className="text-slate-500 text-xs mt-6">
              {s.businessName || s.brand}
              {s.email ? ' · ' + s.email : ''}
            </p>
          </section>
        )}

        {view === 'home' && s.newsletterEnabled && <Newsletter />}
      </main>

      {/* Footer */}
      <footer className="site-footer">
        <div className="wrap footer-main">
          <div>
            <Logo className="h-14 sm:h-16 md:h-20 max-w-[320px] mb-2" />
            <p>{s.tagline || 'Tu próximo nivel digital empieza aquí. Cuentas premium y licencias autorizadas con garantía inmediata.'}</p>
            <span className="footer-location">
              <Globe size={14} /> {s.country || 'Perú'} · Cobertura internacional
            </span>
          </div>
          <div>
            <h3>Catálogo</h3>
            <a href="/market">Todos los productos</a>
            <a href="/promociones">Promociones</a>
            <a href="/cursos">Cursos y talleres</a>
            <a href="/favoritos">Mis favoritos</a>
          </div>
          <div>
            <h3>Soporte</h3>
            <a href="/ayuda">Cómo comprar</a>
            <a href="/contacto">Canales de atención</a>
            <a href="/legal/devoluciones">Garantía de reposición</a>
          </div>
          <div>
            <h3>Legal</h3>
            <a href="/legal/terminos">Términos y condiciones</a>
            <a href="/legal/privacidad">Política de privacidad</a>
            <a href="/legal/cookies">Cookies</a>
          </div>
        </div>
        <div className="wrap footer-bottom">
          <span>© {new Date().getFullYear()} VOLTREX DIGITAL. Todos los derechos reservados.</span>
          <span>Marketplace tecnológico de productos digitales</span>
        </div>
      </footer>

      {/* Floating Action Buttons */}
      <div className="floating-actions">
        <button onClick={() => setCartOpen(true)} aria-label={'Ver carrito: ' + count + ' productos'}>
          <ShoppingBag size={20} />
          {count > 0 && <b>{count}</b>}
        </button>
        {contact && (
          <a href={contact} aria-label="Consultar por WhatsApp" target="_blank" rel="noopener noreferrer">
            <MessageCircle size={22} />
          </a>
        )}
      </div>

      {/* Cart Drawer Sheet */}
      <Sheet open={cartOpen} onOpenChange={setCartOpen}>
        <SheetContent className="cart-sheet">
          <SheetHeader>
            <SheetTitle>
              Tu carrito <span className="text-sky-400">({count})</span>
            </SheetTitle>
            <SheetDescription>Revisa tus productos antes de coordinar por WhatsApp.</SheetDescription>
          </SheetHeader>
          <CartContents />
        </SheetContent>
      </Sheet>

      {/* Mobile Menu Sheet */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="mobile-menu">
          <SheetHeader>
            <SheetTitle>VOLTREX DIGITAL</SheetTitle>
            <SheetDescription>Explora tu mundo digital.</SheetDescription>
          </SheetHeader>
          <nav>
            {[
              ['/', 'Inicio'],
              ['/market', 'Catálogo'],
              ['/promociones', 'Promociones'],
              ['/cursos', 'Cursos'],
              ['/favoritos', 'Favoritos'],
              ['/ayuda', 'Cómo comprar'],
              ['/contacto', 'Contacto'],
            ].map(([url, label]) => (
              <a href={url} key={url} onClick={() => setMenuOpen(false)}>
                {label}
                <ArrowUpRight size={15} />
              </a>
            ))}
          </nav>
        </SheetContent>
      </Sheet>

      {/* Mobile Filter Sheet */}
      <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
        <SheetContent side="left" className="mobile-menu">
          <SheetHeader>
            <SheetTitle>Filtrar catálogo</SheetTitle>
            <SheetDescription>Encuentra justo lo que buscas.</SheetDescription>
          </SheetHeader>
          <FilterContent />
        </SheetContent>
      </Sheet>

      {/* Floating Product Detail Modal */}
      {modalProduct && (
        <ProductFloatingModal
          product={modalProduct}
          tab={modalTab}
          onTabChange={setModalTab}
          onClose={closeProductModal}
          onAddToCart={() => add(modalProduct)}
          money={money}
          whatsappNumber={s.whatsapp || '51935245236'}
        />
      )}
    </>
  );
}

function Newsletter() {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  return (
    <section className="wrap newsletter">
      <div>
        <span className="eyebrow">OFERTAS & LANZAMIENTOS</span>
        <h2>Suscríbete para recibir promociones exclusivas</h2>
        <p>Entérate primero de nuevos ingresos, restocks de cuentas y cupones de descuento.</p>
      </div>
      {done ? (
        <p className="newsletter-success">
          <CheckCircle2 /> ¡Suscripción confirmada! Te avisaremos de las novedades.
        </p>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            try {
              await api('newsletter', {email, consent});
              setDone(true);
            } catch (e) {
              toast.error((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          <div>
            <input
              aria-label="Tu correo electrónico"
              type="email"
              placeholder="Ingresa tu correo electrónico"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button aria-label="Suscribirme" disabled={busy || !consent}>
              {busy ? <Loader2 className="spin" size={18} /> : <ArrowRight size={20} />}
            </button>
          </div>
          <label className="check-label">
            <Checkbox checked={consent} onCheckedChange={(v) => setConsent(v === true)} />
            <span>
              Acepto recibir novedades y la <a href="/legal/privacidad">política de privacidad</a>.
            </span>
          </label>
        </form>
      )}
    </section>
  );
}

function CheckoutForm({cart, settings: s, subtotal}: {cart: CartItem[]; settings: Settings; subtotal: number}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [method, setMethod] = useState('coordinar');
  const [consent, setConsent] = useState(false);
  const [coupon, setCoupon] = useState('');
  const [applied, setApplied] = useState('');
  const [discount, setDiscount] = useState(0);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{id: string; message: string; demo: boolean; url: string | null; total: number} | null>(null);
  const [err, setErr] = useState('');
  const [key, setKey] = useState('');

  useEffect(() => {
    setKey(crypto.randomUUID());
    setResult(null);
    setApplied('');
    setDiscount(0);
  }, [JSON.stringify(cart)]);

  async function applyCoupon() {
    try {
      const q = await api<{discount: number}>('quote', {items: cart, coupon});
      setDiscount(q.discount);
      setApplied(coupon.toUpperCase());
      toast.success('Cupón aplicado');
    } catch (e) {
      setApplied('');
      setDiscount(0);
      toast.error((e as Error).message);
    }
  }

  if (result)
    return (
      <div className="checkout-form success-panel">
        <CheckCircle2 size={44} />
        <p className="eyebrow">{result.demo ? 'SOLICITUD EN MODO PRUEBA' : 'PEDIDO PREPARADO CON ÉXITO'}</p>
        <h2>{result.demo ? 'Simulación de pedido lista.' : '¡Todo listo para coordinar!'}</h2>
        <p>
          {result.demo
            ? 'Estás probando la tienda. Esta solicitud no genera cobro real.'
            : 'Haz clic abajo para abrir WhatsApp y enviar los detalles a nuestro asesor de ventas.'}
        </p>
        <div className="order-reference">Código de referencia: {result.id}</div>
        <pre>{result.message}</pre>
        {result.url && (
          <a className="button primary full" href={result.url} target="_blank" rel="noopener noreferrer">
            Enviar por WhatsApp <MessageCircle size={18} />
          </a>
        )}
        <button
          className="button secondary full"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(result.message);
              toast.success('Mensaje copiado al portapapeles');
            } catch {
              toast.error('Selecciona el texto para copiarlo.');
            }
          }}
        >
          <Copy size={16} /> Copiar mensaje de pedido
        </button>
        <button
          className="text-link"
          onClick={() => {
            setResult(null);
            setKey(crypto.randomUUID());
          }}
        >
          Modificar pedido
        </button>
      </div>
    );

  return (
    <form
      className="checkout-form"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setErr('');
        try {
          setResult(
            await api('checkout', {
              idempotencyKey: key,
              name,
              phone,
              email,
              note,
              method,
              consent,
              coupon: applied,
              items: cart,
            })
          );
        } catch (e) {
          setErr((e as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="form-section-title">
        <span>01</span>
        <h2>Datos de contacto para la entrega</h2>
      </div>
      <label>
        Tu nombre completo
        <input
          required
          maxLength={100}
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ej: Carlos Mendoza"
        />
      </label>
      <div className="form-columns">
        <label>
          WhatsApp (para recibir accesos)
          <input
            required
            autoComplete="tel"
            type="tel"
            maxLength={22}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+51 999 999 999"
          />
        </label>
        <label>
          Correo (opcional)
          <input
            type="email"
            autoComplete="email"
            maxLength={200}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@correo.com"
          />
        </label>
      </div>

      <div className="form-section-title">
        <span>02</span>
        <h2>Preferencia de pago y detalles</h2>
      </div>
      <label>
        ¿Cómo prefieres abonar?
        <Picker
          value={method}
          onChange={setMethod}
          label="Preferencia de pago"
          options={[
            {value: 'coordinar', label: 'Coordinar directamente por WhatsApp'},
            {value: 'yape', label: 'Yape'},
            {value: 'plin', label: 'Plin'},
            {value: 'transferencia', label: 'Transferencia bancaria (BCP, BBVA, Interbank)'},
          ]}
        />
      </label>
      <p className="microcopy">La confirmación y datos de pago se validan en el chat antes de transferir.</p>
      <label>
        Nota o especificación adicional (opcional)
        <textarea
          value={note}
          maxLength={1000}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Ej: Quisiera que sea perfil individual, o tengo una consulta de activación..."
          rows={3}
        />
      </label>
      <label>
        ¿Tienes un cupón de descuento?
        <div className="coupon-field">
          <input
            value={coupon}
            maxLength={30}
            onChange={(e) => setCoupon(e.target.value.toUpperCase())}
            placeholder={s.demoMode ? 'Prueba VOLTREX10' : 'Código de cupón'}
          />
          <button type="button" onClick={applyCoupon}>
            Aplicar
          </button>
        </div>
      </label>
      {applied && <p className="lime">{applied}: − S/ {discount.toFixed(2)}</p>}
      <div className="checkout-total">
        <span>Total en soles</span>
        <strong>S/ {(subtotal - discount).toFixed(2)}</strong>
      </div>
      <label className="check-label">
        <Checkbox checked={consent} onCheckedChange={(v) => setConsent(v === true)} />
        <span>
          Acepto los <a href="/legal/terminos">términos</a> y la <a href="/legal/privacidad">política de privacidad</a> para tramitar mi pedido.
        </span>
      </label>
      {err && (
        <p role="alert" className="error-text">
          {err}
        </p>
      )}
      <button className="button primary full" disabled={busy || !consent}>
        {busy ? <Loader2 size={18} className="spin" /> : <MessageCircle size={18} />}
        {s.demoMode ? 'Preparar pedido de prueba' : 'Preparar pedido por WhatsApp'}
      </button>
      <p className="microcopy">
        <LockKeyhole size={14} /> Sin cobros automáticos con tarjeta. Todo se valida directamente con un asesor humano.
      </p>
    </form>
  );
}
