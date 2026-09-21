# ZENTRIX DIGITAL

Tienda digital completa con catálogo abierto, carrito local, solicitudes por WhatsApp y panel exclusivo para el CEO. Código de la versión 1.0.0.

## Qué incluye

- Inicio con tres banners editables, categorías, beneficios, preguntas frecuentes y suscripción voluntaria a novedades.
- Catálogo con búsqueda, filtros, ordenación, paginación, disponibilidad y precios en PEN / USD.
- Ficha de producto con galería, descripción, características, duración, región, garantía, relacionados y estado vacío de opiniones.
- Favoritos y carrito guardados en el navegador, sin cuenta de cliente.
- Formulario de pedido, cupones, cálculo validado en servidor, referencia única y mensaje de WhatsApp.
- Panel CEO: productos, publicación/borradores/archivo/restauración, stock, imágenes, categorías, cupones, banners, configuración, solicitudes, suscriptores, seguridad y auditoría.
- Contraseña cifrada mediante derivación PBKDF2, sesiones HttpOnly, protección de origen, limitación de intentos y TOTP de dos pasos.
- Base de datos D1 / SQLite y archivos de imagen en R2. El catálogo se guarda en servidor; no depende del navegador del CEO.
- Diseño adaptable a móvil y escritorio con movimiento reducido, controles accesibles y navegación de teclado mediante componentes Radix/Shadcn.

**No hay registro, login público, recuperación de contraseña pública ni cuentas de compradores.** La única ruta de inicio de sesión es `/admin/login`.

## Requisitos

- Node.js 22.13 o posterior; recomendado Node.js 24 LTS.
- npm y conexión a Internet para instalar las dependencias.
- Para publicar por tu cuenta: una cuenta de Cloudflare con Workers, D1 y R2 habilitados.
- El código utiliza React 19, TypeScript, Vinext (rutas compatibles con Next.js), Tailwind CSS y componentes Radix/Shadcn.

No es un sitio para abrir haciendo doble clic en un HTML ni una aplicación PHP/Laragon. Necesita su servidor JavaScript y la base de datos.

## Inicio local: Windows, macOS o Linux

Abre una terminal dentro de esta carpeta y ejecuta:

```bash
npm ci
npm run setup:ceo
npm run db:local
npm run dev
```

El primer comando instala las versiones exactas del archivo de bloqueo. El segundo genera un usuario `ceo` y una contraseña temporal aleatoria, muestra la contraseña una sola vez y guarda **solo su hash** en `.dev.vars`. Conserva la contraseña en tu gestor. El tercero aplica las migraciones a SQLite local. El último muestra la dirección local de la web en tu terminal.

1. Abre esa dirección.
2. Entra a `/admin/login` con las credenciales generadas.
3. Cambia la contraseña inicial en Seguridad. Debe tener al menos 16 caracteres.
4. Ingresa nuevamente la contraseña actual en Seguridad para configurar el autenticador TOTP. Copia la clave manual en tu aplicación autenticadora (6 dígitos / 30 segundos) y confirma el código.
5. Publica tus propios productos y configura la tienda.

`npm run setup:ceo` no sobrescribe `.dev.vars` ni modifica una cuenta que ya exista en la base de datos. No hay contraseñas universales ni credenciales reales incluidas en el ZIP.

### Compilar y comprobar

```bash
npm run typecheck
npm run test:critical
npm run build:portable
node --test tests/rendered-html.test.mjs
```

`npm run build:portable` funciona sin Bash. El comando `npm run build` conserva el flujo supervisado para Linux/WSL y Sites. Las pruebas críticas usan SQLite real en memoria con adaptadores para las interfaces D1 y R2; no requieren un navegador ni conexiones de red. El test de aislamiento del cliente requiere una compilación previa.

## Activar tu negocio

La tienda inicia en **modo demostración** con 12 productos y un cupón de ejemplo. No hay marcas afiliadas, licencias comerciales, stock real, reseñas falsas ni estadísticas inventadas. Esos datos sirven para probar la experiencia.

En `/admin/configuracion`:

- Completa el nombre comercial o razón social, correo, país y horario.
- Introduce el WhatsApp internacional **sin +, espacios ni guiones**; por ejemplo, código de país seguido de tu número. No se incluye ningún número comercial ficticio.
- Define la equivalencia PEN/USD y su fecha. Es un tipo de cambio manual y referencial, no una cotización financiera automática.
- Sustituye los textos iniciales de privacidad, términos y devoluciones por los de tu negocio, incluyendo responsable y conservación de datos.
- Revisa los cupones de ejemplo, cámbialos o desactívalos.
- Activa la verificación TOTP del CEO.
- Desactiva el modo demostración. Los productos marcados como ejemplo se ocultarán automáticamente.

En `/admin/productos`, crea o edita cada producto, especifica sus condiciones y confirma que cuentas con autorización de distribución. Un producto real no se puede publicar sin esa confirmación. La verificación documental es responsabilidad del propietario; marcar una casilla no sustituye el acuerdo con el titular.

## Cómo funciona una venta

1. El visitante selecciona productos; el carrito guarda únicamente sus identificadores y cantidades.
2. El servidor vuelve a leer precios, estado, stock y cupón al preparar la solicitud. No confía en importes enviados por el navegador.
3. Se registra una **solicitud**, no una venta. Un identificador aleatorio evita duplicaciones del mismo envío.
4. En modo real, aparece el botón para abrir WhatsApp con el mensaje preparado. El visitante debe pulsar Enviar dentro de WhatsApp.
5. El CEO coordina disponibilidad, condiciones, forma de pago y entrega.
6. Solo después de verificar el pago y entregar el producto, el CEO marca el pedido como Completado.
7. Una transacción SQLite verifica y descuenta stock una sola vez. Si no alcanza, la confirmación se revierte.

No se cobra con tarjeta, no se procesan Yape/Plin automáticamente y no se envían claves de activación automáticamente. Los métodos mostrados son preferencias para coordinar el pago. Los pedidos no reservan stock antes de confirmarse. No hay costo de envío físico porque se trata de productos digitales.

Los pedidos de prueba nunca se convierten en ventas. Los pedidos completados o cancelados quedan cerrados. Para evitar sobreventa con alta concurrencia, no se acepta un segundo cierre ni se permite stock negativo en la confirmación.

## Administración

| Ruta | Función |
|---|---|
| `/admin/login` | Inicio de sesión CEO |
| `/admin` | Resumen de productos y solicitudes |
| `/admin/productos` | Crear, editar, publicar, archivar y restaurar |
| `/admin/pedidos` | Consultar datos y confirmar estados |
| `/admin/categorias` | Organizar categorías |
| `/admin/promociones` | Crear o desactivar cupones |
| `/admin/apariencia` | Editar frase, encabezado y banners |
| `/admin/configuracion` | Contacto, modo demo, moneda y textos |
| `/admin/suscriptores` | Consultar consentimiento y dar de baja |
| `/admin/seguridad` | Contraseña y autenticación TOTP |
| `/admin/auditoria` | Actividad administrativa |

Las imágenes pueden subirse desde el formulario del producto (PNG/JPG/WebP, hasta 5 MB y 8 imágenes), o usarse mediante URL HTTPS. No se aceptan SVG/HTML subidos. Las imágenes de producto son públicas: **no subas contraseñas, licencias, documentos privados o comprobantes**.

Archivar retira un producto de la tienda y conserva sus datos. Restaurar lo devuelve a Borrador. El botón Exportar catálogo guarda productos, configuración y cupones como JSON. No exporta secretos, sesiones ni información personal de pedidos.

Los indicadores de ventas y solicitudes se calculan sobre los 300 pedidos más recientes, tal como indica el panel. La lista de novedades muestra hasta 500 suscriptores y la actividad hasta 150 eventos. Los datos completos permanecen en la base; esos límites son de visualización.

## Publicación con Sites

El proyecto conserva su identidad en `.openai/hosting.json`. Los enlaces de vista previa pueden estar restringidos al propietario por la plataforma. Esa restricción es distinta del login CEO del código: el catálogo no exige cuentas de cliente cuando la aplicación se publica para visitantes.

Variables **de servidor** necesarias:

| Variable | Uso |
|---|---|
| `CEO_USERNAME` | Usuario inicial del CEO |
| `CEO_PASSWORD_HASH` | Hash PBKDF2 generado con la misma configuración de `setup:ceo` |

Las variables se aplican en el entorno de ejecución, nunca en el frontend. Una vez que el CEO cambia su contraseña inicial, los cambios se guardan en D1 y una actualización de la variable no sobrescribe su cuenta. Mientras la cuenta conserve su contraseña temporal (must_change=1), el operador puede renovar el hash inicial desde el entorno; esto revoca las sesiones previas. Mantén los nombres lógicos `DB` y `BUCKET`.

