'use client';
import {useEffect, useState, useRef} from 'react';
import {
  Search,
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
import type {Catalog, Product, CartItem, Settings} from '@/lib/types';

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

function HeroParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let animId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 520);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.height = canvas.parentElement?.clientHeight || 520;
    };
    window.addEventListener('resize', handleResize);

    const count = Math.min(width > 768 ? 45 : 22, 55);
    const particles: {x: number; y: number; vx: number; vy: number; radius: number; alpha: number; color: string}[] = [];

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 2 + 1,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        color: Math.random() > 0.5 ? 'rgba(0, 212, 255,' : 'rgba(59, 130, 246,',
        alpha: Math.random() * 0.5 + 0.3,
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color + p.alpha + ')';
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(59, 130, 246, ${0.22 * (1 - dist / 100)})`;
            ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none opacity-50" />;
}

const CYBER_CATEGORIES = [
  { id: 'all', name: 'Todas las Categorías', keyword: '', img: '/images/categories/all.png' },
  { id: 'disney', name: 'Disney+', keyword: 'Disney', img: '/images/categories/disney.png' },
  { id: 'netflix', name: 'Netflix', keyword: 'Netflix', img: '/images/categories/netflix.png' },
  { id: 'prime', name: 'Prime Video', keyword: 'Prime', img: '/images/categories/prime.png' },
  { id: 'hbo', name: 'HBO Max', keyword: 'HBO', img: '/images/categories/hbo.png' },
  { id: 'capcut', name: 'CapCut', keyword: 'CapCut', img: '/images/categories/capcut.png' },
  { id: 'crunchyroll', name: 'Crunchyroll', keyword: 'Crunchyroll', img: '/images/categories/crunchyroll.png' },
  { id: 'chatgpt', name: 'ChatGPT', keyword: 'Chat', img: '/images/categories/chatgpt.png' },
  { id: 'spotify', name: 'Spotify', keyword: 'Spotify', img: '/images/categories/spotify.png' },
  { id: 'youtube', name: 'YouTube', keyword: 'YouTube', img: '/images/categories/youtube.png' },
  { id: 'canva', name: 'Canva Pro', keyword: 'Canva', img: '/images/categories/canva.png' },
  { id: 'office', name: 'Windows / Office', keyword: 'Office', img: '/images/categories/office.png' },
  { id: 'cursos', name: 'Cursos IA', keyword: 'Curso', img: '/images/categories/cursos.png' },
];

function CategoriesBar({
  activeCategory,
  onSelectCategory,
}: {
  activeCategory: string;
  onSelectCategory: (id: string, keyword: string) => void;
}) {
  const [selectedId, setSelectedId] = useState('all');
  const scrollRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [thumbWidthPct, setThumbWidthPct] = useState(45);

  const updateScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) {
      setScrollProgress(0);
      setThumbWidthPct(100);
    } else {
      const ratio = el.clientWidth / el.scrollWidth;
      const widthPct = Math.max(20, Math.min(80, ratio * 100));
      setThumbWidthPct(widthPct);
      setScrollProgress(el.scrollLeft / maxScroll);
    }
  };

  useEffect(() => {
    updateScroll();
    window.addEventListener('resize', updateScroll);
    return () => window.removeEventListener('resize', updateScroll);
  }, []);

  const handleScroll = () => {
    updateScroll();
  };

  const scroll = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const amount = direction === 'left' ? -280 : 280;
    el.scrollBy({ left: amount, behavior: 'smooth' });
  };

  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    const el = scrollRef.current;
    if (!track || !el) return;
    const rect = track.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const pct = Math.max(0, Math.min(1, clickX / rect.width));
    const maxScroll = el.scrollWidth - el.clientWidth;
    el.scrollTo({ left: pct * maxScroll, behavior: 'smooth' });
  };

  const handleClick = (id: string, keyword: string) => {
    setSelectedId(id);
    onSelectCategory(id, keyword);
  };

  const thumbLeft = scrollProgress * (100 - thumbWidthPct);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 my-6 sm:my-8 relative z-20">
      <div className="w-full relative rounded-2xl overflow-hidden shadow-[0_0_35px_rgba(139,92,246,0.22)] border border-[#8B5CF6]/40 bg-gradient-to-b from-[#110E24]/90 via-[#0B0918]/95 to-[#080712] p-4 sm:p-5 flex flex-col gap-3">
        {/* Header: Categorías & 13 disponibles */}
        <div className="flex items-center justify-between px-2 pt-1">
          <div className="flex items-center gap-2">
            <h2 className="font-['Orbitron',sans-serif] font-black text-lg sm:text-xl text-white tracking-wider">
              Categorías
            </h2>
          </div>
          <span className="text-xs font-semibold text-slate-400 tracking-wider">
            13 disponibles
          </span>
        </div>

        {/* Scrollable Track */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="overflow-x-auto scrollbar-none flex items-center gap-2 sm:gap-3 py-2 px-1 scroll-smooth"
        >
          {CYBER_CATEGORIES.map((cat) => {
            const isCurrent = selectedId === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => handleClick(cat.id, cat.keyword)}
                aria-label={`Filtrar por ${cat.name}`}
                title={`Filtrar por ${cat.name}`}
                className={`flex-shrink-0 min-w-[100px] sm:min-w-[115px] flex flex-col items-center justify-center py-2 px-2 rounded-2xl cursor-pointer transition-all duration-200 focus:outline-none select-none group ${
                  isCurrent
                    ? 'ring-2 ring-cyan-400 bg-cyan-400/10 shadow-[0_0_20px_rgba(0,212,255,0.4)]'
                    : 'hover:bg-purple-500/15 hover:ring-1 hover:ring-purple-400/50 hover:shadow-[0_0_15px_rgba(168,85,247,0.3)]'
                }`}
              >
                <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] flex items-center justify-center">
                  <img
                    src={cat.img}
                    alt={cat.name}
                    className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-105 transition-transform select-none pointer-events-none"
                    loading="eager"
                  />
                </div>
                <span className="mt-2 font-['Orbitron',sans-serif] text-[10px] sm:text-[11px] font-bold text-slate-200 tracking-wider text-center uppercase whitespace-nowrap">
                  {cat.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Functional Slider and Left/Right Navigation */}
        <div className="flex items-center gap-2.5 sm:gap-4 px-2 pt-2">
          <button
            onClick={() => scroll('left')}
            aria-label="Desplazar a la izquierda"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-purple-300 hover:text-white hover:bg-purple-500/20 active:scale-95 transition-all focus:outline-none shrink-0"
          >
            <ChevronLeft size={20} />
          </button>

          <div
            ref={trackRef}
            onClick={handleTrackClick}
            className="relative flex-1 h-2 bg-[#1C1830] rounded-full overflow-hidden cursor-pointer group/track"
            title="Haz clic para deslizar"
          >
            <div
              style={{
                left: `${thumbLeft}%`,
                width: `${thumbWidthPct}%`,
              }}
              className="absolute top-0 bottom-0 bg-gradient-to-r from-[#A78BFA] via-[#8B5CF6] to-[#7C3AED] rounded-full shadow-[0_0_12px_rgba(167,139,250,0.6)] transition-all duration-150 pointer-events-none"
            />
          </div>

          <button
            onClick={() => scroll('right')}
            aria-label="Desplazar a la derecha"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-purple-300 hover:text-white hover:bg-purple-500/20 active:scale-95 transition-all focus:outline-none shrink-0"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </section>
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

  const s = data?.settings || defaultSettings;
  const products = data?.products || [];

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

  useEffect(() => setPage(1), [query, category, sort, stockOnly]);

  const money = (n: number) => displayPrice(n, currency, s);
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
    document.getElementById('catalogo')?.scrollIntoView({behavior: 'smooth', block: 'start'});
  }

  function handleCyberCategory(catId: string, keyword: string) {
    if (catId === 'all') {
      setCategory('all');
      setQuery('');
    } else {
      const exists = s.categories.some((c) => c.id === catId);
      if (exists) {
        setCategory(catId);
        setQuery('');
      } else {
        setCategory('all');
        setQuery(keyword);
      }
    }
    setFilterOpen(false);
    document.getElementById('catalogo')?.scrollIntoView({behavior: 'smooth', block: 'start'});
  }

  const contact = whatsappLink(s.whatsapp || '51935245236', 'Hola, ZENTRIX DIGITAL. Quisiera información y disponibilidad de sus productos.');
  const categoryName = (id: string) => s.categories.find((c) => c.id === id)?.name || id;

  const filtered = products
    .filter(
      (p) =>
        (category === 'all' || p.category === category) &&
        (!stockOnly || p.stock > 0) &&
        (view !== 'favorites' || favorites.includes(p.id)) &&
        (view !== 'promos' || p.originalPrice > p.price) &&
        `${p.name} ${p.subtitle} ${categoryName(p.category)}`.toLocaleLowerCase('es').includes(query.toLocaleLowerCase('es'))
    )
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
    const discount = p.originalPrice > p.price ? Math.round((1 - p.price / p.originalPrice) * 100) : 0;
    return (
      <article className="product-card group">
        <div className="card-image-wrap">
          <a href={'/producto/' + p.slug} tabIndex={-1} aria-hidden="true">
            <ProductArt product={p} />
          </a>
          <button
            className={'favorite-button ' + (favorites.includes(p.id) ? 'selected' : '')}
            aria-label={(favorites.includes(p.id) ? 'Quitar de' : 'Agregar a') + ' favoritos: ' + p.name}
            aria-pressed={favorites.includes(p.id)}
            onClick={() => favorite(p)}
          >
            <Heart size={16} fill={favorites.includes(p.id) ? 'currentColor' : 'none'} />
          </button>
          {discount > 0 && <span className="card-badge promo">-{discount}% OFF</span>}
          {!discount && p.badge && <span className="card-badge">{p.badge}</span>}
        </div>
        <div className="card-copy">
          <div className="card-category">
            <span>{categoryName(p.category)}</span>
            <div className="flex items-center gap-1 text-amber-400">
              <Star size={11} fill="currentColor" />
              <span className="text-[10px] font-bold text-amber-300">4.9</span>
            </div>
          </div>
          <a href={'/producto/' + p.slug} className="card-title">
            {p.name}
          </a>
          <p className="card-subtitle">{p.subtitle}</p>
          <div className="card-price">
            <strong>{money(p.price)}</strong>
            {p.originalPrice > p.price && <del>{money(p.originalPrice)}</del>}
          </div>
          <div className="card-bottom">
            <span className={p.stock ? 'stock' : 'sold-out'}>
              {p.stock ? (
                <>
                  <Check size={13} /> Disponible
                </>
              ) : (
                'Agotado'
              )}
            </span>
            <button
              className="add-button"
              disabled={!p.stock}
              onClick={() => add(p)}
              aria-label={'Agregar ' + p.name}
            >
              <Plus size={15} /> Agregar
            </button>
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

      {/* ================= TOP TRUST / NOTIFICATION BAR ================= */}
      <div className="bg-[#080C14] text-slate-300 text-xs py-2 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4 text-[11px] sm:text-xs">
            <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <span className="size-2 rounded-full bg-emerald-400 animate-pulse inline-block" style={{boxShadow: '0 0 8px #10B981'}} />
              Sistema de entrega express activo
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 text-slate-400">
              <ShieldCheck size={14} className="text-blue-400" />
              Garantía de reposición en todas las cuentas
            </span>
          </div>
          <div className="flex items-center gap-4 text-[11px] sm:text-xs">
            <span className="hidden sm:inline text-slate-400">Canales oficiales:</span>
            <a
              href={contact || 'https://wa.me/51935245236'}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-emerald-400 text-slate-300 transition-colors flex items-center gap-1"
            >
              <Phone size={12} className="text-emerald-400" />
              <span>+51 935 245 236</span>
            </a>
            <a
              href="https://t.me/zentrix_soporte"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-sky-400 text-slate-300 transition-colors flex items-center gap-1"
            >
              <Send size={12} className="text-sky-400" />
              <span>@zentrix_soporte</span>
            </a>
            <a href="/ayuda" className="text-blue-400 hover:text-white underline ml-1 font-medium">
              Ayuda & FAQ
            </a>
          </div>
        </div>
      </div>

      {/* ================= MAIN HEADER (NAVBAR) ================= */}
      <header className="sticky top-0 z-40 bg-[#0F172A] border-b border-slate-800 text-white shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-3">
            <button className="icon-button mobile-only lg:hidden mr-1" aria-label="Abrir menú" onClick={() => setMenuOpen(true)}>
              <Menu size={22} />
            </button>

            {/* Logo Brand */}
            <Logo />

            {/* Header Search Bar (Center, White Pill) */}
            <div className="flex-1 max-w-xl hidden lg:block mx-4">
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
                  id="header-search-input"
                  placeholder="Buscar cuentas, software, licencias, cursos..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="w-full bg-white text-slate-900 placeholder-slate-400 text-sm rounded-xl pl-10 pr-4 py-2.5 font-medium border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                />
                <Search size={16} className="text-slate-400 absolute left-3.5 top-3" />
              </form>
            </div>

            {/* Header Actions: Explorar, Panel CEO, Carrito */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Explorar Button */}
              <button
                onClick={() => setFilterOpen(true)}
                className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-200 hover:text-white px-3 py-2 rounded-lg hover:bg-slate-800/80 transition-colors"
              >
                <LayoutGrid size={16} className="text-blue-400" />
                <span className="hidden sm:inline">Explorar</span>
                <ChevronDown size={14} className="text-slate-400" />
              </button>

              {/* Panel CEO Badge Button */}
              <a
                href="/admin"
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600/20 border border-blue-500/35 text-blue-400 hover:bg-blue-600 hover:text-white text-xs sm:text-sm font-semibold transition-all shadow-sm"
              >
                <ShieldCheck size={16} />
                <span className="hidden sm:inline">Panel CEO</span>
                <ArrowRight size={13} className="opacity-70" />
              </a>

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
                className="relative flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-semibold text-xs sm:text-sm px-3.5 sm:px-4 py-2.5 rounded-xl shadow-lg shadow-blue-900/40 hover:shadow-[0_0_20px_rgba(37,99,235,0.5)] transition-all active:scale-95"
                aria-label={'Abrir carrito, ' + count + ' productos'}
              >
                <ShoppingCart size={18} />
                <span className="hidden md:inline font-bold">Carrito</span>
                <span className="bg-amber-400 text-slate-950 font-extrabold text-[11px] size-5 rounded-full flex items-center justify-center shadow">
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
                className="w-full bg-white text-slate-900 placeholder-slate-400 text-xs sm:text-sm rounded-xl pl-9 pr-4 py-2 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <Search size={15} className="text-slate-400 absolute left-3 top-2.5" />
            </form>
          </div>
        </div>
      </header>

      <main id="contenido">
        {/* ================= HERO SECTION (MATCHING USER SCREENSHOT) ================= */}
        {view === 'home' && (
          <section className="relative bg-[#0F172A] text-white overflow-hidden py-14 sm:py-20 lg:py-24 border-b border-slate-800">
            <HeroParticles />

            {/* Glowing radial ambient lights */}
            <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[750px] h-[350px] bg-blue-600/20 blur-[120px] rounded-full pointer-events-none" />
            <div className="absolute bottom-0 right-10 w-[420px] h-[260px] bg-cyan-400/15 blur-[100px] rounded-full pointer-events-none" />

            <div className="relative max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center text-center">
              {/* Category Pill Tag at Top */}
              <div className="inline-flex items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-xs sm:text-sm font-semibold text-blue-200 mb-6 shadow-inner mx-auto">
                <span className="size-2 rounded-full bg-cyan-400 animate-ping" />
                <span className="text-white">Catálogo Actualizado 2026</span>
                <span className="text-slate-500">|</span>
                <span className="text-amber-300 font-bold">Entrega Instantánea</span>
              </div>

              {/* Main Techno Display Title (Centered Orbitron Font) */}
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-display font-black tracking-tight leading-[1.18] text-center w-full max-w-4xl mx-auto mb-6 text-white">
                <span className="block text-center">Productos Digitales</span>
                <span className="block text-center mt-1 sm:mt-2">
                  Autorizados con{' '}
                  <span className="bg-gradient-to-r from-blue-400 via-sky-300 to-cyan-400 bg-clip-text text-transparent">
                    Garantía
                  </span>
                </span>
                <span className="block text-center mt-1 sm:mt-2">
                  <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-400 bg-clip-text text-transparent">
                    Inmediata
                  </span>
                </span>
              </h1>

              {/* Subtitle */}
              <p className="text-sm sm:text-base lg:text-lg text-slate-300 max-w-2xl w-full mx-auto mb-8 font-normal leading-relaxed text-center">
                Streaming premium, licencias de software original, cursos de formación, herramientas de inteligencia artificial y combos al mejor precio verificado.
              </p>

              {/* Big Centered Search Box */}
              <div className="max-w-2xl w-full mx-auto">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setQuery(searchInput);
                    document.getElementById('catalogo')?.scrollIntoView({behavior: 'smooth'});
                  }}
                  className="p-1.5 sm:p-2 bg-white rounded-2xl shadow-2xl shadow-slate-950/60 border-2 border-white/90 flex items-center gap-2 transition-all focus-within:ring-4 focus-within:ring-blue-500/40"
                >
                  <div className="pl-3 text-slate-400">
                    <Search size={20} className="text-blue-600" />
                  </div>
                  <input
                    type="text"
                    id="hero-search-input"
                    placeholder="¿Qué servicio o cuenta estás buscando hoy? Ej: Netflix, Chat..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    className="w-full bg-transparent text-slate-900 placeholder-slate-400 text-sm sm:text-base font-semibold focus:outline-none px-2 py-2 text-center sm:text-left"
                  />
                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl transition-all shadow-md shrink-0 flex items-center gap-2"
                  >
                    <span>Buscar</span>
                    <ArrowRight size={16} />
                  </button>
                </form>
              </div>
            </div>
          </section>
        )}

        {/* ================= CYBER CATEGORIES CAROUSEL ================= */}
        {view === 'home' && (
          <CategoriesBar
            activeCategory={category}
            onSelectCategory={handleCyberCategory}
          />
        )}

        {/* ================= CATALOG & MARKETPLACE SECTION ================= */}
        {['home', 'market', 'promos', 'cursos', 'favorites'].includes(view) && (
          <section className="wrap catalog-section" id="catalogo">
            <div className="section-top">
              <div>
                <p className="eyebrow muted">MARKETPLACE AUTORIZADO</p>
                <h1 className="section-heading">
                  {view === 'promos'
                    ? 'Promociones y Descuentos Exclusivos'
                    : view === 'cursos'
                    ? 'Formación, Cursos y Habilidades'
                    : view === 'favorites'
                    ? 'Tus Productos Favoritos'
                    : 'Catálogo de Productos'}
                </h1>
              </div>
              {view === 'home' && (
                <a className="text-link" href="/market">
                  Ver todo el catálogo <ArrowUpRight size={16} />
                </a>
              )}
            </div>

            {s.demoMode && (
              <div className="demo-note">
                <span>DEMO</span> Catálogo oficial en demostración · Productos, precios referenciales y stock garantizado.
              </div>
            )}

            {/* Exclusive Full-Width Products Catalog */}
            <div className="w-full">
              <div className="catalog-toolbar">
                <div className="filter-chips flex items-center gap-3">
                  <span className="font-semibold text-slate-200 flex items-center gap-2 text-sm">
                    <span>{query ? 'Resultados para “' + query + '”' : category === 'all' ? 'Todos los productos' : categoryName(category)}</span>
                    <span className="px-2 py-0.5 rounded-full bg-blue-600/20 text-blue-400 font-bold text-xs">{filtered.length}</span>
                  </span>
                  {(query || category !== 'all' || stockOnly) && (
                    <button
                      className="icon-button"
                      aria-label="Limpiar filtros"
                      onClick={() => {
                        setCategory(view === 'cursos' ? 'cursos' : 'all');
                        setQuery('');
                        setSearchInput('');
                        setStockOnly(false);
                      }}
                    >
                      <X size={15} />
                    </button>
                  )}
                  <label className="inline-flex items-center gap-2 ml-2 text-xs text-slate-400 hover:text-slate-200 cursor-pointer select-none transition-colors">
                    <input
                      type="checkbox"
                      checked={stockOnly}
                      onChange={(e) => setStockOnly(e.target.checked)}
                      className="rounded border-slate-700 bg-slate-800 text-blue-600 focus:ring-blue-500 size-3.5"
                    />
                    <span>Solo en stock</span>
                  </label>
                </div>
                <Picker
                  value={sort}
                  onChange={setSort}
                  label="Ordenar productos"
                  options={[
                    {value: 'featured', label: 'Destacados primero'},
                    {value: 'low', label: 'Menor precio'},
                    {value: 'high', label: 'Mayor precio'},
                    {value: 'new', label: 'Más recientes'},
                    {value: 'name', label: 'Nombre: A–Z'},
                  ]}
                />
              </div>

              {error ? (
                <div className="error-box">
                  <p>{error}</p>
                  <button className="button secondary" onClick={() => location.reload()}>
                    <RotateCcw size={16} /> Reintentar
                  </button>
                </div>
              ) : !data ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <Skeleton key={n} className="h-80 rounded-xl" />
                  ))}
                </div>
              ) : filtered.length ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                    {filtered.slice((Math.min(page, pages) - 1) * pageSize, Math.min(page, pages) * pageSize).map((p) => (
                      <Card p={p} key={p.id} />
                    ))}
                  </div>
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
                </>
              ) : (
                <EmptyState
                  title={view === 'favorites' ? 'No tienes productos en favoritos' : 'No se encontraron productos'}
                  text={
                    view === 'favorites'
                      ? 'Toca el icono de corazón en cualquier tarjeta para guardarlo aquí.'
                      : 'Intenta con otro término de búsqueda o selecciona otra categoría.'
                  }
                />
              )}
            </div>

            {currency === 'USD' && (
              <p className="currency-note">
                Precios referenciales en USD · 1 USD = S/ {s.usdRate.toFixed(2)} · {s.rateDate || 'Tipo de cambio del día'}. El pedido se coordina en soles.
              </p>
            )}
          </section>
        )}

        {/* Product Detail View */}
        {view === 'product' && (
          <section className="wrap detail-section">
            {!data ? (
              error ? (
                <div className="error-box" role="alert">
                  {error}
                  <button className="button secondary" onClick={() => location.reload()}>
                    Reintentar
                  </button>
                </div>
              ) : (
                <Skeleton className="h-96" />
              )
            ) : (
              (() => {
                const p = products.find((p) => p.slug === slug);
                if (!p)
                  return (
                    <EmptyState
                      title="Producto no encontrado"
                      text="El producto seleccionado puede haber sido retirado o cambiado de enlace."
                    />
                  );
                return (
                  <>
                    <div className="breadcrumbs">
                      <a href="/market">Catálogo</a>
                      <ChevronRight size={13} />
                      <a href={'/market?cat=' + p.category}>{categoryName(p.category)}</a>
                      <ChevronRight size={13} />
                      <span>{p.name}</span>
                    </div>
                    <div className="product-detail">
                      <div>
                        <ProductArt product={p.gallery.length ? {...p, gallery: [p.gallery[gallery] || p.gallery[0]]} : p} large />
                        {p.gallery.length > 1 && (
                          <div className="thumbnails">
                            {p.gallery.map((url, i) => (
                              <button
                                onClick={() => setGallery(i)}
                                className={gallery === i ? 'active' : ''}
                                key={url}
                                aria-label={'Ver imagen ' + (i + 1)}
                              >
                                <img src={url} alt={'Miniatura ' + (i + 1)} />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="detail-info">
                        <p className="eyebrow muted">{categoryName(p.category)} · GARANTÍA VERIFICADA</p>
                        <h1>{p.name}</h1>
                        <p>{p.subtitle}</p>
                        <div className="detail-price">
                          <strong>{money(p.price)}</strong>
                          {p.originalPrice > p.price && <del>{money(p.originalPrice)}</del>}
                        </div>
                        <div className="detail-stock">
                          {p.stock ? (
                            <>
                              <CheckCircle2 size={16} /> {p.stock} unidades listas para entrega express
                            </>
                          ) : (
                            'Agotado temporalmente'
                          )}
                        </div>
                        <dl className="product-specs">
                          <div>
                            <dt>
                              <Clock size={15} /> Duración
                            </dt>
                            <dd>{p.duration}</dd>
                          </div>
                          <div>
                            <dt>
                              <Globe size={15} /> Región
                            </dt>
                            <dd>{p.region}</dd>
                          </div>
                          <div>
                            <dt>
                              <Package size={15} /> Entrega
                            </dt>
                            <dd>{p.delivery}</dd>
                          </div>
                        </dl>
                        <button className="button primary full" disabled={!p.stock} onClick={() => add(p)}>
                          <ShoppingBag size={18} />
                          {p.stock ? 'Agregar al carrito' : 'Producto agotado'}
                        </button>
                        <button className="button secondary full" onClick={() => favorite(p)}>
                          <Heart size={16} fill={favorites.includes(p.id) ? 'currentColor' : 'none'} />
                          {favorites.includes(p.id) ? 'Guardado en favoritos' : 'Guardar en favoritos'}
                        </button>
                        <p className="microcopy">La entrega y el pago se coordinan por WhatsApp con confirmación previa.</p>
                      </div>
                    </div>

                    <Tabs defaultValue="description" className="product-tabs">
                      <TabsList>
                        <TabsTrigger value="description">Descripción</TabsTrigger>
                        <TabsTrigger value="includes">Qué incluye</TabsTrigger>
                        <TabsTrigger value="conditions">Condiciones & Garantía</TabsTrigger>
                        <TabsTrigger value="reviews">Opiniones (4.9/5)</TabsTrigger>
                      </TabsList>
                      <TabsContent value="description">
                        <h2>Detalles del producto</h2>
                        <p className="preline">{p.description}</p>
                      </TabsContent>
                      <TabsContent value="includes">
                        <h2>Beneficios y características</h2>
                        <ul className="feature-list">
                          {p.features.map((f, i) => (
                            <li key={i}>
                              <Check size={17} />
                              {f}
                            </li>
                          ))}
                        </ul>
                      </TabsContent>
                      <TabsContent value="conditions">
                        <h2>Garantía y activación</h2>
                        <p>{p.warranty}</p>
                        <p>Atención directa por WhatsApp para soporte de activación y consultas técnicas.</p>
                        <a className="text-link" href="/legal/devoluciones">
                          Ver política de garantía y devoluciones <ArrowUpRight size={15} />
                        </a>
                      </TabsContent>
                      <TabsContent value="reviews">
                        <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800">
                          <div className="flex items-center gap-2 mb-2 text-amber-400">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star key={s} size={16} fill="currentColor" />
                            ))}
                            <span className="font-bold text-white text-sm ml-2">4.9 de 5 estrellas</span>
                          </div>
                          <p className="text-slate-400 text-sm">Más de 1,200 compras completadas con éxito este mes.</p>
                        </div>
                      </TabsContent>
                    </Tabs>

                    <div className="section-top">
                      <h2>Productos recomendados</h2>
                      <a href="/market" className="text-link">
                        Explorar más <ArrowRight size={15} />
                      </a>
                    </div>
                    <div className="related-grid">
                      {products
                        .filter((x) => x.id !== p.id)
                        .sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category))
                        .slice(0, 4)
                        .map((p) => (
                          <Card p={p} key={p.id} />
                        ))}
                    </div>
                  </>
                );
              })()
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
                <h2>¿Cómo funciona ZENTRIX DIGITAL?</h2>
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
              Canales oficiales de <em>ZENTRIX DIGITAL</em>
            </h1>
            <p>Estamos disponibles todos los días para resolver tus dudas y coordinar tus entregas express.</p>
            <div className="contact-grid">
              <article>
                <MessageCircle size={32} className="text-emerald-400" />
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
                <Mail size={32} className="text-sky-400" />
                <h2>Correo Electrónico</h2>
                <p>{s.email || 'contacto@zentrixdigital.com'}</p>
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
              <p className="demo-note">Contenido legal y condiciones de servicio del marketplace ZENTRIX DIGITAL.</p>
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
            <Logo />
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
          <span>© {new Date().getFullYear()} ZENTRIX DIGITAL. Todos los derechos reservados.</span>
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
            <SheetTitle>ZENTRIX DIGITAL</SheetTitle>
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
            placeholder={s.demoMode ? 'Prueba ZENTRIX10' : 'Código de cupón'}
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
