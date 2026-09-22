'use client';
import {useEffect,useState} from 'react';
import {LayoutDashboard,Package,Tags,TicketPercent,ShoppingBag,SlidersHorizontal,ShieldCheck,FileClock,Users,LogOut,ArrowUpRight,Plus,Search,Pencil,Archive,RotateCcw,Download,LockKeyhole,Loader2,ImagePlus,X,Trash2,Save,CheckCircle2,Wallet,Eye,RefreshCw,UploadCloud,Link as LinkIcon,Tag,Play,Store,BadgeCheck,Phone,Send,Check} from 'lucide-react';
import {SidebarProvider,Sidebar,SidebarHeader,SidebarContent,SidebarFooter,SidebarMenu,SidebarMenuItem,SidebarMenuButton,SidebarTrigger} from '@/components/ui/sidebar';
import {Dialog,DialogContent,DialogHeader,DialogTitle,DialogDescription} from '@/components/ui/dialog';
import {AlertDialog,AlertDialogContent,AlertDialogHeader,AlertDialogTitle,AlertDialogDescription,AlertDialogFooter,AlertDialogCancel,AlertDialogAction} from '@/components/ui/alert-dialog';
import {Table,TableHeader,TableBody,TableRow,TableHead,TableCell} from '@/components/ui/table';
import {Switch} from '@/components/ui/switch';
import {Checkbox} from '@/components/ui/checkbox';
import {Toaster} from '@/components/ui/sonner';
import {Skeleton} from '@/components/ui/skeleton';
import {toast} from 'sonner';
import {Logo,Icon,Picker,EmptyState,api,icons} from './common';
import type {AdminData,Product,Settings,Coupon,Order} from '@/lib/types';

export interface Provider {
  id: string;
  name: string;
  slug: string;
  logo: string;
  verified: boolean;
  rating: number;
  reviewsCount?: number;
  salesCount: number;
  responseTime: string;
  whatsapp: string;
  telegram: string;
}

export const INITIAL_PROVIDERS: Provider[] = [
  { id: "prov-1", name: "TechStream Hub", slug: "techstream-hub", logo: "TS", verified: true, rating: 4.9, reviewsCount: 1247, salesCount: 8530, responseTime: "Responde en ~5 min", whatsapp: "+51987654321", telegram: "@techstreamhub" },
  { id: "prov-2", name: "EduPro Academy", slug: "edupro-academy", logo: "EP", verified: true, rating: 4.8, reviewsCount: 2341, salesCount: 12450, responseTime: "Responde en ~10 min", whatsapp: "+51987611122", telegram: "@eduproacademy" },
  { id: "prov-3", name: "SoftWarehouse", slug: "softwarehouse", logo: "SW", verified: true, rating: 4.9, reviewsCount: 987, salesCount: 6230, responseTime: "Responde en ~3 min", whatsapp: "+51987788990", telegram: "@softwarehouse" },
  { id: "prov-4", name: "AI Solutions Co", slug: "ai-solutions", logo: "AI", verified: true, rating: 5.0, reviewsCount: 654, salesCount: 3210, responseTime: "Responde en ~7 min", whatsapp: "+51987456789", telegram: "@aisolutions" },
  { id: "prov-5", name: "SecureNet VPN", slug: "securenet", logo: "SN", verified: true, rating: 4.8, reviewsCount: 743, salesCount: 4120, responseTime: "Responde en ~8 min", whatsapp: "+51987222111", telegram: "@securenetvpn" },
  { id: "prov-6", name: "GameVault", slug: "gamevault", logo: "GV", verified: true, rating: 4.9, reviewsCount: 1567, salesCount: 7890, responseTime: "Responde en ~6 min", whatsapp: "+51987111555", telegram: "@gamevault" },
  { id: "prov-7", name: "SocialBoost Pro", slug: "socialboost", logo: "SB", verified: false, rating: 4.5, reviewsCount: 321, salesCount: 980, responseTime: "Responde en ~20 min", whatsapp: "+51987000999", telegram: "@socialboost" },
];

