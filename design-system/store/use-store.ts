// Cart & app store with Zustand + localStorage persistence v2.0
"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem, Product } from "@/lib/types";

interface RequestPreviewData {
  products: { name: string; sku: string; quantity: number; price: number; currency: string }[];
  source: "product" | "cart";
}

type UserRole = "guest" | "ceo" | "provider";

interface ContactConfig {
  supportWhatsapp: string;
  supportTelegram: string;
  supportEmail: string;
  ceoWhatsapp: string;
  ceoTelegram: string;
}

export interface AppliedCoupon {
  code: string;
  discount: number;
  name: string;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  detailProductId: string | null;
  selectedCategories: string[];
  selectedProvider: string | null;
  searchQuery: string;
  minPrice: number | null;
  maxPrice: number | null;
  availability: "all" | "available" | "restock";
  verifiedOnly: boolean;
  sortBy: "recent" | "price-asc" | "price-desc" | "popular" | "rating";

  // Coupon state
  appliedCoupon: AppliedCoupon | null;

  // Views / Overlays
  requestPreview: RequestPreviewData | null;
  helpCenterOpen: boolean;
  adminOpen: boolean;
  providerOpen: boolean;
  loginOpen: boolean;
  loginTarget: "ceo" | "provider" | null;
  restockModalOpen: boolean;
  restockProductName: string;

  // Auth
  userRole: UserRole;

  // Contact config
  contactConfig: ContactConfig | null;

  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;

  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;

  openDetail: (productId: string) => void;
  closeDetail: () => void;

  // Restock modal
  openRestockModal: (productName?: string) => void;
  closeRestockModal: () => void;

  // Coupon
  applyCoupon: (coupon: AppliedCoupon | null) => void;

  // Request preview
  openRequestPreview: (data: RequestPreviewData) => void;
  closeRequestPreview: () => void;

  // Help center
  openHelpCenter: () => void;
  closeHelpCenter: () => void;

  // Admin dashboard (CEO only)
  openAdmin: () => void;
  closeAdmin: () => void;

  // Provider panel
  openProvider: () => void;
  closeProvider: () => void;

  // Login
  openLogin: (target: "ceo" | "provider") => void;
  closeLogin: () => void;
  login: (role: UserRole) => void;
  logout: () => void;

  // Contact config
  setContactConfig: (config: ContactConfig) => void;
  loadContactConfig: () => Promise<void>;

  setSearch: (q: string) => void;
  toggleCategory: (slug: string) => void;
  clearCategories: () => void;
  setProvider: (id: string | null) => void;
  setPriceRange: (min: number | null, max: number | null) => void;
  setAvailability: (a: "all" | "available" | "restock") => void;
  toggleVerified: () => void;
  setSortBy: (s: "recent" | "price-asc" | "price-desc" | "popular" | "rating") => void;
  clearFilters: () => void;
}

