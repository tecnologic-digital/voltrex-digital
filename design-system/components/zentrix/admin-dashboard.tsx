"use client";

import { useState, useEffect, useRef } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  LayoutDashboard, Package, Store, Layers, Tag, RefreshCw, MessageSquare,
  Image as ImageIcon, Settings, ShieldCheck, TrendingUp, Phone, Mail, Send,
  CheckCircle2, Save, X, Trash2, Plus, Eye, EyeOff, Search, Sparkles,
  ShieldAlert, Clock, Star, ExternalLink, Activity, Upload, Copy,
  Check, FileText, Filter, AlertTriangle, AlertCircle, HardDrive, Pencil,
} from "lucide-react";
import { useStore } from "@/store/use-store";
import { cn } from "@/lib/utils";
import type { Product, Provider, Category, Media, RestockRequest, Promotion, CustomerQuery, AuditLog } from "@/lib/types";

type AdminTab =
  | "overview"
  | "products"
  | "providers"
  | "categories"
  | "promotions"
  | "restocks"
  | "queries"
  | "media"
  | "config"
  | "audit";

export function AdminDashboard() {
  const { adminOpen, closeAdmin, contactConfig, setContactConfig } = useStore();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");

  // Data states
  const [products, setProducts] = useState<Product[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [restocks, setRestocks] = useState<RestockRequest[]>([]);
  const [queries, setQueries] = useState<CustomerQuery[]>([]);
  const [mediaList, setMediaList] = useState<Media[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  const [loading, setLoading] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  // Form states: Product Modal (Create & Edit)
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [showDeleteCatalogModal, setShowDeleteCatalogModal] = useState(false);
  const [isDeletingCatalog, setIsDeletingCatalog] = useState(false);
  const [newProdName, setNewProdName] = useState("");
  const [newProdPrice, setNewProdPrice] = useState("");
  const [newProdPromo, setNewProdPromo] = useState("");
  const [newProdStock, setNewProdStock] = useState("50");
  const [newProdCategory, setNewProdCategory] = useState("");
  const [newProdProvider, setNewProdProvider] = useState("");
  const [newProdDuration, setNewProdDuration] = useState("30 días");
  const [newProdRegion, setNewProdRegion] = useState("Global");
  const [newProdWarranty, setNewProdWarranty] = useState("Garantía de acceso completa");
  const [newProdSupport, setNewProdSupport] = useState("Soporte 24/7");
  const [newProdTags, setNewProdTags] = useState("NUEVO");
  const [newProdDesc, setNewProdDesc] = useState("");
  const [newProdGallery, setNewProdGallery] = useState<string[]>(["", "", "", ""]);
  const [uploadingGalleryIndex, setUploadingGalleryIndex] = useState<number | null>(null);

  // Form states: New Category
  const [showNewCategoryModal, setShowNewCategoryModal] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatIcon, setNewCatIcon] = useState("Package");
  const [newCatGradient, setNewCatGradient] = useState("from-blue-600 to-indigo-600");
  const [newCatDesc, setNewCatDesc] = useState("");

  // Form states: New Provider
  const [showNewProviderModal, setShowNewProviderModal] = useState(false);
  const [newProvName, setNewProvName] = useState("");
  const [newProvWa, setNewProvWa] = useState("");
  const [newProvTg, setNewProvTg] = useState("");
  const [newProvDesc, setNewProvDesc] = useState("");
  const [newProvTags, setNewProvTags] = useState("Oficial");

  // Form states: New Promotion
  const [newPromoName, setNewPromoName] = useState("");
  const [newPromoCode, setNewPromoCode] = useState("");
  const [newPromoDiscount, setNewPromoDiscount] = useState("10");

  // Form states: Contact Config
  const [supportWhatsapp, setSupportWhatsapp] = useState("");
  const [supportTelegram, setSupportTelegram] = useState("");
  const [supportEmail, setSupportEmail] = useState("");
  const [ceoWhatsapp, setCeoWhatsapp] = useState("");
  const [ceoTelegram, setCeoTelegram] = useState("");
  const [savingConfig, setSavingConfig] = useState(false);

  // Media upload state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  // Restocks filter
  const [restockFilter, setRestockFilter] = useState<string>("all");
  const [searchProdQuery, setSearchProdQuery] = useState("");

  // Load data on open or tab change
  useEffect(() => {
    if (adminOpen) {
      loadAllData();
    }
  }, [adminOpen]);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [pRes, provRes, catRes, promoRes, restockRes, qRes, mediaRes, auditRes, cfgRes] =
        await Promise.all([
          fetch("/api/products?includeHidden=true").then((r) => r.json()),
          fetch("/api/providers").then((r) => r.json()),
          fetch("/api/categories").then((r) => r.json()),
          fetch("/api/promotions").then((r) => r.json()),
          fetch("/api/restocks").then((r) => r.json()),
          fetch("/api/queries").then((r) => r.json()),
          fetch("/api/upload").then((r) => r.json()),
          fetch("/api/audit").then((r) => r.json()),
          fetch("/api/config/contact").then((r) => r.json()),
        ]);

      if (pRes.products) setProducts(pRes.products);
      if (provRes.providers) setProviders(provRes.providers);
      if (catRes.categories) setCategories(catRes.categories);
      if (promoRes.promotions) setPromotions(promoRes.promotions);
      if (restockRes.restocks) setRestocks(restockRes.restocks);
      if (qRes.queries) setQueries(qRes.queries);
      if (mediaRes.media) setMediaList(mediaRes.media);
      if (auditRes.logs) setAuditLogs(auditRes.logs);

      if (cfgRes) {
        setSupportWhatsapp(cfgRes.supportWhatsapp || "");
        setSupportTelegram(cfgRes.supportTelegram || "");
        setSupportEmail(cfgRes.supportEmail || "");
        setCeoWhatsapp(cfgRes.ceoWhatsapp || "");
        setCeoTelegram(cfgRes.ceoTelegram || "");
        setContactConfig(cfgRes);
      }
    } catch (e) {
      console.error("Error loading admin dashboard data:", e);
    } finally {
      setLoading(false);
    }
  };

  const showFeedback = (msg: string) => {
    setActionFeedback(msg);
    setTimeout(() => setActionFeedback(null), 3500);
  };

  // ===== PRODUCTS ACTIONS =====
  const handleToggleVisibility = async (id: string, currentVisible: boolean) => {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visible: !currentVisible }),
      });
      if (res.ok) {
        setProducts((prev) =>
          prev.map((p) => (p.id === id ? { ...p, visible: !currentVisible } : p))
        );
        showFeedback(!currentVisible ? "Producto visible en catálogo público" : "Producto ocultado del catálogo");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddStock = async (id: string, amount: number) => {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ addStock: amount }),
      });
      const data = await res.json();
      if (res.ok && data.product) {
        setProducts((prev) => prev.map((p) => (p.id === id ? data.product : p)));
        showFeedback(`+${amount} unidades añadidas al stock`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!confirm(`¿Eliminar definitivamente el producto "${name}" de la base de datos?`)) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
        showFeedback(`Producto "${name}" eliminado permanentemente`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteEntireCatalog = async () => {
    setIsDeletingCatalog(true);
    try {
      const res = await fetch("/api/products", { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        setProducts([]);
        setShowDeleteCatalogModal(false);
        showFeedback(`Catálogo completo eliminado (${data.deletedCount ?? 0} productos)`);
        const auditRes = await fetch("/api/audit").then((r) => r.json());
        if (auditRes.logs) setAuditLogs(auditRes.logs);
      } else {
        showFeedback(data.error || "Error al eliminar el catálogo");
      }
    } catch (e) {
      console.error(e);
      showFeedback("Error de conexión al eliminar catálogo");
    } finally {
      setIsDeletingCatalog(false);
    }
  };

  const handleUpdateGallerySlot = (index: number, url: string) => {
    setNewProdGallery((prev) => {
      const next = [...prev];
      next[index] = url;
      return next;
    });
  };

  const handleClearGallerySlot = (index: number) => {
    setNewProdGallery((prev) => {
      const next = [...prev];
      next[index] = "";
      return next;
    });
  };

  const handleUploadGallerySlot = async (index: number, file: File) => {
    try {
      setUploadingGalleryIndex(index);
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", `${newProdName || "Producto"} - Vista ${index + 1}`);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        handleUpdateGallerySlot(index, data.url);
        showFeedback(`Imagen para la Vista ${index + 1} subida con éxito`);
      } else {
        showFeedback(data.error || "Error al subir la imagen");
      }
    } catch (err) {
      console.error(err);
      showFeedback("Error de conexión al subir la imagen");
    } finally {
      setUploadingGalleryIndex(null);
    }
  };

  const handleOpenCreateProduct = () => {
    setEditingProductId(null);
    setNewProdName("");
    setNewProdPrice("");
    setNewProdPromo("");
    setNewProdStock("50");
    setNewProdCategory(categories[0]?.id || "");
    setNewProdProvider(providers[0]?.id || "");
    setNewProdDuration("30 días");
    setNewProdRegion("Global");
    setNewProdWarranty("Garantía de acceso completa");
    setNewProdSupport("Soporte 24/7");
    setNewProdTags("NUEVO");
    setNewProdDesc("");
    setNewProdGallery(["", "", "", ""]);
    setShowProductModal(true);
  };

  const handleOpenEditProduct = (prod: Product) => {
    setEditingProductId(prod.id);
    setNewProdName(prod.name);
    setNewProdPrice(String(prod.price));
    setNewProdPromo(prod.promoPrice ? String(prod.promoPrice) : "");
    setNewProdStock(String(prod.stock));
    setNewProdCategory(prod.category?.id || (prod as any).categoryId || categories[0]?.id || "");
    setNewProdProvider(prod.provider?.id || (prod as any).providerId || providers[0]?.id || "");
    setNewProdDuration(prod.duration || "30 días");
    setNewProdRegion(prod.region || "Global");
    setNewProdWarranty(prod.warranty || "Garantía de acceso completa");
    setNewProdSupport(prod.support || "Soporte 24/7");
    setNewProdTags(Array.isArray(prod.tags) ? prod.tags.join(", ") : "NUEVO");
    setNewProdDesc(prod.description || "");

    const validGallery = (prod.gallery && Array.isArray(prod.gallery))
      ? prod.gallery.filter((g) => g && typeof g === "string" && !g.startsWith("image") && g !== "default")
      : [];
    if ((prod as any).image && typeof (prod as any).image === "string" && !validGallery.includes((prod as any).image)) {
      validGallery.unshift((prod as any).image);
    }

    // Initialize with 4 slots or length of validGallery
    const slotCount = Math.max(4, validGallery.length);
    const slots: string[] = [];
    for (let i = 0; i < slotCount; i++) {
      slots.push(validGallery[i] || "");
    }
    setNewProdGallery(slots);
    setShowProductModal(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName || !newProdPrice) return;

    const cleanGallery = newProdGallery.map((s) => s.trim()).filter(Boolean);

    try {
      if (editingProductId) {
        // UPDATE existing product
        const res = await fetch(`/api/products/${editingProductId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: newProdName,
            price: parseFloat(newProdPrice),
            promoPrice: newProdPromo ? parseFloat(newProdPromo) : null,
            stock: parseInt(newProdStock) || 0,
            categoryId: newProdCategory || categories[0]?.id,
            providerId: newProdProvider || providers[0]?.id,
            duration: newProdDuration || "30 días",
            region: newProdRegion || "Global",
            warranty: newProdWarranty || "Garantía de acceso completa",
            support: newProdSupport || "Soporte 24/7",
            tags: newProdTags ? newProdTags.split(",").map((t) => t.trim().toUpperCase()).filter(Boolean) : ["NUEVO"],
            description: newProdDesc || newProdName,
            gallery: cleanGallery,
            image: cleanGallery[0] || null,
          }),
        });
        const data = await res.json();
        if (res.ok && data.product) {
          setProducts((prev) => prev.map((p) => (p.id === editingProductId ? data.product : p)));
          setShowProductModal(false);
          showFeedback(`Producto "${data.product.name}" actualizado correctamente`);
          const auditRes = await fetch("/api/audit").then((r) => r.json());
          if (auditRes.logs) setAuditLogs(auditRes.logs);
        } else {
          showFeedback(data.error || "Error al actualizar el producto");
        }
      } else {
        // CREATE new product
        const res = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: newProdName,
            price: parseFloat(newProdPrice),
            promoPrice: newProdPromo ? parseFloat(newProdPromo) : null,
            stock: parseInt(newProdStock) || 50,
            categoryId: newProdCategory || categories[0]?.id,
            providerId: newProdProvider || providers[0]?.id,
            duration: newProdDuration || "30 días",
            region: newProdRegion || "Global",
            warranty: newProdWarranty || "Garantía de acceso completa",
            support: newProdSupport || "Soporte 24/7",
            tags: newProdTags ? newProdTags.split(",").map((t) => t.trim().toUpperCase()).filter(Boolean) : ["NUEVO"],
            description: newProdDesc || newProdName,
            gallery: cleanGallery,
            image: cleanGallery[0] || null,
          }),
        });
        const data = await res.json();
        if (res.ok && data.product) {
          setProducts((prev) => [data.product, ...prev]);
          setShowProductModal(false);
          showFeedback(`Producto "${data.product.name}" creado y publicado (SKU: ${data.product.sku})`);
          const auditRes = await fetch("/api/audit").then((r) => r.json());
          if (auditRes.logs) setAuditLogs(auditRes.logs);
        } else {
          showFeedback(data.error || "Error al crear el producto");
        }
      }
    } catch (e) {
      console.error(e);
      showFeedback("Error de conexión al guardar producto");
    }
  };

  // ===== PROVIDERS ACTIONS =====
  const handleToggleProviderVerified = async (id: string, current: boolean) => {
    try {
      const res = await fetch(`/api/providers/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ verified: !current }),
      });
      const data = await res.json();
      if (res.ok && data.provider) {
        setProviders((prev) => prev.map((p) => (p.id === id ? data.provider : p)));
        showFeedback(data.provider.verified ? "Proveedor marcado como Verificado ✓" : "Insignia de verificación removida");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteProvider = async (id: string, name: string) => {
    if (!confirm(`¿Eliminar proveedor "${name}"?`)) return;
    try {
      const res = await fetch(`/api/providers/${id}`, { method: "DELETE" });
      if (res.ok) {
        setProviders((prev) => prev.filter((p) => p.id !== id));
        showFeedback(`Proveedor "${name}" eliminado`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateProvider = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProvName) return;

    try {
      const res = await fetch("/api/providers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newProvName,
          whatsapp: newProvWa || null,
          telegram: newProvTg || null,
          description: newProvDesc || null,
          nametags: newProvTags || "Oficial",
          verified: true,
        }),
      });
      const data = await res.json();
      if (res.ok && data.provider) {
        setProviders((prev) => [...prev, data.provider]);
        setShowNewProviderModal(false);
        setNewProvName("");
        setNewProvWa("");
        setNewProvTg("");
        setNewProvDesc("");
        showFeedback(`Proveedor "${data.provider.name}" registrado`);
        const auditRes = await fetch("/api/audit").then((r) => r.json());
        if (auditRes.logs) setAuditLogs(auditRes.logs);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // ===== CATEGORIES ACTIONS =====
  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName) return;

    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newCatName,
          icon: newCatIcon || "Package",
          gradient: newCatGradient || "from-blue-600 to-indigo-600",
          description: newCatDesc || null,
          order: categories.length + 1,
        }),
      });
      const data = await res.json();
      if (res.ok && data.category) {
        setCategories((prev) => [...prev, data.category]);
        setShowNewCategoryModal(false);
        setNewCatName("");
        setNewCatIcon("Package");
        setNewCatDesc("");
        showFeedback(`Categoría "${data.category.name}" registrada permanentemente`);
        const auditRes = await fetch("/api/audit").then((r) => r.json());
        if (auditRes.logs) setAuditLogs(auditRes.logs);
      } else {
        showFeedback(data.error || "Error al crear la categoría");
      }
    } catch (e) {
      console.error(e);
      showFeedback("Error de conexión al crear categoría");
    }
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    if (!confirm(`¿Eliminar definitivamente la categoría "${name}" de la base de datos?`)) return;
    try {
      const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      if (res.ok) {
        setCategories((prev) => prev.filter((c) => c.id !== id));
        showFeedback(`Categoría "${name}" eliminada permanentemente`);
        const auditRes = await fetch("/api/audit").then((r) => r.json());
        if (auditRes.logs) setAuditLogs(auditRes.logs);
      } else {
        const data = await res.json();
        showFeedback(data.error || "Error al eliminar categoría");
      }
    } catch (e) {
      console.error(e);
      showFeedback("Error de conexión al eliminar categoría");
    }
  };

  // ===== PROMOTIONS ACTIONS =====
  const handleTogglePromo = async (id: string, active: boolean) => {
    try {
      const res = await fetch(`/api/promotions/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !active }),
      });
      const data = await res.json();
      if (res.ok && data.promotion) {
        setPromotions((prev) => prev.map((p) => (p.id === id ? data.promotion : p)));
        showFeedback(`Cupón ${data.promotion.code} ${data.promotion.active ? "activado" : "desactivado"}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeletePromo = async (id: string, code: string) => {
    if (!confirm(`¿Eliminar cupón "${code}"?`)) return;
    try {
      const res = await fetch(`/api/promotions/${id}`, { method: "DELETE" });
      if (res.ok) {
        setPromotions((prev) => prev.filter((p) => p.id !== id));
        showFeedback(`Cupón "${code}" eliminado`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPromoName || !newPromoCode || !newPromoDiscount) return;

    try {
      const res = await fetch("/api/promotions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newPromoName,
          code: newPromoCode,
          discount: parseFloat(newPromoDiscount),
          active: true,
        }),
      });
      const data = await res.json();
      if (res.ok && data.promotion) {
        setPromotions((prev) => [data.promotion, ...prev]);
        setNewPromoName("");
        setNewPromoCode("");
        setNewPromoDiscount("10");
        showFeedback(`Cupón "${data.promotion.code}" creado correctamente`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // ===== RESTOCKS ACTIONS =====
  const handleUpdateRestockStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/restocks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (res.ok && data.restock) {
        setRestocks((prev) => prev.map((r) => (r.id === id ? data.restock : r)));
        showFeedback(`Solicitud de lote actualizada a "${status}"`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteRestock = async (id: string) => {
    if (!confirm("¿Eliminar esta solicitud de lote?")) return;
    try {
      const res = await fetch(`/api/restocks/${id}`, { method: "DELETE" });
      if (res.ok) {
        setRestocks((prev) => prev.filter((r) => r.id !== id));
        showFeedback("Solicitud de lote eliminada");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleInjectRestockStock = async (productName: string, batch: number) => {
    const prod = products.find(
      (p) => p.name.toLowerCase().includes(productName.toLowerCase()) || productName.toLowerCase().includes(p.name.toLowerCase())
    );
    if (prod) {
      await handleAddStock(prod.id, batch);
      showFeedback(`+${batch} unidades cargadas a "${prod.name}"`);
    } else {
      alert(`No se encontró el producto exacto "${productName}" en el catálogo para inyectar stock automático.`);
    }
  };

  // ===== QUERIES ACTIONS =====
  const handleUpdateQueryStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/queries/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (res.ok && data.query) {
        setQueries((prev) => prev.map((q) => (q.id === id ? data.query : q)));
        showFeedback(`Consulta marcada como "${status}"`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteQuery = async (id: string) => {
    if (!confirm("¿Eliminar esta consulta de cliente?")) return;
    try {
      const res = await fetch(`/api/queries/${id}`, { method: "DELETE" });
      if (res.ok) {
        setQueries((prev) => prev.filter((q) => q.id !== id));
        showFeedback("Consulta eliminada");
      }
    } catch (e) {
      console.error(e);
    }
  };

  // ===== MEDIA UPLOAD ACTIONS =====
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.media) {
        setMediaList((prev) => [data.media, ...prev]);
        showFeedback(`Archivo "${data.media.title}" subido a /public/uploads/`);
      } else {
        alert(data.error || "Error al subir archivo");
      }
    } catch (err) {
      console.error("Error uploading file:", err);
      alert("Error al subir archivo al servidor");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDeleteMedia = async (id: string, title: string) => {
    if (!confirm(`¿Eliminar físicamente el archivo "${title}" del disco y de la base de datos?`)) return;
    try {
      const res = await fetch(`/api/upload?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setMediaList((prev) => prev.filter((m) => m.id !== id));
        showFeedback(`Archivo "${title}" borrado físicamente`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCopyLink = (url: string) => {
    navigator.clipboard.writeText(window.location.origin + url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 2500);
    showFeedback("Enlace directo copiado al portapapeles");
  };

  const handleClearAuditLogs = async () => {
    if (!confirm("¿Deseas limpiar todo el registro de auditoría?")) return;
    try {
      const res = await fetch("/api/audit", { method: "DELETE" });
      if (res.ok) {
        setAuditLogs([
          {
            id: `log-${Date.now()}`,
            action: "Bitácora de auditoría reiniciada por el CEO",
            user: "CEO",
            ip: "127.0.0.1",
            level: "warning",
            createdAt: new Date().toISOString(),
          },
        ]);
        showFeedback("Bitácora de auditoría reiniciada");
      }
    } catch (e) {
      console.error(e);
    }
  };

  // ===== CONFIG ACTIONS =====
  const handleSaveContactConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    try {
      const res = await fetch("/api/config/contact", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: "ceo",
          supportWhatsapp,
          supportTelegram,
          supportEmail,
          ceoWhatsapp,
          ceoTelegram,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setContactConfig(data.config);
        showFeedback("Canales de contacto y soporte actualizados en tiempo real");
      } else {
        alert(data.error || "Error al guardar configuración");
      }
    } catch (err) {
      console.error("Error saving config:", err);
    } finally {
      setSavingConfig(false);
    }
  };

  // Filtered lists
  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchProdQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchProdQuery.toLowerCase()) ||
      p.category?.name.toLowerCase().includes(searchProdQuery.toLowerCase())
  );

  const filteredRestocks = restocks.filter((r) =>
    restockFilter === "all" ? true : r.status === restockFilter
  );

  const totalSalesEstimate = products.reduce((sum, p) => sum + p.sales, 0);
  const criticalStockCount = products.filter((p) => p.stock <= 5).length;

  return (
    <Dialog open={adminOpen} onOpenChange={(o) => !o && closeAdmin()}>
      <DialogContent className="w-[96vw] sm:max-w-[96vw] lg:max-w-[1550px] h-[92vh] max-h-[95vh] p-0 gap-0 overflow-hidden flex flex-col md:flex-row bg-[#080d1a] text-slate-100 border-slate-800/80 rounded-2xl shadow-2xl">
        <DialogHeader className="sr-only">
          <DialogTitle>Panel de Administración y Control CEO</DialogTitle>
          <DialogDescription>Centro integral de operaciones y gestión del marketplace Zentrix Digital</DialogDescription>
        </DialogHeader>

        {/* ================= LEFT SIDEBAR ================= */}
        <aside className="w-full md:w-64 lg:w-72 bg-[#0B1120] border-b md:border-b-0 md:border-r border-slate-800/80 flex flex-col shrink-0">
          {/* Logo Bar */}
          <div className="h-16 flex items-center justify-between px-5 border-b border-white/5 bg-slate-900/40">
            <div className="flex items-center gap-3">
              <div className="size-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/25 font-bold text-sm">
                ZD
              </div>
              <div>
                <span className="font-bold text-sm text-white block leading-tight">Panel CEO</span>
                <span className="text-[11px] text-blue-400 font-medium">Zentrix Digital v2.0</span>
              </div>
            </div>
            <Badge variant="outline" className="border-blue-500/40 text-blue-400 bg-blue-500/10 text-[10px] px-2 py-0.5 font-semibold">
              CEO Activo
            </Badge>
          </div>

          {/* 10 Navigation Tabs */}
          <nav className="p-3 space-y-1 overflow-y-auto flex-1 scrollbar-thin">
            {[
              { id: "overview", label: "Dashboard General", icon: LayoutDashboard, badge: null },
              { id: "products", label: "Productos", icon: Package, badge: products.length },
              { id: "providers", label: "Proveedores", icon: Store, badge: providers.length },
              { id: "categories", label: "Categorías", icon: Layers, badge: categories.length },
              { id: "promotions", label: "Promociones & Cupones", icon: Tag, badge: promotions.length },
              { id: "restocks", label: "Restocks & Lotes", icon: RefreshCw, badge: restocks.filter((r) => r.status === "pendiente").length || null, alert: true },
              { id: "queries", label: "Consultas Clientes", icon: MessageSquare, badge: queries.filter((q) => q.status === "pendiente").length || null },
              { id: "media", label: "Biblioteca Media", icon: ImageIcon, badge: mediaList.length },
              { id: "config", label: "Configuración", icon: Settings, badge: null },
              { id: "audit", label: "Auditoría", icon: ShieldCheck, badge: auditLogs.length },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as AdminTab)}
                  className={cn(
                    "w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all text-left",
                    isActive
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30 font-bold"
                      : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={cn("size-4", isActive ? "text-white" : "text-slate-400")} />
                    <span>{tab.label}</span>
                  </div>
                  {tab.badge !== null && (
                    <span
                      className={cn(
                        "text-[10px] px-2 py-0.5 rounded-full font-mono",
                        tab.alert
                          ? "bg-amber-500 text-black font-bold"
                          : isActive
                          ? "bg-blue-800 text-white"
                          : "bg-slate-800 text-slate-400"
                      )}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Database Live Status Footer */}
          <div className="p-4 border-t border-white/5 text-xs text-slate-400 bg-slate-900/40">
            <div className="flex items-center gap-2 mb-1">
              <HardDrive className="size-3.5 text-emerald-400" />
              <span className="text-white font-semibold">SQLite dev.db Conectado</span>
            </div>
            <p className="text-[11px] text-slate-500">Persistencia 100% activa en disco.</p>
          </div>
        </aside>

        {/* ================= MAIN CONTENT ================= */}
        <main className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-[#080d1a]">
          {/* Header Bar */}
          <div className="h-16 border-b border-slate-800/80 px-6 flex items-center justify-between shrink-0 bg-[#0B1120]/70 backdrop-blur-md sticky top-0 z-20">
            <div className="flex items-center gap-3">
              <div>
                <h2 className="text-base font-bold text-white tracking-tight">
                  {activeTab === "overview" && "Dashboard General & Métricas en Vivo"}
                  {activeTab === "products" && "Inventario de Productos & Catálogo"}
                  {activeTab === "providers" && "Gestión de Proveedores Autorizados"}
                  {activeTab === "categories" && "Estructura de Categorías"}
                  {activeTab === "promotions" && "Promociones & Cupones de Descuento"}
                  {activeTab === "restocks" && "Solicitudes de Lote & Restock Mayorista"}
                  {activeTab === "queries" && "Bandeja de Consultas & Soporte"}
                  {activeTab === "media" && "Biblioteca Multimedia (/public/uploads/)"}
                  {activeTab === "config" && "Canales de Contacto & Configuración"}
                  {activeTab === "audit" && "Bitácora de Auditoría del Sistema"}
                </h2>
                <p className="text-xs text-slate-400">Control administrativo del marketplace Zentrix Digital</p>
              </div>

              {actionFeedback && (
                <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs rounded-full font-medium animate-in fade-in">
                  <CheckCircle2 className="size-3.5" />
                  {actionFeedback}
                </div>
              )}
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={closeAdmin}
              className="size-8 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg shrink-0"
            >
              <X className="size-4" />
            </Button>
          </div>

          {/* Tab Content Container */}
          <div className="p-6 md:p-8 flex-1 space-y-6">
            {/* ================= TAB 1: OVERVIEW ================= */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-5 rounded-2xl bg-gradient-to-b from-slate-900/90 to-slate-900/40 border border-slate-800 shadow-lg">
                    <div className="flex items-center justify-between text-slate-400 mb-2">
                      <span className="text-xs font-semibold uppercase tracking-wider">Ventas Estimadas</span>
                      <TrendingUp className="size-4 text-emerald-400" />
                    </div>
                    <div className="text-3xl font-black text-white">{totalSalesEstimate.toLocaleString()}</div>
                    <p className="text-xs text-emerald-400 mt-2 font-semibold">↑ +19.5% este mes</p>
                  </div>

                  <div className="p-5 rounded-2xl bg-gradient-to-b from-slate-900/90 to-slate-900/40 border border-slate-800 shadow-lg">
                    <div className="flex items-center justify-between text-slate-400 mb-2">
                      <span className="text-xs font-semibold uppercase tracking-wider">Catálogo Activo</span>
                      <Package className="size-4 text-blue-400" />
                    </div>
                    <div className="text-3xl font-black text-white">{products.length}</div>
                    <p className="text-xs text-slate-400 mt-2">{categories.length} categorías operativas</p>
                  </div>

                  <div className="p-5 rounded-2xl bg-gradient-to-b from-slate-900/90 to-slate-900/40 border border-slate-800 shadow-lg">
                    <div className="flex items-center justify-between text-slate-400 mb-2">
                      <span className="text-xs font-semibold uppercase tracking-wider">Lotes Pendientes</span>
                      <RefreshCw className="size-4 text-amber-400" />
                    </div>
                    <div className="text-3xl font-black text-white">
                      {restocks.filter((r) => r.status === "pendiente").length}
                    </div>
                    <p className="text-xs text-amber-400 mt-2 font-semibold">Requieren atención</p>
                  </div>

                  <div className="p-5 rounded-2xl bg-gradient-to-b from-slate-900/90 to-slate-900/40 border border-slate-800 shadow-lg">
                    <div className="flex items-center justify-between text-slate-400 mb-2">
                      <span className="text-xs font-semibold uppercase tracking-wider">Stock Crítico</span>
                      <AlertTriangle className="size-4 text-rose-400" />
                    </div>
                    <div className="text-3xl font-black text-white">{criticalStockCount}</div>
                    <p className="text-xs text-rose-400 mt-2 font-semibold">≤ 5 unidades</p>
                  </div>
                </div>

                {/* Banner Callout */}
                <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-purple-900/20 border border-blue-500/30 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
                      <Sparkles className="size-4 text-blue-400" />
                      Control Total del Ecosistema Zentrix Digital
                    </h3>
                    <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                      Administra productos con reposición inmediata en 1 clic, sube portadas multimedia reales a disco, gestiona pedidos mayoristas y configura los canales de WhatsApp/Telegram.
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Button
                      onClick={() => setActiveTab("products")}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs h-10 px-5 gap-2 shadow-lg rounded-xl"
                    >
                      <Package className="size-4" />
                      Gestionar Productos
                    </Button>
                    <Button
                      onClick={() => setActiveTab("restocks")}
                      variant="outline"
                      className="border-slate-700 bg-slate-900/60 hover:bg-slate-800 text-slate-200 text-xs h-10 px-4 gap-2 rounded-xl"
                    >
                      <RefreshCw className="size-4 text-amber-400" />
                      Ver Lotes
                    </Button>
                  </div>
                </div>

                {/* Recent Activity Table */}
                <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <Activity className="size-4 text-emerald-400" />
                      Últimos Eventos de Auditoría
                    </h4>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setActiveTab("audit")}
                      className="text-xs text-blue-400 hover:text-blue-300 h-7"
                    >
                      Ver bitácora completa →
                    </Button>
                  </div>

                  <div className="divide-y divide-slate-800/60">
                    {auditLogs.slice(0, 5).map((log, idx) => (
                      <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-3">
                          <Badge
                            className={cn(
                              "text-[10px] font-mono uppercase",
                              log.level === "warning"
                                ? "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                                : log.level === "alert"
                                ? "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                                : "bg-blue-500/10 text-blue-400 border border-blue-500/30"
                            )}
                          >
                            {log.level}
                          </Badge>
                          <span className="font-medium text-slate-200">{log.action}</span>
                        </div>
                        <span className="text-slate-500 font-mono text-[11px]">
                          {new Date(log.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ================= TAB 2: PRODUCTS ================= */}
            {activeTab === "products" && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
                    <Input
                      value={searchProdQuery}
                      onChange={(e) => setSearchProdQuery(e.target.value)}
                      placeholder="Buscar por nombre, SKU o categoría..."
                      className="pl-9 bg-slate-900 border-slate-800 text-sm h-10 text-white rounded-xl"
                    />
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      onClick={() => setShowDeleteCatalogModal(true)}
                      disabled={products.length === 0}
                      variant="outline"
                      className="border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 font-semibold text-xs h-10 px-4 gap-2 rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                      title="Eliminar todos los productos del inventario"
                    >
                      <Trash2 className="size-4 text-rose-400" />
                      Eliminar Catálogo Completo
                    </Button>
                    <Button
                      onClick={handleOpenCreateProduct}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs h-10 px-5 gap-2 rounded-xl shadow-lg shadow-blue-600/30 shrink-0"
                    >
                      <Plus className="size-4" />
                      + Nuevo Producto
                    </Button>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden shadow-xl">
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 uppercase font-semibold">
                        <tr>
                          <th className="p-3.5">Producto & SKU</th>
                          <th className="p-3.5">Categoría</th>
                          <th className="p-3.5">Precio</th>
                          <th className="p-3.5">Stock</th>
                          <th className="p-3.5">Visibilidad</th>
                          <th className="p-3.5 text-right">Acciones</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {filteredProducts.length === 0 && (
                          <tr>
                            <td colSpan={6} className="p-10 text-center text-slate-500">
                              <Package className="size-8 mx-auto mb-2 opacity-30 text-slate-400" />
                              <p className="font-semibold text-slate-300 text-sm">No hay productos en el catálogo</p>
                              <p className="text-xs text-slate-500 mt-1">El catálogo está vacío o no coincide con los filtros de búsqueda.</p>
                            </td>
                          </tr>
                        )}
                        {filteredProducts.map((prod) => {
                          const coverImg = (prod.gallery && prod.gallery.length > 0 && prod.gallery[0] !== "image1" && prod.gallery[0] !== "default")
                            ? prod.gallery[0]
                            : ((prod as any).image || null);

                          return (
                          <tr key={prod.id} className="hover:bg-slate-800/30 transition-colors">
                            <td className="p-3.5 max-w-[280px]">
                              <div className="flex items-center gap-2.5">
                                {coverImg ? (
                                  <div className="size-10 rounded-lg overflow-hidden shrink-0 border border-slate-700 bg-slate-900">
                                    <img src={coverImg} alt={prod.name} className="w-full h-full object-cover" />
                                  </div>
                                ) : (
                                  <div className="size-10 rounded-lg bg-blue-600/10 border border-blue-500/20 flex items-center justify-center shrink-0 text-blue-400">
                                    <Package className="size-4" />
                                  </div>
                                )}
                                <div className="min-w-0 flex-1">
                                  <span className="font-bold text-white block truncate">{prod.name}</span>
                                  <div className="flex items-center gap-2 mt-0.5">
                                    <span className="font-mono text-[11px] text-blue-400">{prod.sku}</span>
                                    {prod.duration && (
                                      <span className="text-[10px] text-slate-400 bg-slate-800/80 px-1.5 py-0.5 rounded font-sans">
                                        {prod.duration}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                              {prod.description && (
                                <p className="text-[11px] text-slate-400 line-clamp-1 mt-1.5 font-sans italic pl-12" title={prod.description}>
                                  {prod.description}
                                </p>
                              )}
                            </td>
                            <td className="p-3.5">
                              <Badge variant="outline" className="text-[10px] border-slate-700 text-slate-300">
                                {prod.category?.name || "General"}
                              </Badge>
                            </td>
                            <td className="p-3.5">
                              <span className="font-bold text-emerald-400">${prod.price.toFixed(2)}</span>
                              {prod.promoPrice && (
                                <span className="text-slate-500 line-through text-[11px] ml-1.5 font-mono">
                                  ${prod.promoPrice.toFixed(2)}
                                </span>
                              )}
                            </td>
                            <td className="p-3.5">
                              <span
                                className={cn(
                                  "font-bold font-mono",
                                  prod.stock === 0
                                    ? "text-rose-400"
                                    : prod.stock <= 5
                                    ? "text-amber-400"
                                    : "text-slate-200"
                                )}
                              >
                                {prod.stock} un.
                              </span>
                            </td>
                            <td className="p-3.5">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleToggleVisibility(prod.id, prod.visible ?? true)}
                                className={cn(
                                  "h-7 px-2 text-[11px] gap-1.5 font-medium rounded-lg",
                                  prod.visible ?? true
                                    ? "text-emerald-400 hover:bg-emerald-500/10"
                                    : "text-slate-500 hover:bg-slate-800"
                                )}
                              >
                                {prod.visible ?? true ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
                                {prod.visible ?? true ? "Visible" : "Oculto"}
                              </Button>
                            </td>
                            <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                              <Button
                                size="sm"
                                onClick={() => handleOpenEditProduct(prod)}
                                className="h-7 px-2.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 hover:text-amber-300 border border-amber-500/30 text-[11px] font-semibold rounded-lg gap-1"
                                title="Editar detalles y descripción del producto"
                              >
                                <Pencil className="size-3" />
                                Editar
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => handleAddStock(prod.id, 50)}
                                className="h-7 px-2.5 bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white text-[11px] font-semibold rounded-lg"
                              >
                                +50 Stock
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDeleteProduct(prod.id, prod.name)}
                                className="h-7 w-7 p-0 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg"
                              >
                                <Trash2 className="size-3.5" />
                              </Button>
                            </td>
                          </tr>
                        );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ================= TAB 3: PROVIDERS ================= */}
            {activeTab === "providers" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-400">
                    Proveedores oficiales validados para ofrecer productos dentro del marketplace.
                  </p>
                  <Button
                    onClick={() => setShowNewProviderModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs h-9 px-4 gap-2 rounded-xl"
                  >
                    <Plus className="size-3.5" />
                    + Registrar Proveedor
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {providers.map((prov) => (
                    <div
                      key={prov.id}
                      className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between space-y-4 shadow-lg"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2.5">
                            <div className="size-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                              {prov.logo || prov.name.slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <span className="font-bold text-sm text-white block">{prov.name}</span>
                              <span className="text-[10px] text-slate-500">{prov.nametags || "Oficial"}</span>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleToggleProviderVerified(prov.id, prov.verified)}
                            className={cn(
                              "h-7 px-2 text-[10px] font-semibold rounded-lg",
                              prov.verified
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                                : "bg-slate-800 text-slate-400"
                            )}
                          >
                            <ShieldCheck className="size-3.5 mr-1" />
                            {prov.verified ? "Verificado ✓" : "Sin verificar"}
                          </Button>
                        </div>
                        <p className="text-xs text-slate-300 line-clamp-2 mt-2">{prov.description || "Sin descripción"}</p>
                      </div>

                      <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                        <span className="font-mono">{prov.salesCount} ventas</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteProvider(prov.id, prov.name)}
                          className="h-7 w-7 p-0 text-slate-500 hover:text-rose-400 rounded-lg"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ================= TAB 4: CATEGORIES ================= */}
            {activeTab === "categories" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-400">Estructura de navegación e indexación del marketplace.</p>
                  <Button
                    onClick={() => setShowNewCategoryModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs h-9 px-4 gap-2 rounded-xl"
                  >
                    <Plus className="size-3.5" />
                    + Nueva Categoría
                  </Button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {categories.map((cat) => (
                    <div key={cat.id} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={cn("size-9 rounded-xl bg-gradient-to-r flex items-center justify-center text-white font-bold text-xs", cat.gradient || "from-blue-600 to-indigo-600")}>
                          {cat.name.slice(0, 1)}
                        </div>
                        <div>
                          <span className="font-bold text-sm text-white block">{cat.name}</span>
                          <span className="font-mono text-[11px] text-slate-500">slug: {cat.slug}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-[10px] border-slate-700 text-slate-400">
                          #{cat.order}
                        </Badge>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteCategory(cat.id, cat.name)}
                          className="h-7 w-7 p-0 text-slate-500 hover:text-rose-400 rounded-lg"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ================= TAB 5: PROMOTIONS ================= */}
            {activeTab === "promotions" && (
              <div className="space-y-6">
                <form onSubmit={handleCreatePromo} className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4 shadow-xl">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Tag className="size-4 text-blue-400" />
                    Crear Nuevo Código de Descuento
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <Label className="text-xs text-slate-300 mb-1 block">Nombre de la Campaña</Label>
                      <Input
                        value={newPromoName}
                        onChange={(e) => setNewPromoName(e.target.value)}
                        placeholder="Ej. Promo Lanzamiento"
                        className="h-10 bg-slate-950 border-slate-800 text-xs text-white"
                        required
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-slate-300 mb-1 block">Código (Ej. ZENTRIX10)</Label>
                      <Input
                        value={newPromoCode}
                        onChange={(e) => setNewPromoCode(e.target.value.toUpperCase())}
                        placeholder="ZENTRIX10"
                        className="h-10 bg-slate-950 border-slate-800 text-xs font-mono font-bold text-white"
                        required
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-slate-300 mb-1 block">% de Descuento</Label>
                      <Input
                        type="number"
                        min="1"
                        max="99"
                        value={newPromoDiscount}
                        onChange={(e) => setNewPromoDiscount(e.target.value)}
                        placeholder="10"
                        className="h-10 bg-slate-950 border-slate-800 text-xs font-bold text-white"
                        required
                      />
                    </div>
                  </div>
                  <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs h-9 px-5 gap-2 rounded-xl">
                    <Plus className="size-3.5" />
                    Crear Cupón
                  </Button>
                </form>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {promotions.map((promo) => (
                    <div key={promo.id} className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between space-y-4 shadow-lg">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-mono font-black text-base text-blue-400">{promo.code}</span>
                          <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-bold">
                            {promo.discount}% OFF
                          </Badge>
                        </div>
                        <p className="text-xs font-medium text-slate-200">{promo.name}</p>
                        <p className="text-[11px] text-slate-500 mt-1">Usado {promo.usageCount} veces</p>
                      </div>

                      <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleTogglePromo(promo.id, promo.active)}
                          className={cn(
                            "h-7 px-2.5 text-[11px] font-semibold rounded-lg",
                            promo.active ? "bg-emerald-500/10 text-emerald-400" : "bg-slate-800 text-slate-500"
                          )}
                        >
                          {promo.active ? "Activo ●" : "Inactivo ○"}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeletePromo(promo.id, promo.code)}
                          className="h-7 w-7 p-0 text-slate-500 hover:text-rose-400"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ================= TAB 6: RESTOCKS & LOTES ================= */}
            {activeTab === "restocks" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Filter className="size-4 text-slate-500" />
                    <span className="text-xs text-slate-400">Filtrar:</span>
                    {["all", "pendiente", "en_tramite", "completado"].map((st) => (
                      <Button
                        key={st}
                        size="sm"
                        variant="ghost"
                        onClick={() => setRestockFilter(st)}
                        className={cn(
                          "h-7 px-2.5 text-xs font-medium rounded-lg capitalize",
                          restockFilter === st
                            ? "bg-blue-600 text-white font-bold"
                            : "bg-slate-900 text-slate-400 hover:text-white"
                        )}
                      >
                        {st === "all" ? "Todos" : st === "en_tramite" ? "En trámite" : st}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  {filteredRestocks.map((req) => (
                    <div
                      key={req.id}
                      className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2.5">
                          <span className="font-bold text-sm text-white">{req.productName}</span>
                          <Badge
                            className={cn(
                              "text-[10px] capitalize font-semibold",
                              req.status === "pendiente"
                                ? "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                                : req.status === "en_tramite"
                                ? "bg-blue-500/10 text-blue-400 border border-blue-500/30"
                                : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                            )}
                          >
                            {req.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-300">
                          Cliente: <span className="font-semibold text-white">{req.clientName}</span> · Lote:{" "}
                          <span className="font-bold text-blue-400">{req.requestedBatch} unidades</span>
                        </p>
                        {req.notes && <p className="text-[11px] text-slate-400 italic">"{req.notes}"</p>}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {/* WhatsApp 1-Click Contact */}
                        {req.contactChannel === "whatsapp" && (
                          <Button
                            size="sm"
                            onClick={() =>
                              window.open(
                                `https://wa.me/${req.contactValue.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                                  `Hola ${req.clientName}, te escribimos de Zentrix Digital respecto a tu solicitud de ${req.requestedBatch}x ${req.productName}.`
                                )}`,
                                "_blank"
                              )
                            }
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs h-8 px-3 gap-1.5 rounded-lg"
                          >
                            <Phone className="size-3.5" />
                            Abrir WhatsApp
                          </Button>
                        )}

                        {/* Telegram 1-Click Contact */}
                        {req.contactChannel === "telegram" && (
                          <Button
                            size="sm"
                            onClick={() =>
                              window.open(`https://t.me/${req.contactValue.replace("@", "")}`, "_blank")
                            }
                            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs h-8 px-3 gap-1.5 rounded-lg"
                          >
                            <Send className="size-3.5" />
                            Abrir Telegram
                          </Button>
                        )}

                        {/* Load Stock Action */}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleInjectRestockStock(req.productName, req.requestedBatch)}
                          className="border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs h-8 px-3 gap-1.5 rounded-lg"
                        >
                          <Plus className="size-3.5 text-blue-400" />
                          Cargar Stock
                        </Button>

                        {/* Status dropdown */}
                        <Select
                          value={req.status}
                          onValueChange={(val) => handleUpdateRestockStatus(req.id, val)}
                        >
                          <SelectTrigger className="h-8 text-xs bg-slate-950 border-slate-800 w-32 rounded-lg text-white">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-slate-900 border-slate-800 text-white">
                            <SelectItem value="pendiente">Pendiente</SelectItem>
                            <SelectItem value="en_tramite">En trámite</SelectItem>
                            <SelectItem value="completado">Completado</SelectItem>
                          </SelectContent>
                        </Select>

                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteRestock(req.id)}
                          className="h-8 w-8 p-0 text-slate-500 hover:text-rose-400"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ================= TAB 7: QUERIES ================= */}
            {activeTab === "queries" && (
              <div className="space-y-3">
                {queries.map((q) => (
                  <div key={q.id} className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 shadow-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className="font-bold text-sm text-white">{q.subject}</span>
                        <Badge
                          className={cn(
                            "text-[10px] capitalize font-semibold",
                            q.status === "pendiente"
                              ? "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                              : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                          )}
                        >
                          {q.status}
                        </Badge>
                      </div>
                      <span className="text-[11px] text-slate-500 font-mono">
                        {new Date(q.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-slate-800/60">
                      "{q.message}"
                    </p>
                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-slate-400">Cliente: <strong className="text-white">{q.client}</strong> ({q.channel})</span>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleUpdateQueryStatus(q.id, q.status === "pendiente" ? "respondida" : "pendiente")}
                          className="h-7 px-3 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg"
                        >
                          {q.status === "pendiente" ? "Marcar Respondida" : "Marcar Pendiente"}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteQuery(q.id)}
                          className="h-7 w-7 p-0 text-slate-500 hover:text-rose-400"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ================= TAB 8: MEDIA LIBRARY ================= */}
            {activeTab === "media" && (
              <div className="space-y-6">
                <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
                  <div>
                    <h3 className="text-sm font-bold text-white mb-1 flex items-center gap-2">
                      <Upload className="size-4 text-blue-400" />
                      Subida de Archivos Multimedia al Disco
                    </h3>
                    <p className="text-xs text-slate-400">
                      Los archivos se guardan físicamente en <code className="text-blue-400 font-mono">public/uploads/</code> y se registran en la base de datos.
                    </p>
                  </div>
                  <div>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      accept="image/*,.webp,.svg,.png,.jpg,.jpeg"
                      className="hidden"
                    />
                    <Button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs h-10 px-5 gap-2 rounded-xl shadow-lg shadow-blue-600/30"
                    >
                      {uploading ? (
                        <>
                          <div className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Subiendo...
                        </>
                      ) : (
                        <>
                          <Upload className="size-4" />
                          Subir Archivo desde PC
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {mediaList.map((media) => (
                    <div
                      key={media.id}
                      className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 shadow-lg flex flex-col justify-between"
                    >
                      <div className="aspect-video bg-slate-950 rounded-xl overflow-hidden flex items-center justify-center border border-slate-800/80 relative">
                        {media.url ? (
                          <img src={media.url} alt={media.title} className="w-full h-full object-cover" />
                        ) : (
                          <ImageIcon className="size-8 text-slate-600" />
                        )}
                        <span className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-black/70 text-white font-mono text-[9px] rounded">
                          {media.format}
                        </span>
                      </div>

                      <div>
                        <span className="font-bold text-xs text-white block truncate">{media.title}</span>
                        <span className="text-[10px] text-slate-500 font-mono">{media.size}</span>
                      </div>

                      <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-1.5">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleCopyLink(media.url)}
                          className="h-7 px-2 text-[10px] gap-1 text-slate-300 hover:text-white bg-slate-800/60 rounded-lg flex-1"
                        >
                          {copiedUrl === media.url ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
                          Copiar URL
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteMedia(media.id, media.title)}
                          className="h-7 w-7 p-0 text-slate-500 hover:text-rose-400"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ================= TAB 9: CONFIGURATION ================= */}
            {activeTab === "config" && (
              <form onSubmit={handleSaveContactConfig} className="max-w-4xl space-y-6">
                <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4 shadow-xl">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                    <Phone className="size-4 text-emerald-400" />
                    Canales de Soporte y Atención al Cliente
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs text-slate-300 mb-1.5 block">WhatsApp Oficial de Soporte</Label>
                      <Input
                        value={supportWhatsapp}
                        onChange={(e) => setSupportWhatsapp(e.target.value)}
                        placeholder="+51935245236"
                        className="bg-slate-950 border-slate-800 text-sm h-11 text-white rounded-xl"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-slate-300 mb-1.5 block">Telegram Oficial de Soporte</Label>
                      <Input
                        value={supportTelegram}
                        onChange={(e) => setSupportTelegram(e.target.value)}
                        placeholder="@zentrix_soporte"
                        className="bg-slate-950 border-slate-800 text-sm h-11 text-white rounded-xl"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Label className="text-xs text-slate-300 mb-1.5 block">Correo Electrónico de Contacto</Label>
                      <Input
                        value={supportEmail}
                        onChange={(e) => setSupportEmail(e.target.value)}
                        placeholder="soporte@zentrix.digital"
                        className="bg-slate-950 border-slate-800 text-sm h-11 text-white rounded-xl"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4 shadow-xl">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                    <ShieldAlert className="size-4 text-blue-400" />
                    Canales Directos del CEO / Gerencia
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs text-slate-300 mb-1.5 block">WhatsApp Privado CEO</Label>
                      <Input
                        value={ceoWhatsapp}
                        onChange={(e) => setCeoWhatsapp(e.target.value)}
                        placeholder="+51999999999"
                        className="bg-slate-950 border-slate-800 text-sm h-11 text-white rounded-xl"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-slate-300 mb-1.5 block">Telegram Privado CEO</Label>
                      <Input
                        value={ceoTelegram}
                        onChange={(e) => setCeoTelegram(e.target.value)}
                        placeholder="@zentrix_ceo"
                        className="bg-slate-950 border-slate-800 text-sm h-11 text-white rounded-xl"
                      />
                    </div>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={savingConfig}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 px-8 gap-2.5 shadow-xl shadow-blue-600/30 rounded-xl"
                >
                  {savingConfig ? "Guardando..." : "Guardar Configuración"}
                </Button>
              </form>
            )}

            {/* ================= TAB 10: AUDIT LOG ================= */}
            {activeTab === "audit" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-400">
                    Registro cronológico inmutable de todas las acciones administrativas y de clientes.
                  </p>
                  <Button
                    onClick={handleClearAuditLogs}
                    variant="outline"
                    className="border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs h-8 px-3 gap-1.5 rounded-xl"
                  >
                    <Trash2 className="size-3.5" />
                    Limpiar Historial
                  </Button>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden shadow-xl">
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                    <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 uppercase font-semibold">
                      <tr>
                        <th className="p-3.5">Fecha & Hora</th>
                        <th className="p-3.5">Usuario</th>
                        <th className="p-3.5">Acción Realizada</th>
                        <th className="p-3.5">Nivel</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-mono">
                      {auditLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-slate-800/30">
                          <td className="p-3.5 text-slate-400">
                            {new Date(log.createdAt).toLocaleString()}
                          </td>
                          <td className="p-3.5 font-bold text-white">{log.user}</td>
                          <td className="p-3.5 text-slate-200 font-sans">{log.action}</td>
                          <td className="p-3.5">
                            <Badge
                              className={cn(
                                "text-[10px] uppercase font-bold",
                                log.level === "warning"
                                  ? "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                                  : log.level === "alert"
                                  ? "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                                  : "bg-blue-500/10 text-blue-400 border border-blue-500/30"
                              )}
                            >
                              {log.level}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            )}
          </div>
        </main>
      </DialogContent>

      {/* ================= MODAL: NUEVO / EDITAR PRODUCTO (WIDE GREEN BOX LAYOUT) ================= */}
      <Dialog open={showProductModal} onOpenChange={setShowProductModal}>
        <DialogContent className="w-[95vw] sm:max-w-4xl lg:max-w-5xl max-h-[92vh] overflow-y-auto bg-slate-950 border-slate-800 text-white rounded-2xl p-6 sm:p-8 shadow-2xl">
          <DialogHeader className="border-b border-slate-800/80 pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-xl bg-blue-600/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
                  <Package className="size-5" />
                </div>
                <div>
                  <DialogTitle className="text-lg font-bold text-white">
                    {editingProductId ? "Editar Detalles del Producto / Curso" : "Crear Nuevo Producto o Curso en Catálogo"}
                  </DialogTitle>
                  <DialogDescription className="text-xs text-slate-400 mt-0.5">
                    {editingProductId
                      ? "Modifica la descripción, precios, stock y configuración del producto en tiempo real."
                      : "Ingresa los datos para registrar y publicar un nuevo producto o curso en SQLite."}
                  </DialogDescription>
                </div>
              </div>
              {editingProductId && (
                <Badge className="bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-mono">
                  Modo Edición
                </Badge>
              )}
            </div>
          </DialogHeader>

          <form onSubmit={handleSaveProduct} className="space-y-6 mt-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Essential Info & Full Description */}
              <div className="lg:col-span-7 space-y-4">
                <div>
                  <Label className="text-xs font-semibold text-slate-300 mb-1.5 block">
                    Nombre del Producto / Curso <span className="text-rose-400">*</span>
                  </Label>
                  <Input
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    placeholder="Ej. Curso Completo de Desarrollo Web Full Stack 2026"
                    className="bg-slate-900 border-slate-800 text-sm h-11 text-white rounded-xl focus:border-blue-500"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <Label className="text-xs font-semibold text-slate-300 mb-1.5 block">Categoría</Label>
                    <Select value={newProdCategory} onValueChange={setNewProdCategory}>
                      <SelectTrigger className="bg-slate-900 border-slate-800 text-sm h-11 text-white rounded-xl">
                        <SelectValue placeholder="Seleccionar..." />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-900 border-slate-800 text-white">
                        {categories.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-slate-300 mb-1.5 block">Proveedor / Distribuidor</Label>
                    <Select value={newProdProvider} onValueChange={setNewProdProvider}>
                      <SelectTrigger className="bg-slate-900 border-slate-800 text-sm h-11 text-white rounded-xl">
                        <SelectValue placeholder="Seleccionar..." />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-900 border-slate-800 text-white">
                        {providers.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <Label className="text-xs font-semibold text-slate-300">
                      Descripción Detallada del Producto <span className="text-rose-400">*</span>
                    </Label>
                    <span className="text-[10px] text-slate-500">Visible para el cliente en el catálogo</span>
                  </div>
                  <Textarea
                    rows={6}
                    value={newProdDesc}
                    onChange={(e) => setNewProdDesc(e.target.value)}
                    placeholder="Describe los beneficios, contenido del curso, módulos, credenciales, requisitos de activación y soporte..."
                    className="bg-slate-900 border-slate-800 text-xs text-white rounded-xl resize-none leading-relaxed p-3 focus:border-blue-500"
                    required
                  />
                </div>

                <div>
                  <Label className="text-xs font-semibold text-slate-300 mb-1.5 block">
                    Etiquetas / Tipo (Separadas por coma)
                  </Label>
                  <Input
                    value={newProdTags}
                    onChange={(e) => setNewProdTags(e.target.value)}
                    placeholder="CURSO, OFERTA, MAYORISTA, INSTANT, CERTIFICADO"
                    className="bg-slate-900 border-slate-800 text-xs h-10 text-white uppercase font-mono rounded-xl"
                  />
                </div>

                {/* ================= MULTI-IMAGE GALLERY (3 a 4 Vistas del Producto) ================= */}
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4 shadow-inner">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                    <div>
                      <Label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                        <ImageIcon className="size-4 text-blue-400" />
                        Galería de Imágenes (3 a 4 Vistas para el Usuario)
                      </Label>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Configura la portada principal y fotos de detalle para que el cliente explore el producto en el catálogo.
                      </p>
                    </div>
                    <span className="self-start sm:self-auto text-[11px] font-mono text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-lg border border-blue-500/20 font-bold">
                      {newProdGallery.filter(Boolean).length} / {newProdGallery.length} listas
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {newProdGallery.map((imgUrl, idx) => {
                      const slotLabels = [
                        "1. Portada Principal",
                        "2. Detalle / Captura 1",
                        "3. Detalle / Captura 2",
                        "4. Detalle / Entrega",
                      ];
                      const slotTitle = slotLabels[idx] || `Vista ${idx + 1}`;
                      const isUploading = uploadingGalleryIndex === idx;

                      return (
                        <div
                          key={idx}
                          className={cn(
                            "p-3 rounded-xl border transition-all space-y-2.5",
                            imgUrl
                              ? "bg-slate-950/80 border-blue-500/30 shadow-sm"
                              : "bg-slate-950/40 border-slate-800/80 hover:border-slate-700"
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                              <span
                                className={cn(
                                  "size-2 rounded-full",
                                  imgUrl ? "bg-emerald-400 shadow-sm shadow-emerald-400/50" : "bg-slate-600"
                                )}
                              />
                              {slotTitle}
                            </span>
                            {imgUrl && (
                              <button
                                type="button"
                                onClick={() => handleClearGallerySlot(idx)}
                                className="text-[10px] text-rose-400 hover:text-rose-300 flex items-center gap-1 transition-colors font-medium"
                                title="Quitar esta imagen"
                              >
                                <Trash2 className="size-3" />
                                Quitar
                              </button>
                            )}
                          </div>

                          {/* Image Thumbnail Preview or Upload Dropzone */}
                          <div className="relative aspect-[16/9] rounded-lg overflow-hidden border border-slate-800 bg-slate-900 flex items-center justify-center group">
                            {imgUrl ? (
                              <>
                                <img
                                  src={imgUrl}
                                  alt={slotTitle}
                                  className="w-full h-full object-cover"
                                  onError={() => showFeedback(`Verifica la URL de la ${slotTitle}`)}
                                />
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2">
                                  <a
                                    href={imgUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[10px] bg-white/20 hover:bg-white/30 text-white px-2 py-1 rounded backdrop-blur flex items-center gap-1 font-semibold"
                                  >
                                    <Eye className="size-3" /> Ver
                                  </a>
                                  <button
                                    type="button"
                                    onClick={() => handleClearGallerySlot(idx)}
                                    className="text-[10px] bg-rose-600/80 hover:bg-rose-600 text-white px-2 py-1 rounded backdrop-blur flex items-center gap-1 font-semibold"
                                  >
                                    <Trash2 className="size-3" /> Borrar
                                  </button>
                                </div>
                              </>
                            ) : (
                              <label className="cursor-pointer w-full h-full flex flex-col items-center justify-center p-2 text-center hover:bg-slate-800/40 transition-colors">
                                <input
                                  type="file"
                                  className="hidden"
                                  accept="image/*"
                                  disabled={isUploading}
                                  onChange={(e) => handleUploadGallerySlot(idx, e.target.files?.[0] as File)}
                                />
                                <ImageIcon className="size-5 text-slate-600 mb-1" />
                                <span className="text-[10px] text-slate-400 font-medium">
                                  {isUploading ? "Subiendo..." : "Subir archivo o pegar URL"}
                                </span>
                              </label>
                            )}
                          </div>

                          {/* Input & Upload Button */}
                          <div className="flex items-center gap-1.5">
                            <Input
                              value={imgUrl}
                              onChange={(e) => handleUpdateGallerySlot(idx, e.target.value)}
                              placeholder="URL directa https://..."
                              className="bg-slate-900 border-slate-800 text-[11px] h-8 text-white rounded-lg flex-1 focus:border-blue-500"
                            />
                            <label className="cursor-pointer shrink-0">
                              <input
                                type="file"
                                className="hidden"
                                accept="image/*"
                                disabled={isUploading}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) handleUploadGallerySlot(idx, file);
                                  e.target.value = "";
                                }}
                              />
                              <span
                                className={cn(
                                  "inline-flex items-center justify-center gap-1 px-2.5 h-8 rounded-lg text-[11px] font-semibold border transition-colors",
                                  isUploading
                                    ? "bg-slate-800 text-slate-400 border-slate-700"
                                    : "bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border-blue-500/30"
                                )}
                              >
                                <Upload className="size-3" />
                                {isUploading ? "..." : "Subir"}
                              </span>
                            </label>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Add more slots option if desired */}
                  {newProdGallery.length < 6 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setNewProdGallery((prev) => [...prev, ""])}
                      className="w-full border-dashed border-slate-800 bg-slate-950/40 hover:bg-slate-900 text-slate-400 hover:text-slate-200 text-xs h-8 gap-1.5 rounded-xl"
                    >
                      <Plus className="size-3.5 text-blue-400" />
                      Añadir otra ventanilla de imagen
                    </Button>
                  )}
                </div>
              </div>

              {/* Right Column: Pricing, Inventory & Features */}
              <div className="lg:col-span-5 space-y-4 bg-slate-900/40 p-4 sm:p-5 rounded-2xl border border-slate-800/60 flex flex-col justify-between">
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800/80 pb-2">
                    <Tag className="size-3.5 text-blue-400" />
                    Precios & Inventario
                  </h4>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs font-semibold text-slate-300 mb-1.5 block">
                        Precio Regular (USD) <span className="text-rose-400">*</span>
                      </Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={newProdPrice}
                        onChange={(e) => setNewProdPrice(e.target.value)}
                        placeholder="49.99"
                        className="bg-slate-900 border-slate-800 text-sm h-11 text-white font-mono font-bold rounded-xl"
                        required
                      />
                    </div>
                    <div>
                      <Label className="text-xs font-semibold text-slate-300 mb-1.5 block">Precio Promo (Opcional)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={newProdPromo}
                        onChange={(e) => setNewProdPromo(e.target.value)}
                        placeholder="29.99"
                        className="bg-slate-900 border-slate-800 text-sm h-11 text-emerald-400 font-mono font-bold rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs font-semibold text-slate-300 mb-1.5 block">
                        Stock Disponible <span className="text-rose-400">*</span>
                      </Label>
                      <Input
                        type="number"
                        value={newProdStock}
                        onChange={(e) => setNewProdStock(e.target.value)}
                        placeholder="50"
                        className="bg-slate-900 border-slate-800 text-sm h-11 text-white font-mono rounded-xl"
                        required
                      />
                    </div>
                    <div>
                      <Label className="text-xs font-semibold text-slate-300 mb-1.5 block">Duración / Acceso</Label>
                      <Input
                        value={newProdDuration}
                        onChange={(e) => setNewProdDuration(e.target.value)}
                        placeholder="Ej. De por vida, 80h"
                        className="bg-slate-900 border-slate-800 text-sm h-11 text-white rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs font-semibold text-slate-300 mb-1.5 block">Región</Label>
                      <Input
                        value={newProdRegion}
                        onChange={(e) => setNewProdRegion(e.target.value)}
                        placeholder="Global / LATAM"
                        className="bg-slate-900 border-slate-800 text-xs h-10 text-white rounded-xl"
                      />
                    </div>
                    <div>
                      <Label className="text-xs font-semibold text-slate-300 mb-1.5 block">Garantía</Label>
                      <Input
                        value={newProdWarranty}
                        onChange={(e) => setNewProdWarranty(e.target.value)}
                        placeholder="Garantía de acceso"
                        className="bg-slate-900 border-slate-800 text-xs h-10 text-white rounded-xl"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800/80 flex items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowProductModal(false)}
                    className="flex-1 border-slate-800 bg-slate-900/60 hover:bg-slate-800 text-slate-300 font-semibold h-11 rounded-xl"
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 rounded-xl shadow-lg shadow-blue-600/30 gap-2"
                  >
                    <Save className="size-4" />
                    {editingProductId ? "Guardar Cambios" : "Guardar Producto"}
                  </Button>
                </div>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* ================= MODAL: NUEVA CATEGORÍA ================= */}
      <Dialog open={showNewCategoryModal} onOpenChange={setShowNewCategoryModal}>
        <DialogContent className="max-w-md bg-slate-950 border-slate-800 text-white rounded-2xl p-6 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-white flex items-center gap-2">
              <Layers className="size-4 text-blue-400" />
              Crear Nueva Categoría
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-400">
              Registra una nueva categoría de navegación para cursos, software, etc.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateCategory} className="space-y-4 mt-3">
            <div>
              <Label className="text-xs text-slate-300 mb-1 block">Nombre de Categoría</Label>
              <Input
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="Ej. Cursos y Certificaciones"
                className="bg-slate-900 border-slate-800 text-sm text-white"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs text-slate-300 mb-1 block">Icono</Label>
                <Select value={newCatIcon} onValueChange={setNewCatIcon}>
                  <SelectTrigger className="bg-slate-900 border-slate-800 text-sm text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-slate-800 text-white">
                    <SelectItem value="GraduationCap">GraduationCap (Cursos)</SelectItem>
                    <SelectItem value="Code2">Code2 (Software)</SelectItem>
                    <SelectItem value="Play">Play (Streaming)</SelectItem>
                    <SelectItem value="BrainCircuit">BrainCircuit (IA)</SelectItem>
                    <SelectItem value="Gamepad2">Gamepad2 (Gaming)</SelectItem>
                    <SelectItem value="Gift">Gift (Giftcards)</SelectItem>
                    <SelectItem value="ShieldCheck">ShieldCheck (VPN)</SelectItem>
                    <SelectItem value="Package">Package (General)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs text-slate-300 mb-1 block">Color Degradado</Label>
                <Select value={newCatGradient} onValueChange={setNewCatGradient}>
                  <SelectTrigger className="bg-slate-900 border-slate-800 text-sm text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-slate-800 text-white">
                    <SelectItem value="from-blue-600 to-indigo-600">Azul / Índigo</SelectItem>
                    <SelectItem value="from-emerald-500 to-green-400">Esmeralda / Verde</SelectItem>
                    <SelectItem value="from-purple-600 to-fuchsia-500">Púrpura / Fucsia</SelectItem>
                    <SelectItem value="from-amber-500 to-yellow-400">Ámbar / Dorado</SelectItem>
                    <SelectItem value="from-violet-600 to-indigo-500">Violeta / IA</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label className="text-xs text-slate-300 mb-1 block">Descripción (Opcional)</Label>
              <Textarea
                rows={2}
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                placeholder="Cursos y programas educativos especializados..."
                className="bg-slate-900 border-slate-800 text-xs text-white resize-none"
              />
            </div>

            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-10 rounded-xl">
              Guardar Categoría
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* ================= MODAL: NUEVO PROVEEDOR ================= */}
      <Dialog open={showNewProviderModal} onOpenChange={setShowNewProviderModal}>
        <DialogContent className="max-w-md bg-slate-950 border-slate-800 text-white rounded-2xl p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-white flex items-center gap-2">
              <Store className="size-4 text-blue-400" />
              Registrar Proveedor Autorizado
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-400">
              Registra un nuevo canal o proveedor oficial.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateProvider} className="space-y-4 mt-3">
            <div>
              <Label className="text-xs text-slate-300 mb-1 block">Nombre del Proveedor</Label>
              <Input
                value={newProvName}
                onChange={(e) => setNewProvName(e.target.value)}
                placeholder="Ej. CloudLicensing Hub"
                className="bg-slate-900 border-slate-800 text-sm text-white"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs text-slate-300 mb-1 block">WhatsApp</Label>
                <Input
                  value={newProvWa}
                  onChange={(e) => setNewProvWa(e.target.value)}
                  placeholder="+51987111222"
                  className="bg-slate-900 border-slate-800 text-sm text-white"
                />
              </div>
              <div>
                <Label className="text-xs text-slate-300 mb-1 block">Telegram</Label>
                <Input
                  value={newProvTg}
                  onChange={(e) => setNewProvTg(e.target.value)}
                  placeholder="@proveedor_hub"
                  className="bg-slate-900 border-slate-800 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs text-slate-300 mb-1 block">Etiqueta / Nametag</Label>
              <Input
                value={newProvTags}
                onChange={(e) => setNewProvTags(e.target.value)}
                placeholder="Oficial, Verificado"
                className="bg-slate-900 border-slate-800 text-sm text-white"
              />
            </div>

            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-10 rounded-xl">
              Registrar Proveedor
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* ================= MODAL: ELIMINAR CATÁLOGO COMPLETO ================= */}
      <Dialog open={showDeleteCatalogModal} onOpenChange={setShowDeleteCatalogModal}>
        <DialogContent className="max-w-md bg-slate-950 border-rose-500/30 text-white rounded-2xl p-6 shadow-2xl">
          <DialogHeader>
            <div className="size-12 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-3 mx-auto">
              <AlertTriangle className="size-6 text-rose-400" />
            </div>
            <DialogTitle className="text-base font-bold text-center text-white">
              ¿Eliminar Todo el Catálogo de Productos?
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-400 text-center leading-relaxed mt-1">
              Esta acción eliminará de forma <strong className="text-rose-400 font-semibold">irreversible y permanente</strong> todos los <strong className="text-white font-semibold">{products.length} productos</strong> registrados en la base de datos junto con sus reseñas asociadas.
            </DialogDescription>
          </DialogHeader>

          <div className="p-3.5 bg-rose-950/20 border border-rose-500/20 rounded-xl text-xs text-rose-300/90 flex items-start gap-2.5 my-2">
            <AlertCircle className="size-4 text-rose-400 shrink-0 mt-0.5" />
            <span>
              Esta operación registrará una entrada de auditoría crítica a nombre del <strong>CEO</strong>.
            </span>
          </div>

          <div className="flex items-center gap-3 mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowDeleteCatalogModal(false)}
              className="flex-1 border-slate-800 bg-slate-900/60 hover:bg-slate-800 text-slate-300 font-semibold h-10 rounded-xl"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={handleDeleteEntireCatalog}
              disabled={isDeletingCatalog}
              className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold h-10 rounded-xl gap-2 shadow-lg shadow-rose-600/30"
            >
              {isDeletingCatalog ? (
                <>
                  <RefreshCw className="size-4 animate-spin" />
                  Eliminando...
                </>
              ) : (
                <>
                  <Trash2 className="size-4" />
                  Sí, Eliminar Todo
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}