const navigation=[{id:'',name:'Vista general',icon:LayoutDashboard},{id:'productos',name:'Productos',icon:Package},{id:'proveedores',name:'Proveedores',icon:Store},{id:'pedidos',name:'Pedidos',icon:ShoppingBag},{id:'categorias',name:'Categorías',icon:Tags},{id:'promociones',name:'Promociones',icon:TicketPercent},{id:'apariencia',name:'Inicio y banners',icon:ImagePlus},{id:'configuracion',name:'Configuración',icon:SlidersHorizontal},{id:'suscriptores',name:'Suscriptores',icon:Users},{id:'seguridad',name:'Seguridad',icon:ShieldCheck},{id:'auditoria',name:'Actividad',icon:FileClock}];
const statuses:Record<string,string>={published:'Publicado',draft:'Borrador',archived:'Archivado',new:'Nueva solicitud',pending:'En coordinación',completed:'Completado',cancelled:'Cancelado'};
const sol=(n:number)=>'S/ '+n.toFixed(2);
export default function Admin({section=''}:{section?:string}){
const [data,setData]=useState<AdminData|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState(''),[query,setQuery]=useState(''),[status,setStatus]=useState('all'),[editing,setEditing]=useState<Product|null>(null),[archive,setArchive]=useState<Product|null>(null),[selected,setSelected]=useState<Order|null>(null),[busy,setBusy]=useState(false);
const [providers,setProviders]=useState<Provider[]>(INITIAL_PROVIDERS);
const [providerModalOpen,setProviderModalOpen]=useState(false);
const [editingProvider,setEditingProvider]=useState<Provider|null>(null);
const [deletingProvider,setDeletingProvider]=useState<Provider|null>(null);
const [deletingProduct,setDeletingProduct]=useState<Product|null>(null);
const [confirmClearCatalog,setConfirmClearCatalog]=useState(false);

useEffect(()=>{
  try{
    const raw=localStorage.getItem('zentrix_providers_v2');
    if(raw){
      const parsed=JSON.parse(raw);
      if(Array.isArray(parsed)&&parsed.length>0){
        setProviders(parsed);
      }
    }
  }catch(e){
    console.warn('Error reading zentrix_providers_v2 from localStorage',e);
  }
},[]);

function saveProvidersList(next:Provider[]){
  setProviders(next);
  try{
    localStorage.setItem('zentrix_providers_v2',JSON.stringify(next));
  }catch(e){
    console.warn('Error saving zentrix_providers_v2 to localStorage',e);
  }
}
async function refresh(){try{setData(await api<AdminData>('admin/data'));setError('');}catch(e){setError((e as Error).message);}finally{setLoading(false);}}
useEffect(()=>{if(section==='login'){setLoading(false);return;}refresh();},[section]);
if(section==='login')return <Login/>;
if(loading)return <div className="wrap" style={{paddingTop:80}}><Skeleton className="h-12 w-64 mb-8"/><Skeleton className="h-96 w-full"/></div>;
if(!data)return <div className="login-form-wrap" style={{minHeight:'100vh'}}><div className="login-form"><LockKeyhole/><h2>Acceso exclusivo CEO</h2><p>{error||'Inicia sesión para administrar la tienda.'}</p><a className="button primary full" href="/admin/login">Ir al inicio de sesión</a><a className="text-link" href="/">Volver a la tienda</a></div></div>;
const title=navigation.find(n=>n.id===section)?.name||'Panel CEO',ps=data.products.filter(p=>(status==='all'||p.status===status)&&`${p.name} ${p.id}`.toLowerCase().includes(query.toLowerCase())),os=data.orders.filter(o=>(status==='all'||o.status===status)&&`${o.id} ${o.name}`.toLowerCase().includes(query.toLowerCase()));
const sold=data.orders.filter(o=>o.status==='completed'&&!o.demo),newOrders=data.orders.filter(o=>o.status==='new'&&!o.demo);
function newProduct(){setEditing({id:'',slug:'',name:'',category:data!.settings.categories[0].id,subtitle:'',description:'',price:1,originalPrice:0,stock:0,duration:'',region:'Perú',delivery:'Entrega digital a coordinar',warranty:'',features:[],gallery:[],icon:'sparkles',color:'#b3e6d2',badge:'',featured:false,demo:false,status:'draft',authorized:false,updatedAt:new Date().toISOString()});}
async function saveArchive(){if(!archive)return;setBusy(true);try{await api('admin/products',{...archive,status:archive.status==='archived'?'draft':'archived'});setArchive(null);await refresh();toast.success('Estado del producto actualizado.');}catch(e){toast.error((e as Error).message);}finally{setBusy(false);}}
async function deleteSingleProduct(){if(!deletingProduct)return;setBusy(true);try{await api('admin/products',{id:deletingProduct.id},'DELETE');setDeletingProduct(null);await refresh();toast.success('Producto eliminado del catálogo.');}catch(e){toast.error((e as Error).message);}finally{setBusy(false);}}
async function clearEntireCatalog(){setBusy(true);try{await api('admin/products',{all:true},'DELETE');setConfirmClearCatalog(false);await refresh();toast.success('Catálogo completo eliminado.');}catch(e){toast.error((e as Error).message);}finally{setBusy(false);}}
function exportCatalog(){const blob=new Blob([JSON.stringify({products:data!.products,settings:data!.settings,coupons:data!.coupons},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='zentrix-catalogo-backup.json';a.click();URL.revokeObjectURL(url);}
function OrdersTable({orders}:{orders:Order[]}){return orders.length?<Table className="admin-table"><TableHeader><TableRow><TableHead>Referencia / cliente</TableHead><TableHead>Total</TableHead><TableHead>Estado</TableHead><TableHead>Fecha</TableHead><TableHead>Detalle</TableHead></TableRow></TableHeader><TableBody>{orders.map(o=><TableRow key={o.id}><TableCell><b>{o.id.slice(0,15)}…</b><div className="muted-text">{o.name}{o.demo?' · PRUEBA':''}</div></TableCell><TableCell>{sol(o.total)}</TableCell><TableCell><span className={'status-tag '+o.status}>{statuses[o.status]}</span></TableCell><TableCell>{new Date(o.createdAt).toLocaleDateString('es-PE')}</TableCell><TableCell><button className="icon-button" onClick={()=>setSelected(o)} aria-label={'Ver pedido '+o.id}><ArrowUpRight size={17}/></button></TableCell></TableRow>)}</TableBody></Table>:<EmptyState title="Todavía no hay solicitudes" text="Los pedidos que preparen los visitantes aparecerán aquí."/>}
return <SidebarProvider className="admin-root"><Toaster richColors position="bottom-right"/><Sidebar className="admin-sidebar"><SidebarHeader className="admin-logo"><Logo/><p className="ceo-label">CONTROL CENTER · CEO</p></SidebarHeader><SidebarContent className="p-3"><SidebarMenu>{navigation.map(n=><SidebarMenuItem key={n.id}><SidebarMenuButton asChild isActive={section===n.id}><a href={'/admin'+(n.id?'/'+n.id:'')}><n.icon/><span>{n.name}</span></a></SidebarMenuButton></SidebarMenuItem>)}</SidebarMenu></SidebarContent><SidebarFooter className="p-4"><SidebarMenuButton onClick={async()=>{try{await api('auth/logout',{});location.href='/admin/login';}catch(e){toast.error((e as Error).message);}}}><LogOut/><span>Cerrar sesión</span></SidebarMenuButton></SidebarFooter></Sidebar><main className="admin-main"><header className="admin-top"><SidebarTrigger/><div><h1>{title}</h1><p>ZENTRIX DIGITAL / Administración</p></div><a className="text-link" href="/" target="_blank" rel="noopener noreferrer">Ver tienda <ArrowUpRight size={17}/></a></header>{error&&<div className="security-note" role="alert">{error}</div>}{data.security.mustChange&&section!=='seguridad'&&<div className="security-note">Tu primera acción: <a href="/admin/seguridad" className="text-link">cambia la contraseña temporal <ArrowUpRight size={14}/></a> para habilitar la administración.</div>}
{section===''&&<><div className="admin-intro"><p className="eyebrow">TODO BAJO TU CONTROL</p><h2>Bienvenido a tu centro de operaciones.</h2><p>Tu catálogo, tus pedidos y tu próxima gran idea.</p></div><div className="stats-grid">{[[String(data.products.filter(p=>p.status==='published').length),'Productos publicados','Incluye ejemplos visibles',Package],[String(newOrders.length),'Solicitudes nuevas','Sin contar pruebas',ShoppingBag],[String(sold.length),'Ventas confirmadas','Confirmadas por el CEO',CheckCircle2],[sol(sold.reduce((n,o)=>n+o.total,0)),'Total confirmado','Sobre los últimos 300 pedidos',Wallet]].map(([value,label,sub,C],i)=>{const I=C as typeof Package;return <article className="stat-box" key={i}><p>{label as string}<I/></p><strong>{value as string}</strong><small>{sub as string}</small></article>})}</div>{data.settings.demoMode&&<div className="security-note">La tienda está en modo demostración. Completa la configuración, activa la verificación en dos pasos y publica tus productos autorizados antes de habilitar pedidos reales.</div>}<section className="admin-panel"><div className="section-top"><h2>Últimas solicitudes</h2><a href="/admin/pedidos" className="text-link">Ver todas <ArrowUpRight size={16}/></a></div><OrdersTable orders={data.orders.slice(0,5)}/></section><div className="admin-toolbar"><a className="button primary" href="/admin/productos"><Plus size={17}/> Administrar productos</a><button className="button secondary" onClick={exportCatalog}><Download size={16}/> Exportar catálogo</button></div></>}
{section==='productos'&&<><div className="admin-toolbar"><div className="input-icon"><Search/><input className="admin-search" value={query} onChange={e=>setQuery(e.target.value)} aria-label="Buscar en productos" placeholder="Buscar por nombre o SKU"/></div><div className="flex items-center gap-2.5 flex-wrap"><Picker value={status} onChange={setStatus} label="Estado" options={[{value:'all',label:'Todos los estados'},{value:'published',label:'Publicados'},{value:'draft',label:'Borradores'},{value:'archived',label:'Archivados'}]}/>{data.products.length>0&&<button type="button" className="px-3.5 py-2.5 bg-red-950/40 hover:bg-red-900/60 text-red-400 hover:text-red-300 border border-red-800/60 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer" onClick={()=>setConfirmClearCatalog(true)} title="Eliminar catálogo completo"><Trash2 size={15}/><span>Eliminar Catálogo</span></button>}<button className="button primary" onClick={newProduct}><Plus size={17}/> Nuevo producto</button></div></div><section className="admin-panel">{ps.length?<Table className="admin-table"><TableHeader><TableRow><TableHead>Producto</TableHead><TableHead>Precio</TableHead><TableHead>Stock</TableHead><TableHead>Estado</TableHead><TableHead>Acciones</TableHead></TableRow></TableHeader><TableBody>{ps.map(p=><TableRow key={p.id}><TableCell><div className="table-product"><span className="mini-art" style={{color:p.color}}><Icon name={p.icon} size={22}/></span><div><b>{p.name}</b><small>{p.id}{p.demo?' · EJEMPLO':''}</small></div></div></TableCell><TableCell>{sol(p.price)}</TableCell><TableCell>{p.stock}</TableCell><TableCell><span className={'status-tag '+p.status}>{statuses[p.status]}</span></TableCell><TableCell><div className="table-actions"><button className="icon-button" onClick={()=>setEditing(p)} aria-label={'Editar '+p.name} title="Editar detalles"><Pencil size={16}/></button><button className="icon-button" onClick={()=>setArchive(p)} aria-label={(p.status==='archived'?'Restaurar ':'Archivar ')+p.name} title={p.status==='archived'?'Restaurar producto':'Archivar producto'}>{p.status==='archived'?<RotateCcw size={16}/>:<Archive size={16}/>}</button>{p.status==='published'&&<a href={'/producto/'+p.slug} className="icon-button" aria-label={'Ver '+p.name} title="Ver en tienda" target="_blank" rel="noopener noreferrer"><ArrowUpRight size={16}/></a>}<button className="icon-button text-red-400 hover:text-red-300 hover:bg-red-950/60" onClick={()=>setDeletingProduct(p)} aria-label={'Eliminar '+p.name} title="Eliminar producto definitivamente"><Trash2 size={16}/></button></div></TableCell></TableRow>)}</TableBody></Table>:<EmptyState title="No hay productos" text="Crea un producto o cambia los filtros."/>}</section><button className="button secondary" onClick={exportCatalog}><Download size={16}/> Exportar catálogo JSON</button></>}
{section==='proveedores'&&<ProvidersPanel providers={providers} onNew={()=>{setEditingProvider(null);setProviderModalOpen(true);}} onEdit={(p)=>{setEditingProvider(p);setProviderModalOpen(true);}} onDelete={(p)=>setDeletingProvider(p)}/>}
{section==='pedidos'&&<><div className="admin-toolbar"><div className="input-icon"><Search/><input className="admin-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar pedido o cliente" aria-label="Buscar pedidos"/></div><Picker value={status} onChange={setStatus} label="Estado del pedido" options={[{value:'all',label:'Todos los estados'},...['new','pending','completed','cancelled'].map(value=>({value,label:statuses[value]}))]}/></div><section className="admin-panel"><OrdersTable orders={os}/></section></>}
{['categorias','apariencia','configuracion'].includes(section)&&<SettingsEditor key={section} section={section} initial={data.settings} onSaved={refresh}/>}
{section==='promociones'&&<CouponsEditor initial={data.coupons} onSaved={refresh}/>}
{section==='seguridad'&&<SecurityPanel security={data.security} onSaved={refresh}/>}
{section==='suscriptores'&&<section className="admin-panel"><h2>Novedades por correo</h2><p>Personas que dieron su consentimiento. Esta web recoge suscripciones; el envío de campañas se gestiona aparte.</p>{data.subscribers.length?<Table className="admin-table"><TableHeader><TableRow><TableHead>Correo</TableHead><TableHead>Alta</TableHead><TableHead>Gestionar</TableHead></TableRow></TableHeader><TableBody>{data.subscribers.map(x=><TableRow key={x.email}><TableCell>{x.email}</TableCell><TableCell>{new Date(x.created_at).toLocaleDateString('es-PE')}</TableCell><TableCell><Unsubscribe email={x.email} onSaved={refresh}/></TableCell></TableRow>)}</TableBody></Table>:<EmptyState title="Aún no hay suscriptores" text="Las suscripciones del formulario de novedades aparecerán aquí."/>}</section>}
{section==='auditoria'&&<section className="admin-panel"><h2>Actividad de la tienda</h2><div className="audit-list">{data.audit.map(x=><div className="audit-item" key={x.id}><div><b>{x.action.replaceAll('_',' ')}</b><small>{x.target}</small></div><time>{new Date(x.created_at).toLocaleString('es-PE')}</time></div>)}</div>{!data.audit.length&&<EmptyState title="Sin actividad registrada" text="Aquí se registrarán los cambios de administración."/>}</section>}
</main><Dialog open={!!editing} onOpenChange={v=>{if(!v)setEditing(null);}}><DialogContent className="admin-product-dialog" showCloseButton={false}><DialogTitle className="sr-only">{editing?.id?'Editar Producto':'Crear Nuevo Producto en Catálogo'}</DialogTitle><DialogDescription className="sr-only">Configura precios, stock, categoría y especificaciones con vista previa en vivo</DialogDescription>{editing&&<ProductEditor product={editing} settings={data.settings} providers={providers} onClose={()=>setEditing(null)} onSaved={async()=>{setEditing(null);await refresh();}}/>}</DialogContent></Dialog>
<Dialog open={providerModalOpen} onOpenChange={setProviderModalOpen}><DialogContent className="admin-provider-dialog" showCloseButton={false}><DialogTitle className="sr-only">{editingProvider?'Editar Datos del Proveedor':'Registrar Nuevo Proveedor'}</DialogTitle><DialogDescription className="sr-only">Actualiza nombre, canales de contacto y métricas de ventas</DialogDescription><ProviderEditorModal provider={editingProvider} onClose={()=>setProviderModalOpen(false)} onSave={(savedProv)=>{if(editingProvider){const updated=providers.map(p=>p.id===savedProv.id?savedProv:p);saveProvidersList(updated);toast.success(`Proveedor "${savedProv.name}" actualizado con éxito`);}else{const updated=[...providers,savedProv];saveProvidersList(updated);toast.success(`Proveedor "${savedProv.name}" registrado con éxito`);}setProviderModalOpen(false);}}/></DialogContent></Dialog>
<AlertDialog open={!!deletingProvider} onOpenChange={v=>{if(!v)setDeletingProvider(null);}}><AlertDialogContent className="admin-alert"><AlertDialogHeader><AlertDialogTitle>¿Eliminar proveedor?</AlertDialogTitle><AlertDialogDescription>¿Estás seguro de eliminar el proveedor "{deletingProvider?.name}"? Esta acción no se puede deshacer.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={()=>{if(!deletingProvider)return;if(providers.length<=1){toast.error('No puedes eliminar el único proveedor existente.');setDeletingProvider(null);return;}const updated=providers.filter(p=>p.id!==deletingProvider.id);saveProvidersList(updated);toast.info(`Proveedor "${deletingProvider.name}" eliminado`);setDeletingProvider(null);}}>Eliminar</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
<AlertDialog open={!!deletingProduct} onOpenChange={v=>{if(!v)setDeletingProduct(null);}}><AlertDialogContent className="admin-alert"><AlertDialogHeader><AlertDialogTitle>¿Eliminar producto definitivamente?</AlertDialogTitle><AlertDialogDescription>¿Estás seguro de eliminar el producto "{deletingProduct?.name}"? Esta acción no se puede deshacer y borrará el producto del catálogo.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction disabled={busy} className="bg-red-600 hover:bg-red-700 text-white font-bold" onClick={e=>{e.preventDefault();deleteSingleProduct();}}>Eliminar</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
<AlertDialog open={confirmClearCatalog} onOpenChange={setConfirmClearCatalog}><AlertDialogContent className="admin-alert"><AlertDialogHeader><AlertDialogTitle>⚠️ ¿Eliminar catálogo completo?</AlertDialogTitle><AlertDialogDescription>¿Estás seguro de ELIMINAR TODOS los productos del catálogo ({data.products.length} productos)? Esta acción no se puede deshacer.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction disabled={busy} className="bg-red-600 hover:bg-red-700 text-white font-bold" onClick={e=>{e.preventDefault();clearEntireCatalog();}}>Sí, eliminar todo</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
<AlertDialog open={!!archive} onOpenChange={v=>{if(!v)setArchive(null);}}><AlertDialogContent className="admin-alert"><AlertDialogHeader><AlertDialogTitle>{archive?.status==='archived'?'¿Restaurar como borrador?':'¿Archivar este producto?'}</AlertDialogTitle><AlertDialogDescription>{archive?.name}. {archive?.status==='archived'?'Podrás revisarlo antes de volver a publicarlo.':'Dejará de aparecer en la tienda. Podrás restaurarlo desde Archivados.'}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction disabled={busy} onClick={e=>{e.preventDefault();saveArchive();}}>{archive?.status==='archived'?'Restaurar':'Archivar'}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
<Dialog open={!!selected} onOpenChange={v=>{if(!v)setSelected(null);}}><DialogContent className="admin-dialog"><DialogHeader><DialogTitle>Detalle de solicitud</DialogTitle><DialogDescription>{selected?.id}</DialogDescription></DialogHeader>{selected&&<OrderDetail order={selected} onSaved={async()=>{setSelected(null);await refresh();}}/>}</DialogContent></Dialog></SidebarProvider>;
}
function Login(){const [username,setUsername]=useState(''),[password,setPassword]=useState(''),[otp,setOtp]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');return <main className="login-page"><section className="login-art"><img src="/images/zentrix-hero.png" alt=""/><Logo/><div><p className="eyebrow">ZENTRIX CONTROL CENTER</p><h1>Tu visión.<br/><em>Tu control.</em></h1><p>Todo lo que necesitas para administrar tu universo digital, en un solo lugar.</p></div></section><div className="login-form-wrap"><form className="login-form" onSubmit={async e=>{e.preventDefault();setBusy(true);setError('');try{const r=await api<{mustChange:boolean}>('auth/login',{username,password,otp});location.href=r.mustChange?'/admin/seguridad':'/admin';}catch(e){setError((e as Error).message);}finally{setBusy(false);}}}><LockKeyhole/><p className="eyebrow">ACCESO PRIVADO</p><h2>Bienvenido, CEO.</h2><p>Inicia sesión para administrar ZENTRIX DIGITAL.</p><label>Usuario CEO<input required autoComplete="username" value={username} onChange={e=>setUsername(e.target.value)} placeholder="Tu usuario" maxLength={100}/></label><label>Contraseña<input required autoComplete="current-password" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Tu contraseña" maxLength={200}/></label><label>Código de dos pasos, si está activado<input inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,''))} placeholder="000000" maxLength={6}/></label>{error&&<p className="error-text" role="alert">{error}</p>}<button className="button primary full" disabled={busy}>{busy?<Loader2 className="spin" size={19}/>:<LockKeyhole size={17}/>} Entrar al panel</button><a href="/" className="text-link">Volver a la tienda <ArrowUpRight size={16}/></a></form></div></main>}
function ProductEditor({product,settings,providers,onClose,onSaved}:{product:Product;settings:Settings;providers?:Provider[];onClose:()=>void;onSaved:()=>void}){
  const isNew = !product.id;
  const availableProviders = providers && providers.length > 0 ? providers : INITIAL_PROVIDERS;
  const [p, setP] = useState<Product>({
    ...product,
    badge: product.badge || (isNew ? 'NUEVO, INSTANT' : ''),
    authorized: true,
    status: product.status || 'published',
  });
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const [provider, setProvider] = useState(
    availableProviders[0] ? `${availableProviders[0].name} (${availableProviders[0].rating.toFixed(1)} ★)` : 'TechStream Hub (4.9 ★)'
  );
  const [sku, setSku] = useState(product.id || 'STR-' + Math.floor(1000 + Math.random() * 9000));
  const [salesCount, setSalesCount] = useState(24);
  const [deliveryText, setDeliveryText] = useState(
    p.delivery || 'Recibe tus accesos por WhatsApp\nInicia sesión en la plataforma\nDisfruta de tu servicio'
  );
  const [regularPrice, setRegularPrice] = useState(
    p.originalPrice > p.price ? p.originalPrice : (p.price || 19.99)
  );
  const [offerPrice, setOfferPrice] = useState(
    p.originalPrice > p.price ? String(p.price) : ''
  );
  const [warrantyText, setWarrantyText] = useState(
    p.warranty || 'Garantía completa del periodo'
  );
  const [supportChannel, setSupportChannel] = useState('Soporte 24/7 WhatsApp');
  const [imageUrlInput, setImageUrlInput] = useState(p.gallery[0] || '');

  const set = <K extends keyof Product>(key: K, value: Product[K]) =>
    setP(prev => ({ ...prev, [key]: value }));

  const PRESETS = [
    { label: '🎬 Netflix', url: 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?auto=format&fit=crop&w=800&q=80' },
    { label: '🎵 Spotify', url: 'https://images.unsplash.com/photo-1614680376593-902f749f7ffc?auto=format&fit=crop&w=800&q=80' },
    { label: '🤖 IA & ChatGPT', url: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=800&q=80' },
    { label: '📚 Cursos Web', url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80' },
    { label: '🎮 Gaming', url: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=800&q=80' },
    { label: '🛡️ VPN & Security', url: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80' },
  ];

  const activeBadges = (p.badge || '')
    .split(',')
    .map(b => b.trim())
    .filter(Boolean);

  const toggleBadge = (tag: string) => {
    let next: string[];
    if (activeBadges.some(b => b.toUpperCase() === tag.toUpperCase())) {
      next = activeBadges.filter(b => b.toUpperCase() !== tag.toUpperCase());
    } else {
      next = [...activeBadges, tag];
    }
    set('badge', next.join(', '));
  };

  const generateAutoSku = () => {
    const code = 'STR-' + Math.floor(1000 + Math.random() * 9000);
    setSku(code);
    if (!product.id) set('id', code);
  };

  const applyCoverUrl = (url: string) => {
    setImageUrlInput(url);
    const filtered = p.gallery.filter(u => u !== url);
    set('gallery', [url, ...filtered].slice(0, 8));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploading(true);
    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { 'Content-Type': f.type },
        body: f,
      });
      const data = (await res.json()) as { error: string; url: string };
      if (!res.ok) throw new Error(data.error);
      applyCoverUrl(data.url);
      toast.success('Imagen subida con éxito');
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const currentCategoryName = settings.categories.find(c => c.id === p.category)?.name || 'Streaming y entretenimiento';
  const coverImage = p.gallery[0] || '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      const reg = Number(regularPrice) || 19.99;
      const off = offerPrice.trim() !== '' ? Number(offerPrice) : 0;

      let finalPrice = reg;
      let finalOriginalPrice = 0;

      if (off > 0 && off < reg) {
        finalPrice = off;
        finalOriginalPrice = reg;
      } else {
        finalPrice = reg;
        finalOriginalPrice = 0;
      }

      const baseSlug = (p.slug || p.name)
        .toLowerCase()
        .trim()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'producto';

      const finalSlug = baseSlug.length < 2 ? baseSlug + '-prod' : baseSlug;
      const finalId = p.id || sku || 'ZX-' + Math.random().toString(36).substring(2, 8).toUpperCase();

      const payload: Product = {
        ...p,
        id: finalId,
        slug: finalSlug,
        name: p.name.trim() || 'Nuevo Producto Digital',
        subtitle: p.subtitle || p.description.slice(0, 80) || 'Producto digital con entrega inmediata.',
        description: p.description || 'Producto digital autorizado con entrega inmediata y soporte garantizado.',
        price: finalPrice,
        originalPrice: finalOriginalPrice,
        stock: Number(p.stock) >= 0 ? Number(p.stock) : 50,
        duration: p.duration || '30 días',
        region: p.region || 'Global',
        delivery: deliveryText,
        warranty: warrantyText,
        authorized: true,
        features: p.features.length ? p.features : ['Acceso completo autorizado', 'Garantía de reposición', 'Soporte prioritario'],
        updatedAt: new Date().toISOString()
      };

      await api('admin/products', payload);
      toast.success('Producto publicado en catálogo');
      onSaved();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="admin-product-form" onSubmit={handleSubmit}>
      {/* Header */}
      <div className="apm-header">
        <div className="apm-header-left">
          <div className="apm-header-icon">
            <Package size={22} />
          </div>
          <div className="apm-header-titles">
            <div className="apm-header-title-row">
              <span className="apm-header-title">
                {isNew ? 'Crear Nuevo Producto en Catálogo' : 'Editar Producto en Catálogo'}
              </span>
              <span className="apm-header-badge">
                {isNew ? 'Nuevo Registro' : 'Edición'}
              </span>
            </div>
            <p className="apm-header-subtitle">
              Configura precios, stock, categoría y especificaciones con vista previa en vivo
            </p>
          </div>
        </div>
        <button
          type="button"
          className="apm-close-btn"
          onClick={onClose}
          aria-label="Cerrar modal"
        >
          <X size={18} />
        </button>
      </div>

      {/* Body Scroll Area */}
      <div className="admin-product-dialog-scroll">
        <div className="apm-body-grid">
          {/* LEFT COLUMN */}
          <div className="apm-left-col">
            {/* Nombre del Producto */}
            <div className="apm-field-group">
              <label className="apm-label">
                Nombre del Producto / Curso / Servicio <span className="req">*</span>
              </label>
              <input
                type="text"
                className="apm-input"
                required
                placeholder="Ej. Disney+ Estándar — 30 días"
                value={p.name}
                onChange={e => {
                  const val = e.target.value;
                  const autoSlug = val.toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
                  setP(prev => ({
                    ...prev,
                    name: val,
                    slug: isNew ? autoSlug : prev.slug
                  }));
                }}
              />
            </div>

            {/* Categoría & Proveedor */}
            <div className="apm-row-2">
              <div className="apm-field-group">
                <label className="apm-label">
                  Categoría <span className="req">*</span>
                </label>
                <select
                  className="apm-select"
                  value={p.category}
                  onChange={e => set('category', e.target.value)}
                >
                  {settings.categories.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="apm-field-group">
                <label className="apm-label">
                  Proveedor / Distribuidor <span className="req">*</span>
                </label>
                <select
                  className="apm-select"
                  value={provider}
                  onChange={e => setProvider(e.target.value)}
                >
                  {availableProviders.map(prov => {
                    const val = `${prov.name} (${prov.rating.toFixed(1)} ★)`;
                    return (
                      <option key={prov.id} value={val}>
                        {val}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            {/* Descripción Detallada */}
            <div className="apm-field-group">
              <div className="apm-label-row">
                <label className="apm-label">
                  Descripción Detallada <span className="req">*</span>
                </label>
                <span className="apm-hint">Visible para el cliente en el catálogo</span>
              </div>
              <textarea
                className="apm-textarea"
                rows={3}
                placeholder="Producto digital autorizado con entrega inmediata y soporte garantizado."
                value={p.description}
                onChange={e => set('description', e.target.value)}
              />
            </div>

            {/* Etiquetas / Badges */}
            <div className="apm-field-group">
              <div className="apm-label-row">
                <label className="apm-label">Etiquetas / Badges</label>
                <span className="apm-hint">Haz clic para alternar</span>
              </div>
              <div className="apm-badges-row">
                {[
                  { label: '🏷 OFERTA', tag: 'OFERTA' },
                  { label: '🔥 PROMO', tag: 'PROMO' },
                  { label: '✨ NUEVO', tag: 'NUEVO' },
                  { label: '⚡ INSTANT', tag: 'INSTANT' },
                  { label: '📦 MAYORISTA', tag: 'MAYORISTA' }
                ].map(item => {
                  const isActive = activeBadges.some(b => b.toUpperCase() === item.tag.toUpperCase());
                  return (
                    <button
                      key={item.tag}
                      type="button"
                      className={`apm-badge-chip ${isActive ? 'active' : ''}`}
                      onClick={() => toggleBadge(item.tag)}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <input
                type="text"
                className="apm-input"
                placeholder="NUEVO, INSTANT"
                value={p.badge}
                onChange={e => set('badge', e.target.value)}
              />
            </div>

            {/* ¿Qué incluye? & Instrucciones de Entrega */}
            <div className="apm-row-2">
              <div className="apm-field-group">
                <label className="apm-label">¿Qué incluye? (1 por línea)</label>
                <textarea
                  className="apm-textarea"
                  rows={4}
                  placeholder={'Acceso completo autorizado\nGarantía de reposición\nSoporte prioritario'}
                  value={p.features.join('\n')}
                  onChange={e => set('features', e.target.value.split('\n'))}
                />
              </div>

              <div className="apm-field-group">
                <label className="apm-label">Instrucciones de Entrega (1 por línea)</label>
                <textarea
                  className="apm-textarea"
                  rows={4}
                  placeholder={'Recibe tus accesos por WhatsApp\nInicia sesión en la plataforma\nDisfruta de tu servicio'}
                  value={deliveryText}
                  onChange={e => {
                    setDeliveryText(e.target.value);
                    set('delivery', e.target.value);
                  }}
                />
              </div>
            </div>

            {/* Imagen Multimedia / Portada del Producto */}
            <div className="apm-media-card">
              <div className="apm-media-title">
                <ImagePlus size={17} className="text-blue-400" />
                <span>Imagen Multimedia / Portada del Producto</span>
              </div>
              <p className="apm-media-desc">
                Sube una foto de tu equipo o pega una URL directa. Se verá al instante en la vista previa.
              </p>

              <div className="apm-media-input-line">
                <div className="apm-media-input-wrapper">
                  <LinkIcon size={16} />
                  <input
                    type="url"
                    className="apm-input"
                    placeholder="URL directa de imagen (https://... WebP, JPG, PNG)"
                    value={imageUrlInput}
                    onChange={e => {
                      const val = e.target.value;
                      setImageUrlInput(val);
                      if (val.startsWith('http') || val.startsWith('/')) {
                        applyCoverUrl(val);
                      }
                    }}
                  />
                </div>
                <label className="apm-upload-btn">
                  <UploadCloud size={16} />
                  <span>{uploading ? 'Subiendo…' : 'Subir Archivo'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    disabled={uploading}
                    onChange={handleFileUpload}
                  />
                </label>
              </div>

              <div className="apm-suggested-label">PORTADAS RÁPIDAS SUGERIDAS (1 CLIC):</div>
              <div className="apm-suggested-grid">
                {PRESETS.map(preset => (
                  <button
                    key={preset.label}
                    type="button"
                    className="apm-preset-btn"
                    onClick={() => applyCoverUrl(preset.url)}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {p.gallery.length > 0 && (
                <div className="upload-preview" style={{ marginTop: 14 }}>
                  {p.gallery.map((url, i) => (
                    <div key={url}>
                      <img src={url} alt={'Portada ' + (i + 1)} />
                      <button
                        type="button"
                        aria-label={'Quitar ' + (i + 1)}
                        onClick={() => {
                          const updated = p.gallery.filter((_, j) => j !== i);
                          set('gallery', updated);
                          if (i === 0) setImageUrlInput(updated[0] || '');
                        }}
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="apm-right-col">
            {/* Card 1: PRECIOS & INVENTARIO */}
            <div className="apm-panel-card">
              <div className="apm-panel-title">
                <Tag size={15} className="text-blue-400" />
                <span>PRECIOS & INVENTARIO</span>
              </div>

              {/* Precios */}
              <div className="apm-row-2">
                <div className="apm-field-group">
                  <label className="apm-label">
                    Precio Regular ($ USD) <span className="req">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    className="apm-input"
                    value={regularPrice}
                    onChange={e => setRegularPrice(Number(e.target.value))}
                  />
                </div>
                <div className="apm-field-group">
                  <label className="apm-label">Precio Oferta ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="14.99 (Opcional)"
                    className="apm-input"
                    value={offerPrice}
                    onChange={e => setOfferPrice(e.target.value)}
                  />
                </div>
              </div>

              {/* Stock, SKU, Ventas */}
              <div className="apm-row-3">
                <div className="apm-field-group">
                  <label className="apm-label">
                    Stock Inicial <span className="req">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    className="apm-input"
                    value={p.stock}
                    onChange={e => set('stock', Number(e.target.value))}
                  />
                </div>
                <div className="apm-field-group">
                  <div className="apm-label-row">
                    <label className="apm-label">Código SKU</label>
                    <button
                      type="button"
                      className="text-[10px] text-blue-400 hover:underline flex items-center gap-0.5"
                      onClick={generateAutoSku}
                      title="Generar SKU automático"
                    >
                      <RefreshCw size={10} /> Auto
                    </button>
                  </div>
                  <input
                    type="text"
                    className="apm-input"
                    value={sku}
                    onChange={e => {
                      setSku(e.target.value);
                      if (!product.id) set('id', e.target.value);
                    }}
                  />
                </div>
                <div className="apm-field-group">
                  <label className="apm-label">Ventas Mostradas</label>
                  <input
                    type="number"
                    min="0"
                    className="apm-input"
                    value={salesCount}
                    onChange={e => setSalesCount(Number(e.target.value))}
                  />
                </div>
              </div>

              {/* Duración & Región */}
              <div className="apm-row-2">
                <div className="apm-field-group">
                  <label className="apm-label">Duración / Vigencia</label>
                  <input
                    type="text"
                    className="apm-input"
                    placeholder="30 días"
                    value={p.duration}
                    onChange={e => set('duration', e.target.value)}
                  />
                </div>
                <div className="apm-field-group">
                  <label className="apm-label">Región / Compatibilidad</label>
                  <input
                    type="text"
                    className="apm-input"
                    placeholder="Global"
                    value={p.region}
                    onChange={e => set('region', e.target.value)}
                  />
                </div>
              </div>

              {/* Garantía & Canal de Soporte */}
              <div className="apm-row-2">
                <div className="apm-field-group">
                  <label className="apm-label">Garantía Oficial</label>
                  <input
                    type="text"
                    className="apm-input"
                    placeholder="Garantía completa del periodo"
                    value={warrantyText}
                    onChange={e => {
                      setWarrantyText(e.target.value);
                      set('warranty', e.target.value);
                    }}
                  />
                </div>
                <div className="apm-field-group">
                  <label className="apm-label">Canal de Soporte</label>
                  <input
                    type="text"
                    className="apm-input"
                    placeholder="Soporte 24/7 WhatsApp"
                    value={supportChannel}
                    onChange={e => setSupportChannel(e.target.value)}
                  />
                </div>
              </div>

              {/* Visibilidad Inmediata Switch */}
              <div className="apm-switch-row">
                <div className="apm-switch-info">
                  <h5>Visibilidad Inmediata</h5>
                  <p>Mostrar en el catálogo para clientes</p>
                </div>
                <Switch
                  checked={p.status === 'published'}
                  onCheckedChange={checked => set('status', checked ? 'published' : 'draft')}
                />
              </div>
            </div>

            {/* Card 2: VISTA PREVIA EN VIVO (CATÁLOGO) */}
            <div className="apm-preview-box">
              <div className="apm-preview-header">
                <div className="apm-preview-title">
                  <Eye size={14} className="text-blue-400" />
                  <span>VISTA PREVIA EN VIVO (CATÁLOGO)</span>
                </div>
                <span className="apm-preview-pill">Actualización en tiempo real</span>
              </div>

              <div className="apm-preview-card">
                <div className="apm-preview-art">
                  {coverImage ? (
                    <img src={coverImage} alt="Vista previa" className="apm-preview-art-img" />
                  ) : (
                    <div className="apm-preview-play-icon">
                      <Play size={24} className="ml-1 fill-white/80" />
                    </div>
                  )}

                  {/* Top Left: Categoría */}
                  <div className="apm-preview-top-left">
                    {currentCategoryName.toUpperCase()}
                  </div>

                  {/* Top Right: Badges */}
                  <div className="apm-preview-top-right">
                    {activeBadges.map(tag => {
                      const lower = tag.toLowerCase();
                      let cls = 'apm-tag-generic';
                      if (lower.includes('nuevo')) cls = 'apm-tag-nuevo';
                      else if (lower.includes('instant')) cls = 'apm-tag-instant';
                      else if (lower.includes('oferta')) cls = 'apm-tag-oferta';
                      else if (lower.includes('promo')) cls = 'apm-tag-promo';
                      else if (lower.includes('mayorista')) cls = 'apm-tag-mayorista';

                      return (
                        <span key={tag} className={`apm-preview-tag-badge ${cls}`}>
                          {tag}
                        </span>
                      );
                    })}
                  </div>

                  {/* Bottom Right: Stock */}
                  <div className="apm-preview-stock">
                    <span className="apm-stock-dot"></span>
                    <span>Stock: {p.stock}</span>
                  </div>
                </div>

                {/* Bottom Info Bar */}
                <div className="apm-preview-info">
                  <h4 className="apm-preview-name">
                    {p.name || 'Nombre del Producto / Servicio'}
                  </h4>
                  <div className="apm-preview-meta">
                    <CheckCircle2 size={13} className="text-blue-500" />
                    <span>{provider}</span>
                    <span>•</span>
                    <span>⭐ 5.0 ({salesCount} ventas)</span>
                  </div>
                  <div className="apm-preview-price-row">
                    <div className="apm-preview-price">
                      ${offerPrice.trim() && Number(offerPrice) > 0 ? Number(offerPrice).toFixed(2) : Number(regularPrice).toFixed(2)}
                      <small>USD</small>
                    </div>
                    <button type="button" className="apm-preview-cat-btn">
                      Vista Catálogo
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <p role="alert" className="error-text" style={{ marginTop: 16 }}>
            {error}
          </p>
        )}
      </div>

      {/* Footer */}
      <div className="apm-footer">
        <button type="button" className="apm-btn-cancel" onClick={onClose}>
          Cancelar
        </button>
        <button
          type="submit"
          className="apm-btn-publish"
          disabled={busy || uploading}
        >
          {busy ? <Loader2 size={16} className="spin" /> : <Check size={16} />}
          <span>Publicar en Catálogo</span>
        </button>
      </div>
    </form>
  );
}

function ProvidersPanel({
  providers,
  onNew,
  onEdit,
  onDelete,
}: {
  providers: Provider[];
  onNew: () => void;
  onEdit: (p: Provider) => void;
  onDelete: (p: Provider) => void;
}) {
  return (
    <div className="providers-section-wrapper">
      {/* Top Banner */}
      <div className="providers-top-banner">
        <div className="providers-top-title-wrap">
          <div className="providers-top-icon">
            <Store size={20} />
          </div>
          <div className="providers-top-titles">
            <h2>
              Proveedores Registrados & Métricas
            </h2>
            <p>
              Gestiona nombres, contactos (WhatsApp/Telegram), vistas de ventas y reputación
            </p>
          </div>
        </div>
        <button
          type="button"
          className="providers-btn-new"
          onClick={onNew}
        >
          <Plus size={15} />
          <span>+ Nuevo Proveedor</span>
        </button>
      </div>

      {/* 2-Column Responsive Grid */}
      <div className="providers-grid">
        {providers.map((p) => {
          const logo = p.logo || p.name.slice(0, 2).toUpperCase();
          const cleanWa = p.whatsapp ? p.whatsapp.replace(/[^0-9]/g, '') : '';
          const cleanTg = p.telegram ? p.telegram.replace('@', '') : '';

          return (
            <div key={p.id} className="provider-card">
              <div className="provider-card-top">
                <div className="provider-card-main">
                  <div className="provider-avatar">
                    {logo}
                  </div>
                  <div className="provider-info">
                    <h4>
                      <span>{p.name}</span>
                      {p.verified && (
                        <span title="Verificado" className="inline-flex">
                          <BadgeCheck size={16} className="text-blue-600 inline shrink-0" />
                        </span>
                      )}
                    </h4>
                    <div className="provider-stats">
                      <ShoppingBag size={12} className="text-slate-400 shrink-0" />
                      <b>{(p.salesCount || 0).toLocaleString()} ventas</b>
                      <span className="text-slate-300">•</span>
                      <span className="text-amber-500 font-bold">⭐ {(p.rating || 5.0).toFixed(1)}</span>
                    </div>
                  </div>
                </div>

                <span className="provider-response-badge">
                  {p.responseTime || 'Responde en ~5 min'}
                </span>
              </div>

              {/* Bottom Row */}
              <div className="provider-card-bottom">
                <div className="provider-contacts">
                  {p.whatsapp ? (
                    <a
                      href={`https://wa.me/${cleanWa}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="provider-contact-pill provider-contact-whatsapp"
                      title="Contactar por WhatsApp"
                    >
                      <Phone size={12} />
                      <span>{p.whatsapp}</span>
                    </a>
                  ) : (
                    <span className="text-[10px] text-slate-400 italic">Sin WhatsApp</span>
                  )}
                  {p.telegram ? (
                    <a
                      href={`https://t.me/${cleanTg}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="provider-contact-pill provider-contact-telegram"
                      title="Contactar por Telegram"
                    >
                      <Send size={12} />
                      <span>{p.telegram}</span>
                    </a>
                  ) : null}
                </div>

                <div className="provider-actions">
                  <button
                    type="button"
                    className="provider-btn-edit"
                    onClick={() => onEdit(p)}
                  >
                    <Pencil size={12} />
                    <span>Editar</span>
                  </button>
                  <button
                    type="button"
                    className="provider-btn-delete"
                    onClick={() => onDelete(p)}
                    title="Eliminar proveedor"
                    aria-label={`Eliminar ${p.name}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ProviderEditorModal({
  provider,
  onClose,
  onSave,
}: {
  provider: Provider | null;
  onClose: () => void;
  onSave: (p: Provider) => void;
}) {
  const isEdit = !!provider;
  const [name, setName] = useState(provider?.name || '');
  const [logo, setLogo] = useState(provider?.logo || '');
  const [whatsapp, setWhatsapp] = useState(provider?.whatsapp || '');
  const [telegram, setTelegram] = useState(provider?.telegram || '');
  const [salesCount, setSalesCount] = useState<number>(provider ? provider.salesCount : 100);
  const [rating, setRating] = useState<number>(provider ? provider.rating : 5.0);
  const [responseTime, setResponseTime] = useState(provider?.responseTime || 'Responde en ~5 min');
  const [verified, setVerified] = useState(provider ? provider.verified : true);

  const displayLogo = logo.trim() || (name.trim() ? name.trim().slice(0, 2).toUpperCase() : 'NO');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      toast.error('El nombre del proveedor es obligatorio');
      return;
    }
    const cleanLogo = (logo.trim() || cleanName.slice(0, 2)).toUpperCase();
    const slug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

    const saved: Provider = {
      id: provider?.id || `prov-${Date.now()}`,
      name: cleanName,
      slug: slug || `prov-${Date.now()}`,
      logo: cleanLogo,
      verified,
      rating: Number(rating) || 5.0,
      reviewsCount: provider?.reviewsCount || Math.floor((salesCount || 100) / 6) || 10,
      salesCount: Number(salesCount) || 0,
      responseTime: responseTime.trim() || 'Responde en ~5 min',
      whatsapp: whatsapp.trim(),
      telegram: telegram.trim(),
    };
    onSave(saved);
  }

  return (
    <form onSubmit={handleSubmit} className="overflow-hidden">
      {/* Header */}
      <div className="prov-modal-header">
        <div className="prov-modal-header-left">
          <div className="prov-modal-icon">
            <Store size={20} />
          </div>
          <div className="prov-modal-title-wrap">
            <div className="flex items-center gap-2">
              <h3>{isEdit ? 'Editar Datos del Proveedor' : 'Registrar Nuevo Proveedor'}</h3>
              <span className={`prov-modal-badge ${isEdit ? 'edit' : ''}`}>
                {isEdit ? 'Modo Edición' : 'Nuevo Registro'}
              </span>
            </div>
            <p className="prov-modal-subtitle">
              Actualiza nombre, canales de contacto y métricas de ventas
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="size-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          aria-label="Cerrar modal"
        >
          <X size={15} />
        </button>
      </div>

      {/* Body */}
      <div className="prov-modal-body">
        {/* Row 1: Nombre & Siglas */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Nombre del Proveedor <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Ej: TechStream Hub"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 focus:border-blue-500 text-sm font-bold text-white rounded-xl p-2.5 outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Siglas / Monograma
            </label>
            <input
              type="text"
              maxLength={4}
              placeholder="TS"
              value={logo}
              onChange={e => setLogo(e.target.value.toUpperCase())}
              className="w-full bg-slate-900 border border-slate-800 focus:border-blue-500 text-sm font-black text-center text-blue-400 rounded-xl p-2.5 outline-none uppercase transition-all"
            />
          </div>
        </div>

        {/* Row 2: WhatsApp & Telegram */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              <span className="flex items-center gap-1">
                <Phone size={12} className="text-emerald-400 inline" /> Contacto Proveedor (WhatsApp)
              </span>
            </label>
            <input
              type="text"
              placeholder="+51935245236"
              value={whatsapp}
              onChange={e => setWhatsapp(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500 text-xs font-mono text-emerald-400 rounded-xl p-2.5 outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              <span className="flex items-center gap-1">
                <Send size={12} className="text-sky-400 inline" /> Telegram Proveedor
              </span>
            </label>
            <input
              type="text"
              placeholder="@proveedor_oficial"
              value={telegram}
              onChange={e => setTelegram(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 focus:border-sky-500 text-xs font-mono text-sky-400 rounded-xl p-2.5 outline-none transition-all"
            />
          </div>
        </div>

        {/* Row 3: Ventas, Calificación, Tiempo de Respuesta */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Vistas de Ventas <span className="text-slate-400 font-normal">(Total)</span>
            </label>
            <input
              type="number"
              min="0"
              placeholder="100"
              value={salesCount}
              onChange={e => setSalesCount(Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-800 focus:border-blue-500 text-xs font-mono font-bold text-white rounded-xl p-2.5 outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Calificación ( ⭐ 1.0 - 5.0 )
            </label>
            <input
              type="number"
              step="0.1"
              min="1.0"
              max="5.0"
              placeholder="5.0"
              value={rating}
              onChange={e => setRating(Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-800 focus:border-amber-500 text-xs font-mono font-bold text-amber-400 rounded-xl p-2.5 outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Tiempo de Respuesta
            </label>
            <input
              type="text"
              placeholder="Responde en ~5 min"
              value={responseTime}
              onChange={e => setResponseTime(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 focus:border-blue-500 text-xs text-white rounded-xl p-2.5 outline-none transition-all"
            />
          </div>
        </div>

        {/* Row 4: Insignia de Proveedor Verificado */}
        <div className="prov-verify-box">
          <div className="prov-verify-left">
            <div className="prov-verify-icon">
              <BadgeCheck size={18} />
            </div>
            <div className="prov-verify-text">
              <h5>Insignia de Proveedor Verificado</h5>
              <p>Muestra el check azul oficial de verificación en todo el marketplace</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={verified}
            onChange={e => setVerified(e.target.checked)}
            className="size-4 accent-blue-600 rounded cursor-pointer"
          />
        </div>

        {/* Row 5: Live Preview */}
        <div className="prov-preview-card-wrap">
          <span className="prov-preview-label">VISTA PREVIA DE TARJETA:</span>
          <div className="prov-preview-inner">
            <div className="prov-preview-inner-left">
              <div className="prov-preview-logo">
                {displayLogo}
              </div>
              <div className="prov-preview-name-meta">
                <h4>
                  <span>{name.trim() || 'Nombre del Proveedor'}</span>
                  {verified && <BadgeCheck size={14} className="text-blue-600" />}
                </h4>
                <p>
                  {(salesCount || 0).toLocaleString()} ventas • ⭐ {Number(rating || 5.0).toFixed(1)}
                </p>
              </div>
            </div>
            <span className="prov-preview-pill">Vista previa</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="prov-modal-footer">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2.5 rounded-xl border border-slate-800 text-slate-300 hover:bg-slate-900 text-xs font-bold transition-all"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 flex items-center gap-2 transition-all"
        >
          <Check size={16} />
          <span>{isEdit ? 'Guardar Cambios' : 'Registrar Proveedor'}</span>
        </button>
      </div>
    </form>
  );
}

function SettingsEditor({initial,section,onSaved}:{initial:Settings;section:string;onSaved:()=>void}){const [s,setS]=useState(initial),[busy,setBusy]=useState(false),[err,setErr]=useState('');const set=<K extends keyof Settings>(key:K,value:Settings[K])=>setS(s=>({...s,[key]:value}));function field(key:keyof Settings,label:string,type='text'){return <label>{label}<input type={type} step={type==='number'?'.0001':undefined} value={String(s[key])} onChange={e=>set(key,(type==='number'?Number(e.target.value):e.target.value) as never)}/></label>}
return <form className="settings-form" onSubmit={async e=>{e.preventDefault();setBusy(true);setErr('');try{await api('admin/settings',s);toast.success('Cambios guardados en la tienda');onSaved();}catch(e){setErr((e as Error).message);}finally{setBusy(false);}}}>{section==='categorias'&&<section className="admin-panel"><h2>Categorías del catálogo</h2><p>Cambia sus nombres o agrega nuevas categorías. Reasigna sus productos antes de eliminar una.</p>{s.categories.map((c,i)=><div className="category-edit" key={i}><input aria-label={'ID categoría '+(i+1)} value={c.id} onChange={e=>set('categories',s.categories.map((x,j)=>i===j?{...x,id:e.target.value}:x))}/><input aria-label={'Nombre categoría '+(i+1)} value={c.name} onChange={e=>set('categories',s.categories.map((x,j)=>i===j?{...x,name:e.target.value}:x))}/><Picker value={c.icon} onChange={v=>set('categories',s.categories.map((x,j)=>i===j?{...x,icon:v}:x))} label="Ícono de categoría" options={Object.keys(icons).map(value=>({value,label:value}))}/><button type="button" className="icon-button" aria-label={'Quitar categoría '+c.name} onClick={()=>set('categories',s.categories.filter((_,j)=>j!==i))}><X size={16}/></button></div>)}<button type="button" className="button secondary" onClick={()=>set('categories',[...s.categories,{id:'categoria-'+(s.categories.length+1),name:'Nueva categoría',icon:'sparkles'}])}><Plus size={16}/> Agregar categoría</button></section>}
{section==='apariencia'&&<><section className="admin-panel"><h2>Identidad y encabezado</h2>{field('tagline','Frase de marca')}{field('announcement','Mensaje de la franja superior')}</section><section className="admin-panel"><h2>Presentaciones del inicio</h2>{s.banners.map((b,i)=><article className="banner-editor" key={i}><h3>Presentación {i+1}</h3>{(['eyebrow','title','accent','description','button'] as const).map((key)=><label key={key}>{{eyebrow:'Texto superior',title:'Primera línea del título',accent:'Segunda línea destacada',description:'Descripción',button:'Texto del botón'}[key]}<input value={b[key]} onChange={e=>set('banners',s.banners.map((x,j)=>i===j?{...x,[key]:e.target.value}:x))}/></label>)}<label>Categoría de destino<Picker value={b.category} onChange={v=>set('banners',s.banners.map((x,j)=>i===j?{...x,category:v}:x))} label="Destino del botón" options={[{value:'all',label:'Todo el catálogo'},...s.categories.map(c=>({value:c.id,label:c.name}))]}/></label></article>)}</section></>}
{section==='configuracion'&&<><section className="admin-panel"><h2>Datos de tu negocio</h2>{field('businessName','Nombre comercial o razón social')}{field('whatsapp','WhatsApp: código de país + número, sin símbolos')}{field('email','Correo de contacto','email')}{field('country','País')}{field('hours','Horario de atención')}</section><section className="admin-panel"><h2>Moneda y funcionamiento</h2>{field('usdRate','Un dólar equivale a esta cantidad de soles','number')}{field('rateDate','Fecha de actualización del tipo de cambio','date')}<label className="switch-row">Modo demostración<Switch checked={s.demoMode} onCheckedChange={v=>set('demoMode',v)}/></label><p>Al desactivarlo, los productos de ejemplo se ocultan y los pedidos reales pueden continuar por WhatsApp. Se requiere la verificación de dos pasos del CEO.</p><label className="switch-row">Mostrar formulario de novedades<Switch checked={s.newsletterEnabled} onCheckedChange={v=>set('newsletterEnabled',v)}/></label></section><section className="admin-panel"><h2>Información para compradores</h2>{(['privacy','terms','returns'] as const).map(k=><label key={k}>{{privacy:'Privacidad',terms:'Términos y condiciones',returns:'Devoluciones'}[k]}<textarea value={s[k]} rows={7} onChange={e=>set(k,e.target.value)}/></label>)}</section></>}{err&&<p role="alert" className="error-text">{err}</p>}<button className="button primary" disabled={busy}>{busy?<Loader2 className="spin" size={17}/>:<Save size={17}/>} Guardar cambios</button></form>}
function CouponsEditor({initial,onSaved}:{initial:Coupon[];onSaved:()=>void}){const [cs,setCs]=useState(initial),[busy,setBusy]=useState(false);return <form className="settings-form" onSubmit={async e=>{e.preventDefault();setBusy(true);try{await api('admin/coupons',cs);toast.success('Cupones guardados');onSaved();}catch(e){toast.error((e as Error).message);}finally{setBusy(false);}}}><section className="admin-panel"><h2>Cupones de descuento</h2>{cs.map((c,i)=><article className="banner-editor" key={i}><div className="form-columns"><label>Código<input required value={c.code} onChange={e=>setCs(cs.map((x,j)=>j===i?{...x,code:e.target.value.toUpperCase()}:x))}/></label><label>Descuento (%)<input type="number" required min={1} max={80} value={c.percent} onChange={e=>setCs(cs.map((x,j)=>j===i?{...x,percent:Number(e.target.value)}:x))}/></label><label>Compra mínima (S/)<input type="number" required min={0} step=".01" value={c.minimum} onChange={e=>setCs(cs.map((x,j)=>j===i?{...x,minimum:Number(e.target.value)}:x))}/></label><label>Vencimiento<input type="date" required value={c.expires} onChange={e=>setCs(cs.map((x,j)=>j===i?{...x,expires:e.target.value}:x))}/></label></div><label className="switch-row">Cupón activo<Switch checked={c.active} onCheckedChange={v=>setCs(cs.map((x,j)=>j===i?{...x,active:v}:x))}/></label></article>)}<button className="button secondary" type="button" onClick={()=>setCs([...cs,{code:'NUEVO'+(cs.length+1),percent:10,minimum:0,active:false,expires:'2027-12-31'}])}><Plus size={17}/> Nuevo cupón</button></section><button className="button primary" disabled={busy}><Save size={17}/> Guardar cupones</button></form>}
function SecurityPanel({security,onSaved}:{security:AdminData['security'];onSaved:()=>void}){const [password,setPassword]=useState(''),[next,setNext]=useState(''),[otp,setOtp]=useState(''),[secret,setSecret]=useState(''),[busy,setBusy]=useState(false),[err,setErr]=useState('');async function action(value:string){setBusy(true);setErr('');try{const r=await api<{secret?:string}>('admin/security',{action:value,password,newPassword:next,otp});if(r.secret)setSecret(r.secret);else{setSecret('');setPassword('');setNext('');setOtp('');toast.success('Seguridad actualizada');onSaved();}}catch(e){setErr((e as Error).message);}finally{setBusy(false);}}
return <div className="settings-form">{security.mustChange&&<p className="security-note">Cambia la contraseña temporal para habilitar la administración. Usa una frase única de al menos 16 caracteres.</p>}<section className="admin-panel"><h2>Tu acceso CEO</h2><p>Usuario: <b>{security.username}</b>. Las sesiones vencen después de cuatro horas.</p><label>Contraseña actual<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/></label><label>Nueva contraseña (mínimo 16 caracteres)<input type="password" autoComplete="new-password" minLength={16} value={next} onChange={e=>setNext(e.target.value)}/></label><button className="button primary" disabled={busy||!password||next.length<16} onClick={()=>action('password')}><ShieldCheck size={17}/> Cambiar contraseña</button></section><section className="admin-panel"><h2>Verificación en dos pasos</h2><p>{security.mfa?'Activada. Al iniciar sesión también se solicita el código de tu aplicación autenticadora.':'Protege el panel con un código de tu aplicación autenticadora. Es necesario activarla para habilitar pedidos reales.'}</p>{!security.mfa&&!secret&&<button className="button secondary" disabled={busy||!password} onClick={()=>action('mfa-start')}>Configurar verificación</button>}{secret&&<><p>En tu aplicación autenticadora agrega una cuenta con esta clave manual (TOTP, 6 dígitos, 30 segundos). Conserva una copia segura.</p><code className="security-secret">{secret}</code></>}{(secret||security.mfa)&&<><label>Código de tu autenticador<input inputMode="numeric" autoComplete="one-time-code" value={otp} maxLength={6} onChange={e=>setOtp(e.target.value.replace(/\D/g,''))}/></label><button className="button secondary" disabled={busy||!password||otp.length!==6} onClick={()=>action(secret?'mfa-confirm':'mfa-disable')}>{secret?'Verificar y activar':'Desactivar verificación'}</button></>}<p className="microcopy">Escribe tu contraseña actual en el campo superior para confirmar cualquier cambio de seguridad.</p></section>{err&&<p className="error-text" role="alert">{err}</p>}</div>}
function OrderDetail({order:o,onSaved}:{order:Order;onSaved:()=>void}){const [next,setNext]=useState('pending'),[busy,setBusy]=useState(false),[confirm,setConfirm]=useState(false);return <div className="order-detail"><dl><dt>Cliente</dt><dd>{o.name}</dd><dt>WhatsApp</dt><dd>{o.phone}</dd><dt>Email</dt><dd>{o.email||'No proporcionado'}</dd><dt>Preferencia</dt><dd>{o.method}</dd><dt>Estado</dt><dd>{statuses[o.status]}{o.demo?' · PRUEBA':''}</dd></dl><ul>{o.items.map(p=><li key={p.id}>{p.quantity} × {p.name} · {sol(p.price*p.quantity)}</li>)}</ul><p>Subtotal: {sol(o.subtotal)} · Descuento: {sol(o.discount)}<br/><b>Total: {sol(o.total)}</b></p>{o.note&&<p>Nota: {o.note}</p>}{!['completed','cancelled'].includes(o.status)&&<><p className="microcopy">Marca Completado solo después de verificar el pago y realizar la entrega. Se descontará el stock una sola vez. Los pedidos de prueba no se convierten en ventas.</p><Picker value={next} onChange={setNext} label="Nuevo estado" options={[{value:'pending',label:'En coordinación'},...(!o.demo?[{value:'completed',label:'Completado: pago y entrega confirmados'}]:[]),{value:'cancelled',label:'Cancelado'}]}/><button className="button primary" onClick={()=>setConfirm(true)}>Actualizar estado</button><AlertDialog open={confirm} onOpenChange={setConfirm}><AlertDialogContent className="admin-alert"><AlertDialogHeader><AlertDialogTitle>¿Confirmar cambio de estado?</AlertDialogTitle><AlertDialogDescription>El pedido pasará a {statuses[next]}. {next==='completed'?'Esta acción registra la venta y descuenta el stock.':next==='cancelled'?'El pedido quedará cerrado.':'Podrás confirmar su entrega más adelante.'}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Volver</AlertDialogCancel><AlertDialogAction disabled={busy} onClick={async e=>{e.preventDefault();setBusy(true);try{await api('admin/orders',{id:o.id,status:next});setConfirm(false);toast.success('Pedido actualizado');onSaved();}catch(e){toast.error((e as Error).message);}finally{setBusy(false);}}}>Confirmar</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></>}</div>}
function Unsubscribe({email,onSaved}:{email:string;onSaved:()=>void}){const [open,setOpen]=useState(false);return <><button className="text-link" onClick={()=>setOpen(true)}>Dar de baja</button><AlertDialog open={open} onOpenChange={setOpen}><AlertDialogContent className="admin-alert"><AlertDialogHeader><AlertDialogTitle>¿Dar de baja esta suscripción?</AlertDialogTitle><AlertDialogDescription>Se eliminará {email} de la lista de novedades.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={async()=>{try{await api('admin/subscribers',{email},'DELETE');onSaved();toast.success('Suscripción eliminada');}catch(e){toast.error((e as Error).message);}}}>Dar de baja</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></>}