export const useStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      detailProductId: null,
      selectedCategories: [],
      selectedProvider: null,
      searchQuery: "",
      minPrice: null,
      maxPrice: null,
      availability: "all",
      verifiedOnly: false,
      sortBy: "recent",

      appliedCoupon: null,
      requestPreview: null,
      helpCenterOpen: false,
      adminOpen: false,
      providerOpen: false,
      loginOpen: false,
      loginTarget: null,
      restockModalOpen: false,
      restockProductName: "",
      userRole: "guest",
      contactConfig: null,

      addItem: (product, quantity = 1) => {
        const items = get().items;
        const existing = items.find((i) => i.productId === product.id);
        if (existing) {
          set({
            items: items.map((i) =>
              i.productId === product.id
                ? { ...i, quantity: Math.min(i.quantity + quantity, i.stock || 99) }
                : i
            ),
          });
        } else {
          const newItem: CartItem = {
            productId: product.id,
            sku: product.sku,
            name: product.name,
            price: product.promoPrice || product.price,
            currency: product.currency,
            image: product.gallery?.[0] || product.category?.slug || "product",
            category: product.category?.name || "Producto",
            stock: product.stock,
            quantity,
          };
          set({ items: [...items, newItem] });
        }
      },

      removeItem: (productId) =>
        set({ items: get().items.filter((i) => i.productId !== productId) }),

      updateQuantity: (productId, quantity) => {
        if (quantity < 1) return;
        set({
          items: get().items.map((i) =>
            i.productId === productId
              ? { ...i, quantity: Math.min(quantity, i.stock || 99) }
              : i
          ),
        });
      },

      clearCart: () => set({ items: [], appliedCoupon: null }),

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((s) => ({ isOpen: !s.isOpen })),

      openDetail: (productId) => set({ detailProductId: productId }),
      closeDetail: () => set({ detailProductId: null }),

      openRestockModal: (productName = "") => set({ restockModalOpen: true, restockProductName: productName }),
      closeRestockModal: () => set({ restockModalOpen: false, restockProductName: "" }),

      applyCoupon: (coupon) => set({ appliedCoupon: coupon }),

      openRequestPreview: (data) => set({ requestPreview: data, isOpen: false }),
      closeRequestPreview: () => set({ requestPreview: null }),

      openHelpCenter: () => set({ helpCenterOpen: true }),
      closeHelpCenter: () => set({ helpCenterOpen: false }),

      openAdmin: () => {
        if (get().userRole === "ceo") {
          set({ adminOpen: true });
        } else {
          set({ loginOpen: true, loginTarget: "ceo" });
        }
      },
      closeAdmin: () => set({ adminOpen: false }),

      openProvider: () => {
        if (get().userRole === "provider") {
          set({ providerOpen: true });
        } else {
          set({ loginOpen: true, loginTarget: "provider" });
        }
      },
      closeProvider: () => set({ providerOpen: false }),

      openLogin: (target) => set({ loginOpen: true, loginTarget: target, adminOpen: false, providerOpen: false }),
      closeLogin: () => set({ loginOpen: false, loginTarget: null }),
      login: (role) => {
        set({ userRole: role, loginOpen: false, loginTarget: null });
        if (role === "ceo") set({ adminOpen: true });
        if (role === "provider") set({ providerOpen: true });
      },
      logout: () => set({ userRole: "guest", adminOpen: false, providerOpen: false }),

      setContactConfig: (config) => set({ contactConfig: config }),
      loadContactConfig: async () => {
        try {
          const res = await fetch("/api/config/contact");
          const data = await res.json();
          set({ contactConfig: data });
        } catch (e) {
          console.error("Error loading contact config:", e);
        }
      },

      setSearch: (q) => set({ searchQuery: q }),
      toggleCategory: (slug) =>
        set((s) => ({
          selectedCategories: s.selectedCategories.includes(slug)
            ? s.selectedCategories.filter((c) => c !== slug)
            : [...s.selectedCategories, slug],
        })),
      clearCategories: () => set({ selectedCategories: [] }),
      setProvider: (id) => set({ selectedProvider: id }),
      setPriceRange: (min, max) => set({ minPrice: min, maxPrice: max }),
      setAvailability: (a) => set({ availability: a }),
      toggleVerified: () => set((s) => ({ verifiedOnly: !s.verifiedOnly })),
      setSortBy: (s) => set({ sortBy: s }),

      clearFilters: () =>
        set({
          selectedCategories: [],
          selectedProvider: null,
          searchQuery: "",
          minPrice: null,
          maxPrice: null,
          availability: "all",
          verifiedOnly: false,
          sortBy: "recent",
        }),
    }),
    {
      name: "zentrix-store",
      partialize: (state) => ({
        items: state.items,
        selectedCategories: state.selectedCategories,
        selectedProvider: state.selectedProvider,
        searchQuery: state.searchQuery,
        minPrice: state.minPrice,
        maxPrice: state.maxPrice,
        availability: state.availability,
        verifiedOnly: state.verifiedOnly,
        sortBy: state.sortBy,
        userRole: state.userRole,
      }),
    }
  )
);
