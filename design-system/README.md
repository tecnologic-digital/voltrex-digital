# Sistema de DiseÃ±o y UI/UX de Zentrix Digital

Este directorio contiene todo el diseÃ±o visual, componentes modulares, tokens de estilo, prototipo y documentaciÃ³n de UX transferidos desde el proyecto interactivo de Zentrix Digital.

## Estructura

- **components/zentrix/**: Los 17 componentes visuales principales:
  - dmin-dashboard.tsx: Panel administrativo interactivo completo.
  - cart-drawer.tsx: Carrito lateral deslizante con integraciÃ³n a WhatsApp/Telegram.
  - category-pills.tsx: PÃ­ldoras de categorÃ­as con gradientes de color.
  - ilters-sidebar.tsx: Barra lateral de filtrado avanzado (bÃºsqueda, precio, stock, etc.).
  - loating-buttons.tsx: Botones flotantes de acceso rÃ¡pido (WhatsApp y Carrito).
  - ooter.tsx: Pie de pÃ¡gina moderno de 5 columnas.
  - header.tsx: Cabecera sticky oscura con logo, buscador interactivo y badge de carrito.
  - help-center-dialog.tsx: Modal del centro de ayuda y preguntas frecuentes.
  - hero.tsx: SecciÃ³n principal con efectos de partÃ­culas azules y buscador.
  - login-dialog.tsx: Modal de autenticaciÃ³n / acceso.
  - marketplace.tsx: CuadrÃ­cula principal de catÃ¡logo y vista de productos.
  - product-card.tsx: Tarjeta de producto con hover 3D, badges de stock y botÃ³n de compra rÃ¡pida.
  - product-detail-dialog.tsx: Modal con galerÃ­a, pestaÃ±as de detalle e informaciÃ³n de proveedor.
  - provider-panel.tsx: Panel para proveedores.
  - equest-preview-dialog.tsx: Vista previa del pedido antes del envÃ­o.
  - estock-request-modal.tsx: Modal para solicitar reposiciÃ³n de inventario.
  - 	rust-badges.tsx: Insignias de confianza y carrusel de destacados.

- **components/ui/**: ColecciÃ³n completa de primitivas UI basadas en Radix / Shadcn (botones, diÃ¡logos, selectores, tooltips, sheets, etc.).

- **pp/**:
  - page.tsx: Ensamblado completo de la tienda con todos los componentes activos.
  - layout.tsx: Layout principal con fuentes (Inter/Geist) y metadatos.
  - globals.css: Estilos globales, variables CSS, efectos de brillo cyber/neÃ³n y scrollbars personalizados.

- **config/**:
  - 	ailwind.config.ts: Paleta de colores completa (#2563EB azul elÃ©ctrico, #0F172A navy, gradientes por categorÃ­a), animaciones y sombras.
  - components.json: ConfiguraciÃ³n de Shadcn UI.
  - postcss.config.mjs: ConfiguraciÃ³n de PostCSS.

- **prototype/**:
  - index.html: Prototipo interactivo autÃ³nomo de mÃ¡s de 340 KB con fuentes Google (Orbitron, Oxanium, Chakra Petch, Inter), simulaciÃ³n visual completa lista para abrir en cualquier navegador directamente.
  - logo.png: Logotipo oficial en alta resoluciÃ³n.

- **store/ y hooks/**:
  - use-store.ts: GestiÃ³n de estado de carrito, filtros, modales y vista actual (Zustand).
  - use-mobile.ts, use-toast.ts: Utilidades y hooks reactivos.

- **lib/**:
  - category-icons.tsx: Mapeo de iconos Lucide dinÃ¡micos por categorÃ­a.
  - 	ypes.ts: Tipos TypeScript completos para productos, categorÃ­as, pedidos, proveedores y carrito.
  - utils.ts: Funciones auxiliares (cn, formateo de moneda en soles, etc.).

- **docs/**:
  - worklog.md: BitÃ¡cora y especificaciÃ³n tÃ©cnica de UI/UX detallada con anÃ¡lisis de paleta, jerarquÃ­a tipogrÃ¡fica y especificaciones de componentes basados en las referencias visuales.