## Publicación en tu propia cuenta Cloudflare

1. Crea una base D1 y un bucket R2 desde tu cuenta.
2. Copia `wrangler.local.jsonc` como `wrangler.production.jsonc` y coloca los identificadores reales de **tu** base y **tu** bucket. Cambia el nombre del Worker. No uses el identificador de ejemplo local en producción.
3. En ese archivo, establece `main` en `dist/server/index.js`, agrega `assets.directory` = `dist/client`, `assets.binding` = `ASSETS` y `assets.run_worker_first` = `true`. Conserva `compatibility_flags: ["nodejs_compat"]` y `migrations_dir: "drizzle"`.
4. Compila con `npm run build:portable`.
5. Aplica migraciones con `npx wrangler d1 migrations apply DB --remote --config wrangler.production.jsonc`.
6. Define `CEO_USERNAME` y `CEO_PASSWORD_HASH` como secretos con `npx wrangler secret put NOMBRE --config wrangler.production.jsonc`. Usa el hash de tu `.dev.vars`, no la contraseña en texto claro.
7. Publica con `npx wrangler deploy --config wrangler.production.jsonc`.
8. Configura tu dominio HTTPS en Cloudflare y confirma las variables, el acceso CEO, D1 y R2 antes de abrir ventas.

Este procedimiento es para infraestructura propia. No lo ejecutes contra recursos ajenos ni mezcles bases de producción con las de prueba. La vista privada de Sites se publica mediante su propio flujo.

## Estructura

```text
app/                    Páginas públicas y rutas de API
  admin/                Entrada del panel privado
  api/[...path]/        API del catálogo, sesión y administración
components/zentrix/     Tienda, panel CEO y componentes compartidos
components/ui/          Primitivas de interfaz accesibles
lib/types.ts            Contratos TypeScript
lib/defaults.ts         Configuración y catálogo de demostración
lib/commerce.ts         Importes y enlaces de WhatsApp
lib/server/             Base de datos, autenticación y validación
db/schema.ts            Esquema de las nueve tablas
drizzle/                Migraciones y reglas atómicas de inventario
public/images/          Imagen original del hero
scripts/                Instalación, compilación y creación inicial CEO
tests/                  Pruebas críticas y aislamiento del cliente
worker/                 Entrada Cloudflare y cabeceras de seguridad
```

## Límites y mantenimiento

- La sección Opiniones se entrega con un estado vacío honesto. No incluye recopilación pública ni moderación de reseñas.
- Newsletter registra consentimiento y permite la baja; no incluye proveedor de envío ni campañas automáticas.
- No hay pasarela de pagos, integración WhatsApp Cloud API, emisión fiscal, entrega automática de licencias ni cuentas de proveedores.
- No se integra Firebase ni Supabase: la persistencia usa D1 y R2. No hacen falta credenciales de esos servicios.
- El hash usa PBKDF2-SHA256 con 100.000 iteraciones, sal aleatoria y contraseñas de 16+ caracteres, con límite de intentos y MFA para ventas reales. Esta configuración se eligió por la compatibilidad del runtime Workers; al migrar de runtime, revisa el esquema de contraseñas y su costo.
- Las pruebas automáticas de esta entrega cubren lógica y permisos. No sustituyen una auditoría externa ni pruebas visuales en dispositivos reales. Consulta `VERIFICACION.md`.
- Mantén copias de D1 y R2 desde tu cuenta. El archivo ZIP incluye código, no pedidos reales ni copias de una base en producción.
- Si pierdes contraseña y autenticador, la recuperación se hace con acceso de operador a la base y al entorno. No existe recuperación pública. Revoca todas las sesiones durante esa operación y actualiza el registro CEO usando un hash nuevo. Cambiar únicamente la variable inicial no restablece una cuenta ya creada.

## Referencias y autoría

Se tomó como referencia de categoría de producto y navegación el marketplace [Duskyr](https://duskyr.com/market). [Fanostore](https://fanostore.vercel.app/) fue facilitado como referencia, pero no estuvo accesible durante la consulta. El diseño, textos de interfaz y composición de ZENTRIX DIGITAL son propios. El asset del hero es una imagen original generada para este proyecto. Los iconos proceden de Lucide y los componentes de sus paquetes con sus respectivas licencias.
