// Shared TypeScript types for Zentrix Digital v2.0

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  gradient: string;
  description?: string | null;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Provider {
  id: string;
  name: string;
  slug: string;
  logo: string;
  verified: boolean;
  rating: number;
  reviewsCount: number;
  salesCount: number;
  responseTime: string;
  whatsapp?: string | null;
  telegram?: string | null;
  description?: string | null;
  nametags?: string | null;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  providerId: string;
  price: number;
  currency: string;
  promoPrice?: number | null;
  stock: number;
  restockSoon: boolean;
  visible?: boolean;
  tags: string[];
  includes: string[];
  howToUse: string[];
  duration: string;
  region: string;
  compatibility: string[];
  warranty: string;
  support: string;
  gallery: string[];
  views: number;
  sales: number;
  restocks: number;
  rating: number;
  reviewsCount: number;
  bulkDiscounts: { min: number; discount: number }[];
  publishedAt: string;
  updatedAt: string;
  createdAt?: string;
  category?: Category;
  provider?: Provider;
}

export interface Media {
  id: string;
  title: string;
  type: string;
  size: string;
  format: string;
  url: string;
  filename: string;
  createdAt: string;
  updatedAt: string;
}

export interface RestockRequest {
  id: string;
  clientName: string;
  contactChannel: string;
  contactValue: string;
  productName: string;
  requestedBatch: number;
  notes?: string | null;
  status: "pendiente" | "en_tramite" | "completado" | string;
  createdAt: string;
  updatedAt: string;
}

export interface Promotion {
  id: string;
  name: string;
  code: string;
  discount: number;
  appliesTo: string;
  active: boolean;
  usageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerQuery {
  id: string;
  client: string;
  channel: string;
  subject: string;
  message: string;
  status: "pendiente" | "respondida" | "archivada" | string;
  createdAt: string;
  updatedAt: string;
}

export interface SiteConfig {
  id: string;
  supportWhatsapp: string;
  supportTelegram: string;
  supportEmail: string;
  ceoWhatsapp: string;
  ceoTelegram: string;
  updatedAt?: string;
}

export interface AuditLog {
  id: string;
  action: string;
  user: string;
  ip?: string;
  level: "info" | "warning" | "alert" | string;
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  productName: string;
  author: string;
  rating: number;
  comment: string;
  verified: boolean;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  sku: string;
  name: string;
  price: number;
  currency: string;
  image: string;
  category: string;
  stock: number;
  quantity: number;
}

export interface ProductFilters {
  search?: string;
  categories?: string[];
  providerId?: string;
  minPrice?: number;
  maxPrice?: number;
  availability?: "available" | "restock" | "all";
  verifiedOnly?: boolean;
  sort?: "recent" | "price-asc" | "price-desc" | "popular" | "rating";
}
