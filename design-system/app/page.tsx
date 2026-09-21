import { db } from "@/lib/db";
import { Header } from "@/components/zentrix/header";
import { Hero } from "@/components/zentrix/hero";
import { TrustBadges, FeaturedSlider } from "@/components/zentrix/trust-badges";
import { Marketplace } from "@/components/zentrix/marketplace";
import { CartDrawer } from "@/components/zentrix/cart-drawer";
import { FloatingButtons } from "@/components/zentrix/floating-buttons";
import { Footer } from "@/components/zentrix/footer";
import { RequestPreviewDialog } from "@/components/zentrix/request-preview-dialog";
import { HelpCenterDialog } from "@/components/zentrix/help-center-dialog";
import { AdminDashboard } from "@/components/zentrix/admin-dashboard";
import { ProviderPanel } from "@/components/zentrix/provider-panel";
import { LoginDialog } from "@/components/zentrix/login-dialog";
import { RestockRequestModal } from "@/components/zentrix/restock-request-modal";
import type { Product, Category, Provider } from "@/lib/types";

function parseArray(val: string | null): string[] {
  if (!val) return [];
  try { return JSON.parse(val); } catch { return []; }
}
function parseBulkDiscounts(val: string | null): { min: number; discount: number }[] {
  if (!val) return [];
  try { return JSON.parse(val); } catch { return []; }
}
function mapProduct(p: any): Product {
  return {
    ...p,
    tags: parseArray(p.tags),
    includes: parseArray(p.includes),
    howToUse: parseArray(p.howToUse),
    compatibility: parseArray(p.compatibility),
    gallery: parseArray(p.gallery),
    bulkDiscounts: parseBulkDiscounts(p.bulkDiscounts),
    promoPrice: p.promoPrice ?? null,
    visible: p.visible ?? true,
    publishedAt: p.publishedAt ? new Date(p.publishedAt).toISOString() : new Date().toISOString(),
    updatedAt: p.updatedAt ? new Date(p.updatedAt).toISOString() : new Date().toISOString(),
    createdAt: p.createdAt ? new Date(p.createdAt).toISOString() : new Date().toISOString(),
    category: p.category ? {
      id: p.category.id, name: p.category.name, slug: p.category.slug,
      icon: p.category.icon, gradient: p.category.gradient,
      description: p.category.description, order: p.category.order,
    } : undefined,
    provider: p.provider ? {
      id: p.provider.id, name: p.provider.name, slug: p.provider.slug,
      logo: p.provider.logo, verified: p.provider.verified,
      rating: p.provider.rating, reviewsCount: p.provider.reviewsCount,
      salesCount: p.provider.salesCount, responseTime: p.provider.responseTime,
      whatsapp: p.provider.whatsapp, telegram: p.provider.telegram,
      description: p.provider.description,
    } : undefined,
  };
}

export default async function Home() {
  const [products, categories, providers] = await Promise.all([
    db.product.findMany({
      include: { category: true, provider: true },
      orderBy: { sales: "desc" },
      take: 40,
    }),
    db.category.findMany({ orderBy: { order: "asc" } }),
    db.provider.findMany({ orderBy: { salesCount: "desc" } }),
  ]);

  const visibleProducts = products.filter((p: any) => p.visible !== false);
  const mappedProducts: Product[] = visibleProducts.map(mapProduct);
  const mappedCategories: Category[] = categories.map((c) => ({
    id: c.id, name: c.name, slug: c.slug, icon: c.icon,
    gradient: c.gradient, description: c.description, order: c.order,
  }));
  const mappedProviders: Provider[] = providers.map((p) => ({
    id: p.id, name: p.name, slug: p.slug, logo: p.logo,
    verified: p.verified, rating: p.rating, reviewsCount: p.reviewsCount,
    salesCount: p.salesCount, responseTime: p.responseTime,
    whatsapp: p.whatsapp, telegram: p.telegram, description: p.description,
  }));

  const featured = mappedProducts
    .filter((p) => p.sales > 2000)
    .sort((a, b) => b.sales - a.sales)
    .slice(0, 6);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1">
        <Hero />
        <TrustBadges />
        <FeaturedSlider products={featured} />
        <Marketplace
          initialProducts={mappedProducts}
          categories={mappedCategories}
          providers={mappedProviders}
        />
      </main>
      <Footer />
      <CartDrawer />
      <FloatingButtons />
      <RequestPreviewDialog />
      <HelpCenterDialog />
      <AdminDashboard />
      <ProviderPanel />
      <LoginDialog />
      <RestockRequestModal />
    </div>
  );
}
