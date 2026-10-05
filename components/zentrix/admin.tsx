'use client';
import {useEffect,useState,useMemo} from 'react';
import {LayoutDashboard,Package,Tags,TicketPercent,ShoppingBag,ShoppingCart,SlidersHorizontal,ShieldCheck,FileClock,Users,LogOut,ArrowUpRight,Plus,Search,Pencil,Archive,RotateCcw,RotateCw,Download,Upload,LockKeyhole,Loader2,ImagePlus,X,Trash2,Save,CheckCircle2,Wallet,Eye,RefreshCw,UploadCloud,Link as LinkIcon,Tag,Play,Store,BadgeCheck,Phone,Send,Check,ArrowUp,ArrowDown,Layers3,AlertTriangle,Sparkles,Heart,Bot,FileText} from 'lucide-react';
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
import {displayPrice, whatsappLink} from '@/lib/commerce';
import type {AdminData,Product,Settings,Coupon,Order,Category} from '@/lib/types';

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
const [viewingDetailsProduct, setViewingDetailsProduct] = useState<Product | null>(null);
const [detailsModalTab, setDetailsModalTab] = useState<'detalles' | 'requisitos' | 'terminos'>('detalles');
const [providers,setProviders]=useState<Provider[]>(INITIAL_PROVIDERS);
const [providerModalOpen,setProviderModalOpen]=useState(false);
const [editingProvider,setEditingProvider]=useState<Provider|null>(null);
const [deletingProvider,setDeletingProvider]=useState<Provider|null>(null);
const [deletingProduct,setDeletingProduct]=useState<Product|null>(null);
const [confirmClearCatalog,setConfirmClearCatalog]=useState(false);
const [confirmClearProviders,setConfirmClearProviders]=useState(false);
const [confirmClearOrders,setConfirmClearOrders]=useState(false);
const [deletingOrder,setDeletingOrder]=useState<Order|null>(null);
const [confirmClearAudit,setConfirmClearAudit]=useState(false);

useEffect(()=>{
  try{
    const raw=localStorage.getItem('voltrex_providers_v2')||localStorage.getItem('zentrix_providers_v2');
    if(raw){
      const parsed=JSON.parse(raw);
      if(Array.isArray(parsed)&&parsed.length>0){
        setProviders(parsed);
      }
    }
  }catch(e){
    console.warn('Error reading voltrex_providers_v2 from localStorage',e);
  }
},[]);

function saveProvidersList(next:Provider[]){
  setProviders(next);
  try{
    localStorage.setItem('voltrex_providers_v2',JSON.stringify(next));
  }catch(e){
    console.warn('Error saving voltrex_providers_v2 to localStorage',e);
  }
}
async function refresh(){try{setData(await api<AdminData>('admin/data'));setError('');}catch(e){setError((e as Error).message);}finally{setLoading(false);}}
useEffect(()=>{if(section==='login'){setLoading(false);return;}refresh();},[section]);
if(section==='login')return <Login/>;
if(loading)return <div className="wrap" style={{paddingTop:80}}><Skeleton className="h-12 w-64 mb-8"/><Skeleton className="h-96 w-full"/></div>;
if(!data)return <div className="login-form-wrap" style={{minHeight:'100vh'}}><div className="login-form"><LockKeyhole/><h2>Acceso exclusivo CEO</h2><p>{error||'Inicia sesión para administrar la tienda.'}</p><a className="button primary full" href="/admin/login">Ir al inicio de sesión</a><a className="text-link" href="/">Volver a la tienda</a></div></div>;
const title=navigation.find(n=>n.id===section)?.name||'Panel CEO',ps=data.products.filter(p=>(status==='all'||p.status===status)&&`${p.name} ${p.id}`.toLowerCase().includes(query.toLowerCase())),os=data.orders.filter(o=>(status==='all'||o.status===status)&&`${o.id} ${o.name}`.toLowerCase().includes(query.toLowerCase()));
const sold=data.orders.filter(o=>o.status==='completed'&&!o.demo),newOrders=data.orders.filter(o=>o.status==='new'&&!o.demo);
function newProduct(){setEditing({id:'',slug:'',name:'',category:data!.settings.categories[0]?.id||'api-claude',subtitle:'',description:'',price:1,originalPrice:0,stock:10,duration:'30 días',region:'Global',delivery:'Entrega digital a coordinar',warranty:'Garantía completa del periodo',features:['Acceso completo autorizado','Garantía de reposición','Soporte prioritario'],gallery:[],icon:'sparkles',color:'#b3e6d2',badge:'NUEVO, INSTANT',featured:false,demo:false,status:'published',authorized:true,updatedAt:new Date().toISOString()});}
async function saveArchive(){if(!archive)return;setBusy(true);try{await api('admin/products',{...archive,status:archive.status==='archived'?'draft':'archived'});setArchive(null);await refresh();toast.success('Estado del producto actualizado.');}catch(e){toast.error((e as Error).message);}finally{setBusy(false);}}
async function deleteSingleProduct(){if(!deletingProduct)return;setBusy(true);try{await api('admin/products',{id:deletingProduct.id},'DELETE');setDeletingProduct(null);await refresh();toast.success('Producto eliminado del catálogo.');}catch(e){toast.error((e as Error).message);}finally{setBusy(false);}}
async function clearEntireCatalog(){setBusy(true);try{await api('admin/products',{all:true},'DELETE');setConfirmClearCatalog(false);await refresh();toast.success('Catálogo completo eliminado.');}catch(e){toast.error((e as Error).message);}finally{setBusy(false);}}
async function deleteSingleOrder(){if(!deletingOrder)return;setBusy(true);try{await api('admin/orders',{id:deletingOrder.id},'DELETE');setDeletingOrder(null);await refresh();toast.success('Pedido eliminado.');}catch(e){toast.error((e as Error).message);}finally{setBusy(false);}}
async function clearAllOrders(){setBusy(true);try{await api('admin/orders',{all:true},'DELETE');setConfirmClearOrders(false);await refresh();toast.success('Historial de pedidos eliminado.');}catch(e){toast.error((e as Error).message);}finally{setBusy(false);}}
async function clearAllAudit(){setBusy(true);try{await api('admin/audit',{},'DELETE');setConfirmClearAudit(false);await refresh();toast.success('Historial de actividad eliminado.');}catch(e){toast.error((e as Error).message);}finally{setBusy(false);}}
function clearAllProviders(){saveProvidersList([]);toast.success('Proveedores eliminados.');setConfirmClearProviders(false);}
function resetProviders(){saveProvidersList(INITIAL_PROVIDERS);toast.success('Proveedores restablecidos a la lista inicial.');}
const [importing,setImporting]=useState(false);
function exportCatalog(){const blob=new Blob([JSON.stringify({products:data!.products,settings:data!.settings,coupons:data!.coupons},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='voltrex-catalogo-backup.json';a.click();URL.revokeObjectURL(url);}
function handleImportCatalog(e:React.ChangeEvent<HTMLInputElement>){
const file=e.target.files?.[0];
if(!file)return;
e.target.value='';
if(!file.name.toLowerCase().endsWith('.json')&&file.type!=='application/json'){
toast.error('Selecciona un archivo con formato .json');
return;
}
setImporting(true);
const reader=new FileReader();
reader.onload=async(event)=>{
try{
const text=event.target?.result as string;
const parsed=JSON.parse(text);
let count=0;
if(Array.isArray(parsed))count=parsed.length;
else if(parsed&&typeof parsed==='object'){
if(Array.isArray(parsed.products))count=parsed.products.length;
else if(Array.isArray(parsed.items))count=parsed.items.length;
}
toast.loading('Importando catálogo...', {id:'import-cat'});
const res=await api<{ok:boolean;count?:number}>('admin/catalog/import',parsed);
if(res.ok){
toast.success(`¡Catálogo importado con éxito! Se cargaron ${res.count??count} productos.`, {id:'import-cat'});
await refresh();
}else{
toast.error('No se pudo importar el catálogo.', {id:'import-cat'});
}
}catch(err){
toast.error('Error al importar catálogo: '+(err as Error).message, {id:'import-cat'});
}finally{
setImporting(false);
}
};
reader.onerror=()=>{
toast.error('Error al leer el archivo JSON.');
setImporting(false);
};
reader.readAsText(file);
}
function OrdersTable({orders,onDelete}:{orders:Order[];onDelete?:(o:Order)=>void}){return orders.length?<Table className="admin-table"><TableHeader><TableRow><TableHead>Referencia / cliente</TableHead><TableHead>Total</TableHead><TableHead>Estado</TableHead><TableHead>Fecha</TableHead><TableHead>Acciones</TableHead></TableRow></TableHeader><TableBody>{orders.map(o=><TableRow key={o.id}><TableCell><b>{o.id.slice(0,15)}…</b><div className="muted-text">{o.name}{o.demo?' · PRUEBA':''}</div></TableCell><TableCell>{sol(o.total)}</TableCell><TableCell><span className={'status-tag '+o.status}>{statuses[o.status]}</span></TableCell><TableCell>{new Date(o.createdAt).toLocaleDateString('es-PE')}</TableCell><TableCell><div className="table-actions"><button className="icon-button" onClick={()=>setSelected(o)} aria-label={'Ver pedido '+o.id} title="Ver detalle"><ArrowUpRight size={17}/></button>{onDelete&&<button className="icon-button text-red-400 hover:text-red-300 hover:bg-red-950/60" onClick={()=>onDelete(o)} aria-label={'Eliminar pedido '+o.id} title="Eliminar pedido"><Trash2 size={16}/></button>}</div></TableCell></TableRow>)}</TableBody></Table>:<EmptyState title="Todavía no hay solicitudes" text="Los pedidos que preparen los visitantes aparecerán aquí."/>}
return <SidebarProvider className="admin-root"><Toaster richColors position="bottom-right"/><Sidebar className="admin-sidebar"><SidebarHeader className="admin-logo"><Logo/><p className="ceo-label">CONTROL CENTER · CEO</p></SidebarHeader><SidebarContent className="p-3"><SidebarMenu>{navigation.map(n=><SidebarMenuItem key={n.id}><SidebarMenuButton asChild isActive={section===n.id}><a href={'/admin'+(n.id?'/'+n.id:'')}><n.icon/><span>{n.name}</span></a></SidebarMenuButton></SidebarMenuItem>)}</SidebarMenu></SidebarContent><SidebarFooter className="p-4"><SidebarMenuButton onClick={async()=>{try{await api('auth/logout',{});location.href='/admin/login';}catch(e){toast.error((e as Error).message);}}}><LogOut/><span>Cerrar sesión</span></SidebarMenuButton></SidebarFooter></Sidebar><main className="admin-main"><header className="admin-top"><SidebarTrigger/><div><h1>{title}</h1><p>VOLTREX DIGITAL / Administración</p></div><div className="flex items-center gap-3">{section==='auditoria'&&<button type="button" className="px-3.5 py-2 bg-red-950/40 hover:bg-red-900/60 text-red-400 hover:text-red-300 border border-red-800/60 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer" onClick={()=>{if(!data.audit.length){toast.info('No hay actividad registrada para eliminar.');return;}setConfirmClearAudit(true);}} title="Eliminar historial de actividad"><Trash2 size={15}/><span>Eliminar Actividad</span></button>}<a className="text-link" href="/" target="_blank" rel="noopener noreferrer">Ver tienda <ArrowUpRight size={17}/></a></div></header>{error&&<div className="security-note" role="alert">{error}</div>}{data.security.mustChange&&section!=='seguridad'&&<div className="security-note">Tu primera acción: <a href="/admin/seguridad" className="text-link">cambia la contraseña temporal <ArrowUpRight size={14}/></a> para habilitar la administración.</div>}
{section===''&&<><div className="admin-intro"><p className="eyebrow">TODO BAJO TU CONTROL</p><h2>Bienvenido a tu centro de operaciones.</h2><p>Tu catálogo, tus pedidos y tu próxima gran idea.</p></div><div className="stats-grid">{[[String(data.products.filter(p=>p.status==='published').length),'Productos publicados','Incluye ejemplos visibles',Package],[String(newOrders.length),'Solicitudes nuevas','Sin contar pruebas',ShoppingBag],[String(sold.length),'Ventas confirmadas','Confirmadas por el CEO',CheckCircle2],[sol(sold.reduce((n,o)=>n+o.total,0)),'Total confirmado','Sobre los últimos 300 pedidos',Wallet]].map(([value,label,sub,C],i)=>{const I=C as typeof Package;return <article className="stat-box" key={i}><p>{label as string}<I/></p><strong>{value as string}</strong><small>{sub as string}</small></article>})}</div>{data.settings.demoMode&&<div className="security-note">La tienda está en modo demostración. Completa la configuración, activa la verificación en dos pasos y publica tus productos autorizados antes de habilitar pedidos reales.</div>}<section className="admin-panel"><div className="section-top"><h2>Últimas solicitudes</h2><a href="/admin/pedidos" className="text-link">Ver todas <ArrowUpRight size={16}/></a></div><OrdersTable orders={data.orders.slice(0,5)} onDelete={o=>setDeletingOrder(o)}/></section><div className="admin-toolbar flex items-center gap-2.5 flex-wrap"><a className="button primary" href="/admin/productos"><Plus size={17}/> Administrar productos</a><button type="button" className="button secondary" onClick={exportCatalog}><Download size={16}/> Exportar catálogo</button><label className={`button secondary cursor-pointer flex items-center gap-2 ${importing?'opacity-60 pointer-events-none':''}`} title="Importar copia de seguridad JSON">{importing?<Loader2 size={16} className="animate-spin text-purple-400"/>:<Upload size={16} className="text-cyan-400"/>}<span>{importing?'Importando...':'Importar catálogo'}</span><input type="file" accept=".json,application/json" className="hidden" onChange={handleImportCatalog} disabled={importing}/></label></div></>}
{section==='productos'&&<><div className="admin-toolbar"><div className="input-icon"><Search/><input className="admin-search" value={query} onChange={e=>setQuery(e.target.value)} aria-label="Buscar en productos" placeholder="Buscar por nombre o SKU"/></div><div className="flex items-center gap-2.5 flex-wrap"><Picker value={status} onChange={setStatus} label="Estado" options={[{value:'all',label:'Todos los estados'},{value:'published',label:'Publicados'},{value:'draft',label:'Borradores'},{value:'archived',label:'Archivados'}]}/>{data.products.length>0&&<button type="button" className="px-3.5 py-2.5 bg-red-950/40 hover:bg-red-900/60 text-red-400 hover:text-red-300 border border-red-800/60 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer" onClick={()=>setConfirmClearCatalog(true)} title="Eliminar catálogo completo"><Trash2 size={15}/><span>Eliminar Catálogo</span></button>}<button className="button primary" onClick={newProduct}><Plus size={17}/> Nuevo producto</button></div></div><section className="admin-panel">{ps.length?<Table className="admin-table"><TableHeader><TableRow><TableHead>Producto</TableHead><TableHead>Precio</TableHead><TableHead>Stock</TableHead><TableHead>Estado</TableHead><TableHead>Acciones</TableHead></TableRow></TableHeader><TableBody>{ps.map(p=><TableRow key={p.id}><TableCell><div className="table-product"><span className="mini-art" style={{color:p.color}}><Icon name={p.icon} size={22}/></span><div><b>{p.name}</b><small>{p.id}{p.demo?' · EJEMPLO':''}</small></div></div></TableCell><TableCell>{sol(p.price)}</TableCell><TableCell>{p.stock}</TableCell><TableCell><span className={'status-tag '+p.status}>{statuses[p.status]}</span></TableCell><TableCell><div className="table-actions"><button className="icon-button text-purple-400 hover:text-purple-300 hover:bg-purple-950/60" onClick={()=>{setViewingDetailsProduct(p);setDetailsModalTab('detalles');}} aria-label={'Ver detalle de '+p.name} title="Ver detalle y pop-up"><Eye size={16}/></button><button className="icon-button" onClick={()=>setEditing(p)} aria-label={'Editar '+p.name} title="Editar detalles"><Pencil size={16}/></button><button className="icon-button" onClick={()=>setArchive(p)} aria-label={(p.status==='archived'?'Restaurar ':'Archivar ')+p.name} title={p.status==='archived'?'Restaurar producto':'Archivar producto'}>{p.status==='archived'?<RotateCcw size={16}/>:<Archive size={16}/>}</button>{p.status==='published'&&<a href={'/producto/'+p.slug} className="icon-button" aria-label={'Ver '+p.name} title="Ver en tienda" target="_blank" rel="noopener noreferrer"><ArrowUpRight size={16}/></a>}<button className="icon-button text-red-400 hover:text-red-300 hover:bg-red-950/60" onClick={()=>setDeletingProduct(p)} aria-label={'Eliminar '+p.name} title="Eliminar producto definitivamente"><Trash2 size={16}/></button></div></TableCell></TableRow>)}</TableBody></Table>:<EmptyState title="No hay productos" text="Crea un producto o cambia los filtros."/>}</section><div className="flex items-center gap-3 mt-4 flex-wrap"><button type="button" className="button secondary" onClick={exportCatalog}><Download size={16}/> Exportar catálogo JSON</button><label className={`button secondary cursor-pointer flex items-center gap-2 ${importing?'opacity-60 pointer-events-none':''}`} title="Seleccionar copia de seguridad JSON para restaurar productos">{importing?<Loader2 size={16} className="animate-spin text-purple-400"/>:<Upload size={16} className="text-cyan-400"/>}<span>{importing?'Importando catálogo...':'Importar catálogo JSON'}</span><input type="file" accept=".json,application/json" className="hidden" onChange={handleImportCatalog} disabled={importing}/></label></div></>}
{section==='proveedores'&&<ProvidersPanel providers={providers} onNew={()=>{setEditingProvider(null);setProviderModalOpen(true);}} onEdit={(p)=>{setEditingProvider(p);setProviderModalOpen(true);}} onDelete={(p)=>setDeletingProvider(p)} onClearAll={()=>setConfirmClearProviders(true)} onReset={resetProviders}/>}
{section==='pedidos'&&<><div className="admin-toolbar"><div className="input-icon"><Search/><input className="admin-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar pedido o cliente" aria-label="Buscar pedidos"/></div><div className="flex items-center gap-2.5 flex-wrap"><button type="button" className="px-3.5 py-2.5 bg-red-950/40 hover:bg-red-900/60 text-red-400 hover:text-red-300 border border-red-800/60 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer" onClick={()=>{if(!data.orders.length){toast.info('No hay pedidos registrados para eliminar.');return;}setConfirmClearOrders(true);}} title="Eliminar todas las solicitudes"><Trash2 size={15}/><span>Eliminar Pedidos</span></button><Picker value={status} onChange={setStatus} label="Estado del pedido" options={[{value:'all',label:'Todos los estados'},...['new','pending','completed','cancelled'].map(value=>({value,label:statuses[value]}))]}/></div></div><section className="admin-panel"><OrdersTable orders={os} onDelete={o=>setDeletingOrder(o)}/></section></>}
{section==='categorias'&&<CategoriesPanel settings={data.settings} products={data.products} onSaved={refresh}/>}
{section==='apariencia'&&<SettingsEditor key={section} section={section} initial={data.settings} onSaved={refresh}/>}
{section==='configuracion'&&<SettingsEditor key={section} section={section} initial={data.settings} onSaved={refresh}/>}
{section==='promociones'&&<CouponsEditor initial={data.coupons} onSaved={refresh}/>}
{section==='seguridad'&&<SecurityPanel security={data.security} onSaved={refresh}/>}
{section==='suscriptores'&&<section className="admin-panel"><h2>Novedades por correo</h2><p>Personas que dieron su consentimiento. Esta web recoge suscripciones; el envío de campañas se gestiona aparte.</p>{data.subscribers.length?<Table className="admin-table"><TableHeader><TableRow><TableHead>Correo</TableHead><TableHead>Alta</TableHead><TableHead>Gestionar</TableHead></TableRow></TableHeader><TableBody>{data.subscribers.map(x=><TableRow key={x.email}><TableCell>{x.email}</TableCell><TableCell>{new Date(x.created_at).toLocaleDateString('es-PE')}</TableCell><TableCell><Unsubscribe email={x.email} onSaved={refresh}/></TableCell></TableRow>)}</TableBody></Table>:<EmptyState title="Aún no hay suscriptores" text="Las suscripciones del formulario de novedades aparecerán aquí."/>}</section>}
{section==='auditoria'&&<section className="admin-panel"><h2>Actividad de la tienda</h2><div className="audit-list">{data.audit.map(x=><div className="audit-item" key={x.id}><div><b>{x.action.replaceAll('_',' ')}</b><small>{x.target}</small></div><time>{new Date(x.created_at).toLocaleString('es-PE')}</time></div>)}</div>{!data.audit.length&&<EmptyState title="Sin actividad registrada" text="Aquí se registrarán los cambios de administración."/>}</section>}
</main><Dialog open={!!editing} onOpenChange={v=>{if(!v)setEditing(null);}}><DialogContent className="admin-product-dialog" showCloseButton={false}><DialogTitle className="sr-only">{editing?.id?'Editar Producto':'Crear Nuevo Producto en Catálogo'}</DialogTitle><DialogDescription className="sr-only">Configura precios, stock, categoría y especificaciones con vista previa en vivo</DialogDescription>{editing&&<ProductEditor product={editing} settings={data.settings} providers={providers} onClose={()=>setEditing(null)} onSaved={async()=>{setEditing(null);await refresh();}}/>}</DialogContent></Dialog>
<Dialog open={providerModalOpen} onOpenChange={setProviderModalOpen}><DialogContent className="admin-provider-dialog" showCloseButton={false}><DialogTitle className="sr-only">{editingProvider?'Editar Datos del Proveedor':'Registrar Nuevo Proveedor'}</DialogTitle><DialogDescription className="sr-only">Actualiza nombre, canales de contacto y métricas de ventas</DialogDescription><ProviderEditorModal provider={editingProvider} onClose={()=>setProviderModalOpen(false)} onSave={(savedProv)=>{if(editingProvider){const updated=providers.map(p=>p.id===savedProv.id?savedProv:p);saveProvidersList(updated);toast.success(`Proveedor "${savedProv.name}" actualizado con éxito`);}else{const updated=[...providers,savedProv];saveProvidersList(updated);toast.success(`Proveedor "${savedProv.name}" registrado con éxito`);}setProviderModalOpen(false);}}/></DialogContent></Dialog>
<AlertDialog open={!!deletingProvider} onOpenChange={v=>{if(!v)setDeletingProvider(null);}}><AlertDialogContent className="admin-alert"><AlertDialogHeader><AlertDialogTitle>¿Eliminar proveedor?</AlertDialogTitle><AlertDialogDescription>¿Estás seguro de eliminar el proveedor "{deletingProvider?.name}"? Esta acción no se puede deshacer.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={()=>{if(!deletingProvider)return;if(providers.length<=1){toast.error('No puedes eliminar el único proveedor existente.');setDeletingProvider(null);return;}const updated=providers.filter(p=>p.id!==deletingProvider.id);saveProvidersList(updated);toast.info(`Proveedor "${deletingProvider.name}" eliminado`);setDeletingProvider(null);}}>Eliminar</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
<AlertDialog open={!!deletingProduct} onOpenChange={v=>{if(!v)setDeletingProduct(null);}}><AlertDialogContent className="admin-alert"><AlertDialogHeader><AlertDialogTitle>¿Eliminar producto definitivamente?</AlertDialogTitle><AlertDialogDescription>¿Estás seguro de eliminar el producto "{deletingProduct?.name}"? Esta acción no se puede deshacer y borrará el producto del catálogo.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction disabled={busy} className="bg-red-600 hover:bg-red-700 text-white font-bold" onClick={e=>{e.preventDefault();deleteSingleProduct();}}>Eliminar</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
<AlertDialog open={confirmClearCatalog} onOpenChange={setConfirmClearCatalog}><AlertDialogContent className="admin-alert"><AlertDialogHeader><AlertDialogTitle>⚠️ ¿Eliminar catálogo completo?</AlertDialogTitle><AlertDialogDescription>¿Estás seguro de ELIMINAR TODOS los productos del catálogo ({data.products.length} productos)? Esta acción no se puede deshacer.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction disabled={busy} className="bg-red-600 hover:bg-red-700 text-white font-bold" onClick={e=>{e.preventDefault();clearEntireCatalog();}}>Sí, eliminar todo</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
<AlertDialog open={confirmClearProviders} onOpenChange={setConfirmClearProviders}><AlertDialogContent className="admin-alert"><AlertDialogHeader><AlertDialogTitle>⚠️ ¿Eliminar todos los proveedores?</AlertDialogTitle><AlertDialogDescription>¿Estás seguro de eliminar los {providers.length} proveedores registrados? Podrás restablecer la lista inicial en cualquier momento.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction className="bg-red-600 hover:bg-red-700 text-white font-bold" onClick={clearAllProviders}>Sí, eliminar todos</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
<AlertDialog open={confirmClearOrders} onOpenChange={setConfirmClearOrders}><AlertDialogContent className="admin-alert"><AlertDialogHeader><AlertDialogTitle>⚠️ ¿Eliminar todos los pedidos?</AlertDialogTitle><AlertDialogDescription>¿Estás seguro de ELIMINAR TODAS las solicitudes de pedidos ({data.orders.length} pedidos)? Esta acción no se puede deshacer.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction disabled={busy} className="bg-red-600 hover:bg-red-700 text-white font-bold" onClick={e=>{e.preventDefault();clearAllOrders();}}>Sí, eliminar pedidos</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
<AlertDialog open={!!deletingOrder} onOpenChange={v=>{if(!v)setDeletingOrder(null);}}><AlertDialogContent className="admin-alert"><AlertDialogHeader><AlertDialogTitle>¿Eliminar pedido definitivamente?</AlertDialogTitle><AlertDialogDescription>¿Estás seguro de eliminar el pedido "{deletingOrder?.id}" de {deletingOrder?.name}? Esta acción no se puede deshacer.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction disabled={busy} className="bg-red-600 hover:bg-red-700 text-white font-bold" onClick={e=>{e.preventDefault();deleteSingleOrder();}}>Eliminar</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
<AlertDialog open={confirmClearAudit} onOpenChange={setConfirmClearAudit}><AlertDialogContent className="admin-alert"><AlertDialogHeader><AlertDialogTitle>⚠️ ¿Eliminar registro de actividad?</AlertDialogTitle><AlertDialogDescription>¿Estás seguro de vaciar el historial de auditoría ({data.audit.length} registros)? Esta acción no se puede deshacer.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction disabled={busy} className="bg-red-600 hover:bg-red-700 text-white font-bold" onClick={e=>{e.preventDefault();clearAllAudit();}}>Sí, eliminar actividad</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
<AlertDialog open={!!archive} onOpenChange={v=>{if(!v)setArchive(null);}}><AlertDialogContent className="admin-alert"><AlertDialogHeader><AlertDialogTitle>{archive?.status==='archived'?'¿Restaurar como borrador?':'¿Archivar este producto?'}</AlertDialogTitle><AlertDialogDescription>{archive?.name}. {archive?.status==='archived'?'Podrás revisarlo antes de volver a publicarlo.':'Dejará de aparecer en la tienda. Podrás restaurarlo desde Archivados.'}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction disabled={busy} onClick={e=>{e.preventDefault();saveArchive();}}>{archive?.status==='archived'?'Restaurar':'Archivar'}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
<Dialog open={!!selected} onOpenChange={v=>{if(!v)setSelected(null);}}><DialogContent className="admin-dialog"><DialogHeader><DialogTitle>Detalle de solicitud</DialogTitle><DialogDescription>{selected?.id}</DialogDescription></DialogHeader>{selected&&<OrderDetail order={selected} onSaved={async()=>{setSelected(null);await refresh();}}/>}</DialogContent></Dialog>
<Dialog open={!!viewingDetailsProduct} onOpenChange={v=>{if(!v)setViewingDetailsProduct(null);}}><DialogContent className="p-0 border-0 bg-transparent max-w-lg shadow-none flex items-center justify-center overflow-visible" showCloseButton={false}><DialogTitle className="sr-only">Detalle del Producto</DialogTitle><DialogDescription className="sr-only">Información registrada en detalles, requisitos y términos</DialogDescription>{viewingDetailsProduct&&<AdminProductDetailsModal product={viewingDetailsProduct} settings={data.settings} initialTab={detailsModalTab} onClose={()=>setViewingDetailsProduct(null)} onEdit={()=>{const prod=viewingDetailsProduct;setViewingDetailsProduct(null);setEditing(prod);}} onNew={()=>{setViewingDetailsProduct(null);newProduct();}}/>}</DialogContent></Dialog>
</SidebarProvider>;
}

function AdminProductDetailsModal({
  product,
  settings,
  initialTab = 'detalles',
  onClose,
  onEdit,
  onNew,
}: {
  product: Product;
  settings: Settings;
  initialTab?: 'detalles' | 'requisitos' | 'terminos';
  onClose: () => void;
  onEdit: () => void;
  onNew: () => void;
}) {
  const [tab, setTab] = useState<'detalles' | 'requisitos' | 'terminos'>(initialTab);
  const [currency, setCurrency] = useState<'USD' | 'PEN'>('USD');

  const detailLines = (product.features && product.features.length > 0)
    ? product.features.filter(Boolean)
    : (product.description ? [product.description] : ['Acceso completo autorizado', 'Garantía de reposición', 'Soporte prioritario']);

  const deliveryLines = product.delivery
    ? product.delivery.split('\n').filter(Boolean)
    : ['Entrega digital rápida a coordinar por WhatsApp.', 'Verificar datos proporcionados antes de la activación.'];

  const warrantyLines = product.warranty
    ? product.warranty.split('\n').filter(Boolean)
    : ['Garantía completa durante el periodo contratado.', 'Soporte prioritario para solución de incidencias.'];

  const waNumber = (settings.whatsapp || '51935245236').replace(/[^0-9]/g, '');
  const waUrl = whatsappLink(waNumber, `Hola VOLTREX DIGITAL, deseo comprar ${product.name} (${displayPrice(product.price, currency, settings)}).`) || '#';

  return (
    <div className="relative w-full max-w-lg rounded-2xl bg-[#0c101c] border border-slate-700/90 shadow-[0_25px_60px_rgba(0,0,0,0.95)] p-5 sm:p-6 text-left animate-in zoom-in-95 duration-200 overflow-hidden select-none">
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
          onClick={() => setTab('detalles')}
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
          onClick={() => setTab('requisitos')}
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
          onClick={() => setTab('terminos')}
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
      <div className="bg-[#131929] border border-slate-800/90 rounded-xl p-4 sm:p-5 max-h-[240px] overflow-y-auto space-y-2.5">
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
            {deliveryLines.map((line, idx) => (
              <div key={idx} className="flex items-start gap-2.5">
                <span className="leading-relaxed">{line}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'terminos' && (
          <div className="space-y-2.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
            {warrantyLines.map((line, idx) => (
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
            {displayPrice(product.price, currency, settings)}
          </span>
          <span className="text-[11px] text-slate-400 font-medium">
            / {product.duration ? product.duration.split(' ')[0] : '30'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={Number(product.stock) <= 0}
            onClick={() => {
              toast.success(`Producto "${product.name}" probado para añadir al carrito (${displayPrice(product.price, currency, settings)})`);
            }}
            className="py-2 px-3 rounded-xl border-2 border-indigo-500/70 bg-indigo-950/50 hover:bg-indigo-900/70 active:scale-95 text-indigo-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-indigo-950/40 cursor-pointer disabled:opacity-50"
          >
            <ShoppingCart size={13} className="text-indigo-300 shrink-0" />
            <span>{Number(product.stock) > 0 ? 'Añadir' : 'Agotado'}</span>
          </button>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="py-2 px-3 rounded-xl border-2 border-purple-500/70 bg-purple-950/50 hover:bg-purple-900/70 active:scale-95 text-purple-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-purple-950/40 cursor-pointer text-center"
          >
            <span>WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Admin Action Bar (Editar, Nuevo/Agregar, Moneda) */}
      <div className="mt-3 pt-3 border-t border-slate-800/70 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1 bg-slate-900/90 border border-slate-800 rounded-lg p-1 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setCurrency('USD')}
            className={`px-2 py-0.5 rounded transition-all cursor-pointer ${
              currency === 'USD' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            USD ($)
          </button>
          <button
            type="button"
            onClick={() => setCurrency('PEN')}
            className={`px-2 py-0.5 rounded transition-all cursor-pointer ${
              currency === 'PEN' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            PEN (S/)
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onEdit}
            className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            title="Editar este producto en el panel"
          >
            <Pencil size={13} />
            <span>Editar</span>
          </button>
          <button
            type="button"
            onClick={onNew}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
            title="Crear un nuevo producto en el catálogo"
          >
            <Plus size={13} />
            <span>+ Agregar</span>
          </button>
          {product.status === 'published' && (
            <a
              href={'/producto/' + product.slug}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-bold flex items-center justify-center transition-all"
              title="Ver en la tienda en vivo"
            >
              <ArrowUpRight size={14} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
function Login(){const [username,setUsername]=useState(''),[password,setPassword]=useState(''),[otp,setOtp]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');return <main className="login-page"><section className="login-art"><img src="/images/zentrix-hero.png" alt=""/><Logo/><div><p className="eyebrow">VOLTREX CONTROL CENTER</p><h1>Tu visión.<br/><em>Tu control.</em></h1><p>Todo lo que necesitas para administrar tu universo digital, en un solo lugar.</p></div></section><div className="login-form-wrap"><form className="login-form" onSubmit={async e=>{e.preventDefault();setBusy(true);setError('');try{const r=await api<{mustChange:boolean}>('auth/login',{username,password,otp});location.href=r.mustChange?'/admin/seguridad':'/admin';}catch(e){setError((e as Error).message);}finally{setBusy(false);}}}><LockKeyhole/><p className="eyebrow">ACCESO PRIVADO</p><h2>Bienvenido, CEO.</h2><p>Inicia sesión para administrar VOLTREX DIGITAL.</p><label>Usuario CEO<input required autoComplete="username" value={username} onChange={e=>setUsername(e.target.value)} placeholder="Tu usuario" maxLength={100}/></label><label>Contraseña<input required autoComplete="current-password" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Tu contraseña" maxLength={200}/></label><label>Código de dos pasos, si está activado<input inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,''))} placeholder="000000" maxLength={6}/></label>{error&&<p className="error-text" role="alert">{error}</p>}<button className="button primary full" disabled={busy}>{busy?<Loader2 className="spin" size={19}/>:<LockKeyhole size={17}/>} Entrar al panel</button><a href="/" className="text-link">Volver a la tienda <ArrowUpRight size={16}/></a></form></div></main>}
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
  const [formDetailTab, setFormDetailTab] = useState<'detalles' | 'requisitos' | 'terminos'>('detalles');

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

  const [previewCurrency, setPreviewCurrency] = useState<'USD' | 'PEN'>('USD');
  const [previewView, setPreviewView] = useState<'card' | 'modal'>('card');
  const [modalTab, setModalTab] = useState<'detalles' | 'requisitos' | 'terminos'>('detalles');
  const [isFav, setIsFav] = useState(false);

  const currentCategoryName = settings.categories.find(c => c.id === p.category)?.name || p.category || 'Streaming y entretenimiento';
  const coverImage = p.gallery[0] || '';
  const catShort = (currentCategoryName.slice(0, 2) || 'ZX').toUpperCase();

  const regNum = Number(regularPrice) || 0;
  const offNum = offerPrice.trim() !== '' ? Number(offerPrice) : 0;
  const hasDiscount = offNum > 0 && offNum < regNum;
  const effectivePrice = hasDiscount ? offNum : regNum;
  const effectiveOriginalPrice = hasDiscount ? regNum : 0;

  const money = (val: number) => displayPrice(val, previewCurrency, settings);
  const renewablePrice = money(hasDiscount ? effectiveOriginalPrice : Number((effectivePrice * 1.15).toFixed(2)));

  const featuresList = (p.features || []).map(f => f.trim()).filter(Boolean);
  const deliveryLines = (deliveryText || p.delivery || '').split('\n').map(s => s.trim()).filter(Boolean);
  const deliveryFirstLine = deliveryLines[0] || 'Entrega digital a coordinar';
  const warrantyLines = (warrantyText || p.warranty || '').split('\n').map(s => s.trim()).filter(Boolean);
  const warrantyFirstLine = warrantyLines[0] || 'Garantía completa del periodo';

  const hasOffer = hasDiscount || (p.badge || '').toLowerCase().includes('promo') || (p.badge || '').toLowerCase().includes('oferta') || (p.badge || '').toLowerCase().includes('off');
  const badgeText = p.badge ? p.badge.toUpperCase() : (hasOffer ? 'OFERTA' : 'DISPONIBLE');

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

      if (!p.name.trim()) {
        const msg = 'Ingresa un nombre para el producto o servicio.';
        setError(msg);
        toast.error(msg);
        setBusy(false);
        return;
      }

      await api('admin/products', payload);
      toast.success(p.status === 'published' ? 'Producto publicado en catálogo' : 'Borrador guardado');
      onSaved();
    } catch (err) {
      const msg = (err as Error).message || 'No se pudo guardar el producto.';
      setError(msg);
      toast.error(msg);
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
            {/* Nombre del Producto & Subtítulo */}
            <div className="apm-row-2">
              <div className="apm-field-group">
                <label className="apm-label">
                  Nombre del Producto / Servicio <span className="req">*</span>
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

              <div className="apm-field-group">
                <label className="apm-label">
                  Subtítulo Destacado (Texto púrpura)
                </label>
                <input
                  type="text"
                  className="apm-input"
                  placeholder="Ej. Cuenta completa y garantizada"
                  value={p.subtitle || ''}
                  onChange={e => set('subtitle', e.target.value)}
                />
              </div>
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

            {/* ================= PANEL DE LOS 3 DETALLES (IDÉNTICO AL MODAL DE LA IMAGEN) ================= */}
            <div className="apm-panel-card apm-3tabs-editor border-purple-500/30 bg-[#0c101c]/90">
              {/* Encabezado del Pop-up Modal */}
              <div className="flex items-start justify-between gap-3 mb-1.5">
                <div>
                  <span className="text-purple-400 font-extrabold text-[11px] tracking-widest uppercase">
                    {formDetailTab === 'detalles'
                      ? 'DETALLES'
                      : formDetailTab === 'requisitos'
                      ? 'REQUISITOS'
                      : 'TÉRMINOS Y CONDICIONES'}
                  </span>
                </div>
                <span className="text-[10px] text-purple-300 font-bold px-2 py-0.5 rounded-md bg-purple-950/60 border border-purple-500/40">
                  Pop-up Modal
                </span>
              </div>

              {/* Subtítulo idéntico a la Imagen 1 */}
              <p className="text-xs text-slate-400 mb-3 leading-relaxed">
                {formDetailTab === 'detalles'
                  ? 'Información registrada en Detalles Adicionales para este producto.'
                  : formDetailTab === 'requisitos'
                  ? 'Información registrada en Requerimientos para este producto.'
                  : 'Información registrada en Términos y Condiciones para este producto.'}
              </p>

              {/* 3 Tabs exactamente iguales a la Captura 1 */}
              <div className="flex items-center gap-1.5 p-1 bg-slate-900/90 border border-slate-800 rounded-xl mb-3.5">
                <button
                  type="button"
                  onClick={() => setFormDetailTab('detalles')}
                  className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    formDetailTab === 'detalles'
                      ? 'bg-purple-600 text-white shadow-md shadow-purple-900/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Search size={13} />
                  <span>Detalles</span>
                  {p.features && p.features.filter(Boolean).length > 0 && (
                    <span className="ml-1 px-1.5 py-0.2 rounded-full text-[9px] bg-purple-950/80 border border-purple-400/40 text-purple-200">
                      {p.features.filter(Boolean).length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setFormDetailTab('requisitos')}
                  className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    formDetailTab === 'requisitos'
                      ? 'bg-purple-600 text-white shadow-md shadow-purple-900/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Bot size={13} />
                  <span>Requisitos</span>
                  {deliveryText.trim().length > 0 && (
                    <span className="ml-1 px-1.5 py-0.2 rounded-full text-[9px] bg-purple-950/80 border border-purple-400/40 text-purple-200">
                      {deliveryText.split('\n').filter(Boolean).length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setFormDetailTab('terminos')}
                  className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    formDetailTab === 'terminos'
                      ? 'bg-purple-600 text-white shadow-md shadow-purple-900/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <FileText size={13} />
                  <span>Términos</span>
                  {warrantyText.trim().length > 0 && (
                    <span className="ml-1 px-1.5 py-0.2 rounded-full text-[9px] bg-purple-950/80 border border-purple-400/40 text-purple-200">
                      {warrantyText.split('\n').filter(Boolean).length}
                    </span>
                  )}
                </button>
              </div>

              {/* Editor de contenido según pestaña activa */}
              {formDetailTab === 'detalles' && (
                <div className="space-y-2 animate-in fade-in-50 duration-150">
                  <div className="flex items-center justify-between">
                    <label className="apm-label text-purple-300 font-semibold mb-0">
                      Detalles y Beneficios (1 por línea)
                    </label>
                    <span className="text-[10px] text-slate-400">Cada línea es un elemento en el modal</span>
                  </div>
                  <textarea
                    className="apm-textarea font-mono text-xs"
                    rows={4}
                    placeholder={'Acceso completo autorizado\nGarantía de reposición\nSoporte prioritario'}
                    value={p.features.join('\n')}
                    onChange={e => set('features', e.target.value.split('\n'))}
                  />

                  {/* Vista Previa en Vivo de las líneas del Modal */}
                  <div className="p-3 rounded-xl bg-[#131929] border border-slate-800/90 space-y-1.5 text-xs text-slate-200">
                    <span className="text-[10px] font-bold text-purple-300/80 uppercase tracking-wider block mb-1">
                      Vista en Pop-up Modal:
                    </span>
                    {(p.features.filter(Boolean).length ? p.features.filter(Boolean) : ['Acceso completo autorizado', 'Garantía de reposición', 'Soporte prioritario']).map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="size-1.5 rounded-full bg-purple-400 shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {formDetailTab === 'requisitos' && (
                <div className="space-y-2 animate-in fade-in-50 duration-150">
                  <div className="flex items-center justify-between">
                    <label className="apm-label text-purple-300 font-semibold mb-0">
                      Requisitos e instrucciones de entrega (1 por línea)
                    </label>
                    <span className="text-[10px] text-slate-400">Instrucciones previas a la entrega</span>
                  </div>
                  <textarea
                    className="apm-textarea font-mono text-xs"
                    rows={4}
                    placeholder={'Ninguno\nVerificar datos proporcionados antes de la activación\nEntrega coordinada por WhatsApp'}
                    value={deliveryText}
                    onChange={e => {
                      setDeliveryText(e.target.value);
                      set('delivery', e.target.value);
                    }}
                  />

                  {/* Vista Previa en Vivo de las líneas del Modal */}
                  <div className="p-3 rounded-xl bg-[#131929] border border-slate-800/90 space-y-1.5 text-xs text-slate-200">
                    <span className="text-[10px] font-bold text-rose-300/80 uppercase tracking-wider block mb-1">
                      Vista en Pop-up Modal:
                    </span>
                    {(deliveryText.split('\n').filter(Boolean).length ? deliveryText.split('\n').filter(Boolean) : ['Ninguno', 'Verificar datos proporcionados antes de la activación']).map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="text-emerald-400 text-xs shrink-0">✅</span>
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {formDetailTab === 'terminos' && (
                <div className="space-y-2 animate-in fade-in-50 duration-150">
                  <div className="flex items-center justify-between">
                    <label className="apm-label text-purple-300 font-semibold mb-0">
                      Términos de servicio y condiciones (1 por línea)
                    </label>
                    <span className="text-[10px] text-slate-400">Condiciones y políticas del producto</span>
                  </div>
                  <textarea
                    className="apm-textarea font-mono text-xs"
                    rows={4}
                    placeholder={'Acceso válido únicamente para 1 dispositivo.\nProhibido cambiar el plan o modificar la cuenta.\nGarantía completa del periodo.'}
                    value={warrantyText}
                    onChange={e => {
                      setWarrantyText(e.target.value);
                      set('warranty', e.target.value);
                    }}
                  />

                  {/* Vista Previa en Vivo de las líneas del Modal */}
                  <div className="p-3 rounded-xl bg-[#131929] border border-slate-800/90 space-y-1.5 text-xs text-slate-200">
                    <span className="text-[10px] font-bold text-indigo-300/80 uppercase tracking-wider block mb-1">
                      Vista en Pop-up Modal:
                    </span>
                    {(warrantyText.split('\n').filter(Boolean).length ? warrantyText.split('\n').filter(Boolean) : ['Acceso válido únicamente para 1 dispositivo.', 'Prohibido cambiar el plan o modificar la cuenta.', 'Garantía completa del periodo.']).map((item, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <span className="size-1.5 rounded-full bg-indigo-400 shrink-0 mt-1.5" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Nota de diseño importante */}
              <div className="mt-3 p-2.5 rounded-xl bg-purple-950/30 border border-purple-500/30 flex items-start gap-2 text-[11px] text-purple-200/90 leading-relaxed">
                <span className="text-sm shrink-0">🛡️</span>
                <span>
                  <strong>Aviso Importante:</strong> Estos 3 detalles (Detalles, Requisitos y Términos) se visualizan <strong>únicamente</strong> dentro del Pop-up Modal al presionar 🔍, 🤖 o 📄 y <strong>NO</strong> se mostrarán en las insignias de la tarjeta del catálogo.
                </span>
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

              <div className="apm-suggested-label" style={{ marginTop: 14 }}>
                ÍCONO DEL PRODUCTO (SI NO TIENE IMAGEN):
              </div>
              <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                {[
                  { id: 'sparkles', label: 'Brillo' },
                  { id: 'play', label: 'Play' },
                  { id: 'gamepad-2', label: 'Gaming' },
                  { id: 'zap', label: 'Rayo' },
                  { id: 'shield-check', label: 'Seguridad' },
                  { id: 'package', label: 'Pack' },
                  { id: 'code', label: 'Código' },
                  { id: 'graduation-cap', label: 'Curso' },
                  { id: 'rocket', label: 'Rocket' },
                ].map(ic => (
                  <button
                    key={ic.id}
                    type="button"
                    onClick={() => set('icon', ic.id)}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                      (p.icon || 'sparkles') === ic.id
                        ? 'bg-blue-600 border-blue-400 text-white shadow-sm'
                        : 'bg-slate-900/90 border-slate-700/80 text-slate-300 hover:text-white hover:bg-slate-800'
                    }`}
                  >
                    <Icon name={ic.id} size={13} />
                    <span>{ic.label}</span>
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

              {/* Canal de Soporte */}
              <div className="apm-field-group">
                <label className="apm-label">Canal de Soporte Directo</label>
                <input
                  type="text"
                  className="apm-input"
                  placeholder="Soporte 24/7 WhatsApp"
                  value={supportChannel}
                  onChange={e => setSupportChannel(e.target.value)}
                />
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

            {/* Card 2: VISTA PREVIA EN VIVO (CATÁLOGO & MODAL DETALLES) */}
            <div className="apm-preview-box">
              <div className="apm-preview-header">
                <div className="apm-preview-title">
                  <Eye size={14} className="text-blue-400" />
                  <span>VISTA PREVIA EN VIVO</span>
                </div>
                <div className="flex items-center gap-2 flex-wrap justify-end">
                  {/* Selector de Modo: Tarjeta vs Modal Detalles */}
                  <div className="flex items-center bg-slate-900 border border-slate-700/80 rounded-lg p-0.5 text-[10px] font-bold">
                    <button
                      type="button"
                      onClick={() => setPreviewView('card')}
                      className={`px-2.5 py-0.5 rounded transition-all cursor-pointer flex items-center gap-1 ${
                        previewView === 'card'
                          ? 'bg-amber-500 text-slate-950 shadow-xs'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                      title="Vista Tarjeta del Catálogo"
                    >
                      <span>🎴 Tarjeta</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewView('modal')}
                      className={`px-2.5 py-0.5 rounded transition-all cursor-pointer flex items-center gap-1 ${
                        previewView === 'modal'
                          ? 'bg-purple-600 text-white shadow-xs'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                      title="Vista Modal Pop-up de Detalles"
                    >
                      <span>📋 Modal Detalles</span>
                    </button>
                  </div>

                  {/* Moneda: USD vs PEN */}
                  <div className="flex items-center bg-slate-900 border border-slate-700/80 rounded-lg p-0.5 text-[10px] font-bold">
                    <button
                      type="button"
                      onClick={() => setPreviewCurrency('USD')}
                      className={`px-1.5 py-0.5 rounded transition-all cursor-pointer ${
                        previewCurrency === 'USD'
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                      title="Ver vista previa en Dólares (USD)"
                    >
                      USD ($)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewCurrency('PEN')}
                      className={`px-1.5 py-0.5 rounded transition-all cursor-pointer ${
                        previewCurrency === 'PEN'
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                      title="Ver vista previa en Soles (PEN)"
                    >
                      PEN (S/)
                    </button>
                  </div>

                  <span className="apm-preview-pill">En vivo</span>
                </div>
              </div>

              {previewView === 'card' ? (
                /* Exact Storefront Product Card (Fiel al Marketplace) */
                <article className="relative w-full rounded-[26px] bg-[#0b0f19] border border-amber-500/35 hover:border-amber-400/90 p-3.5 flex flex-col justify-between shadow-[0_8px_30px_rgb(0,0,0,0.6)] hover:shadow-[0_0_25px_rgba(245,158,11,0.25)] transition-all duration-300 group overflow-hidden select-none animate-in fade-in duration-200">
                  <div>
                    {/* Top Badges Bar: Category Glowing Pill + Stock Count Pill */}
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-950/40 border border-amber-400/80 text-amber-300 font-extrabold text-[11px] tracking-wider uppercase shadow-[0_0_12px_rgba(251,191,36,0.3)]">
                        <span className="size-4 rounded-full bg-amber-400 text-slate-950 font-black flex items-center justify-center text-[9px]">
                          {catShort}
                        </span>
                        <span className="truncate max-w-[130px]">{currentCategoryName}</span>
                      </div>

                      {Number(p.stock) > 0 ? (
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
                        onClick={() => setIsFav(!isFav)}
                        className={`absolute top-2.5 right-2.5 size-7 rounded-full border flex items-center justify-center transition-all shadow-md z-30 cursor-pointer ${
                          isFav
                            ? 'bg-rose-950/80 border-rose-500/80 text-rose-400'
                            : 'bg-slate-950/80 border-white/20 text-slate-300 hover:text-white hover:bg-slate-900'
                        }`}
                        title={isFav ? 'Quitar de favoritos (Vista previa)' : 'Agregar a favoritos (Vista previa)'}
                        aria-label={'Favorito ' + (p.name || 'producto')}
                      >
                        <Heart size={12} fill={isFav ? 'currentColor' : 'none'} />
                      </button>

                      {/* Product Image / Art */}
                      <div className="w-full h-full flex items-center justify-center">
                        {coverImage ? (
                          <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-b from-slate-900 to-slate-950">
                            <img
                              src={coverImage}
                              alt={p.name || 'Portada'}
                              loading="lazy"
                              className="w-full h-full object-contain p-3 pt-6 group-hover:scale-105 transition-transform duration-300"
                              onError={(e) => {
                                (e.currentTarget as HTMLElement).style.display = 'none';
                              }}
                            />
                          </div>
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center p-3 pt-6 bg-gradient-to-tr from-slate-950 via-slate-900 to-slate-800 text-center">
                            <span className="size-14 rounded-2xl bg-white/10 border border-white/20 text-white flex items-center justify-center mb-1 shadow-inner">
                              <Icon name={p.icon || 'sparkles'} size={32} />
                            </span>
                            <span className="text-xs font-bold text-white line-clamp-1">{p.name || 'Producto'}</span>
                          </div>
                        )}
                      </div>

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
                        {currentCategoryName}
                      </span>
                    </div>

                    {/* Product Title */}
                    <div
                      onClick={() => { setModalTab('detalles'); setPreviewView('modal'); }}
                      className="block text-center font-bold text-white text-sm sm:text-base leading-snug mt-1 line-clamp-2 hover:text-amber-300 transition-colors cursor-pointer"
                      title="Clic para ver Pop-up de detalles"
                    >
                      {p.name || 'Nombre del Producto / Servicio'}
                    </div>

                    {/* Highlight Subtitle */}
                    <div className="text-center text-xs font-extrabold text-purple-400 mt-1">
                      {p.subtitle || 'Cuenta completa y garantizada'}
                    </div>

                    {/* Description Snippet (Limpia, sin volcar los 3 detalles del modal) */}
                    <p className="text-[11px] text-slate-400 text-center line-clamp-2 mt-1.5 leading-relaxed px-1">
                      {p.description || 'Producto digital con activación rápida y soporte garantizado.'}
                    </p>

                    {/* Specs Badges Row 1 (Insignias fijas y limpias, sin texto de los 3 detalles) */}
                    <div className="flex flex-wrap items-center justify-center gap-1.5 mt-3">
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-800/90 border border-slate-700/80 text-slate-300 text-[10px] font-semibold">
                        {p.duration || '30 días'}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-950/40 border border-amber-400/80 text-amber-300 text-[10px] font-bold shadow-[0_0_8px_rgba(251,191,36,0.2)]">
                        🛡️ Garantía Oficial
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-800/90 border border-slate-700/80 text-slate-300 text-[10px] font-semibold">
                        {p.region || 'Global'}
                      </span>
                    </div>

                    {/* Specs Badges Row 2 */}
                    <div className="flex items-center justify-center gap-1.5 mt-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-800/90 border border-slate-700/80 text-slate-300 text-[10px] font-medium flex items-center gap-1">
                        <span className="text-cyan-400 text-[11px]">📱</span> Todos los dispositivos
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-purple-950/40 border border-purple-500/40 text-purple-300 text-[10px] font-medium flex items-center gap-1">
                        <span className="text-purple-400 text-[11px]">⚡</span> Entrega Inmediata
                      </span>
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
                            {money(effectiveOriginalPrice)}
                          </del>
                        )}
                        <span className="text-lg sm:text-xl font-black text-purple-400 font-display">
                          {money(effectivePrice)}
                        </span>
                        <span className="text-[11px] text-slate-400 font-medium">
                          / {p.duration ? p.duration.split(' ')[0] : '30'}
                        </span>
                      </div>

                      {/* Quick Action Icons (Detalles, Requisitos, Términos) */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        {/* Botón 1: 🔍 Detalles -> Abre modal en pestaña detalles */}
                        <button
                          type="button"
                          onClick={() => { setModalTab('detalles'); setPreviewView('modal'); }}
                          className="size-8 rounded-lg border bg-slate-800/90 hover:bg-slate-700/90 border-slate-700 text-cyan-300 hover:text-white flex items-center justify-center transition-all shadow-sm active:scale-95 cursor-pointer"
                          title="Abrir Pop-up de Detalles"
                          aria-label="Ver Detalles"
                        >
                          <Search size={14} />
                        </button>

                        {/* Botón 2: 🤖 Requisitos -> Abre modal en pestaña requisitos */}
                        <button
                          type="button"
                          onClick={() => { setModalTab('requisitos'); setPreviewView('modal'); }}
                          className="size-8 rounded-lg border bg-slate-800/90 hover:bg-slate-700/90 border-slate-700 text-rose-400 hover:text-rose-300 flex items-center justify-center transition-all shadow-sm active:scale-95 cursor-pointer"
                          title="Abrir Pop-up de Requerimientos"
                          aria-label="Ver Requerimientos"
                        >
                          <Bot size={14} />
                        </button>

                        {/* Botón 3: 📄 Términos -> Abre modal en pestaña términos */}
                        <button
                          type="button"
                          onClick={() => { setModalTab('terminos'); setPreviewView('modal'); }}
                          className="size-8 rounded-lg border bg-slate-800/90 hover:bg-slate-700/90 border-slate-700 text-slate-200 hover:text-white flex items-center justify-center transition-all shadow-sm active:scale-95 cursor-pointer"
                          title="Abrir Pop-up de Términos y Condiciones"
                          aria-label="Ver Términos y Condiciones"
                        >
                          <FileText size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Dual Action Buttons (Add to Cart & WhatsApp) */}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={Number(p.stock) <= 0}
                        onClick={() => { setModalTab('detalles'); setPreviewView('modal'); }}
                        className="flex-1 py-2.5 px-3 rounded-xl border-2 border-indigo-500/70 bg-indigo-950/40 hover:bg-indigo-900/60 active:scale-95 text-indigo-200 font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-indigo-950/40 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer tracking-wide"
                      >
                        <ShoppingCart size={14} className="text-indigo-300 shrink-0" />
                        <span className="truncate">{Number(p.stock) > 0 ? 'Añadir al carrito' : 'Agotado'}</span>
                      </button>
                      <button
                        type="button"
                        className="flex-1 py-2.5 px-3 rounded-xl border-2 border-purple-500/70 bg-purple-950/40 hover:bg-purple-900/60 active:scale-95 text-purple-200 font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-purple-950/40 cursor-pointer tracking-wide text-center"
                      >
                        <span className="truncate">WhatsApp</span>
                      </button>
                    </div>
                  </div>
                </article>
              ) : (
                /* Exact Storefront Product Details Modal (Fiel a la Captura 2) */
                <div className="relative w-full rounded-2xl bg-[#0c101c] border border-slate-700/90 shadow-[0_25px_60px_rgba(0,0,0,0.95)] p-5 sm:p-6 text-left overflow-hidden select-none animate-in fade-in zoom-in-95 duration-200">
                  {/* Top Header Row */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-purple-400 font-extrabold text-[11px] tracking-widest uppercase">
                        {modalTab === 'detalles'
                          ? 'DETALLES'
                          : modalTab === 'requisitos'
                          ? 'REQUISITOS'
                          : 'TERMINOS Y CONDICIONES'}
                      </span>
                      <h3 className="text-base sm:text-lg font-black text-white font-display mt-1 leading-snug uppercase">
                        {p.name || 'Nombre del Producto'}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPreviewView('card')}
                      className="size-8 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                      aria-label="Cerrar modal y ver tarjeta"
                      title="Volver a vista de tarjeta"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  {/* Subtitle / Explanatory label */}
                  <p className="text-xs text-slate-400 mt-2 mb-3 leading-relaxed">
                    {modalTab === 'detalles'
                      ? 'Información registrada en Detalles Adicionales para este producto.'
                      : modalTab === 'requisitos'
                      ? 'Información registrada en Requerimientos para este producto.'
                      : 'Información registrada en Términos y Condiciones para este producto.'}
                  </p>

                  {/* 3 Interactive Tabs */}
                  <div className="flex items-center gap-1.5 p-1 bg-slate-900/90 border border-slate-800 rounded-xl mb-3.5">
                    <button
                      type="button"
                      onClick={() => setModalTab('detalles')}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        modalTab === 'detalles'
                          ? 'bg-purple-600 text-white shadow-md shadow-purple-900/40'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Search size={13} />
                      <span>Detalles</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalTab('requisitos')}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        modalTab === 'requisitos'
                          ? 'bg-rose-600 text-white shadow-md shadow-rose-900/40'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Bot size={13} />
                      <span>Requisitos</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalTab('terminos')}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        modalTab === 'terminos'
                          ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/40'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <FileText size={13} />
                      <span>Términos</span>
                    </button>
                  </div>

                  {/* Content Box */}
                  <div className="bg-[#131929] border border-slate-800/90 rounded-xl p-4 sm:p-5 max-h-[220px] overflow-y-auto space-y-2.5">
                    {modalTab === 'detalles' && (
                      <div className="space-y-2.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
                        {featuresList.length > 0 ? (
                          featuresList.map((line, idx) => (
                            <div key={idx} className="flex items-start gap-2.5">
                              <span className="leading-relaxed">{line}</span>
                            </div>
                          ))
                        ) : (
                          <div className="text-slate-500 italic text-xs">
                            {p.description || 'No hay detalles adicionales registrados.'}
                          </div>
                        )}
                      </div>
                    )}

                    {modalTab === 'requisitos' && (
                      <div className="space-y-2.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
                        {deliveryLines.length > 0 ? (
                          deliveryLines.map((line, idx) => (
                            <div key={idx} className="flex items-start gap-2.5">
                              <span className="leading-relaxed">{line}</span>
                            </div>
                          ))
                        ) : (
                          <div className="text-slate-500 italic text-xs">
                            Entrega digital a coordinar por WhatsApp.
                          </div>
                        )}
                      </div>
                    )}

                    {modalTab === 'terminos' && (
                      <div className="space-y-2.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
                        {warrantyLines.length > 0 ? (
                          warrantyLines.map((line, idx) => (
                            <div key={idx} className="flex items-start gap-2.5">
                              <span className="leading-relaxed">{line}</span>
                            </div>
                          ))
                        ) : (
                          <div className="text-slate-500 italic text-xs">
                            Garantía completa del periodo.
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Footer with Price and Quick Purchase Buttons */}
                  <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-xl font-black text-purple-400 font-display">
                        {money(effectivePrice)}
                      </span>
                      <span className="text-[11px] text-slate-400 font-medium">
                        / {p.duration ? p.duration.split(' ')[0] : '30'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={Number(p.stock) <= 0}
                        className="py-2 px-3 rounded-xl border-2 border-indigo-500/70 bg-indigo-950/50 hover:bg-indigo-900/70 active:scale-95 text-indigo-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-indigo-950/40 cursor-pointer disabled:opacity-50"
                      >
                        <ShoppingCart size={13} className="text-indigo-300 shrink-0" />
                        <span>{Number(p.stock) > 0 ? 'Añadir' : 'Agotado'}</span>
                      </button>

                      <button
                        type="button"
                        className="py-2 px-3 rounded-xl border-2 border-purple-500/70 bg-purple-950/50 hover:bg-purple-900/70 active:scale-95 text-purple-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-purple-950/40 cursor-pointer text-center"
                      >
                        <span>WhatsApp</span>
                      </button>
                    </div>
                  </div>

                  {/* Bottom link to return to card view */}
                  <div className="mt-3 pt-2 text-center">
                    <button
                      type="button"
                      onClick={() => setPreviewView('card')}
                      className="text-[11px] text-slate-400 hover:text-amber-300 transition-colors flex items-center justify-center gap-1 mx-auto cursor-pointer"
                    >
                      <span>← Volver a vista de tarjeta</span>
                    </button>
                  </div>
                </div>
              )}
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
          <span>{p.status === 'published' ? 'Publicar en Catálogo' : 'Guardar como Borrador'}</span>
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
  onClearAll,
  onReset,
}: {
  providers: Provider[];
  onNew: () => void;
  onEdit: (p: Provider) => void;
  onDelete: (p: Provider) => void;
  onClearAll?: () => void;
  onReset?: () => void;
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
        <div className="flex items-center gap-2.5 flex-wrap">
          {providers.length > 0 ? (
            <button
              type="button"
              className="px-3.5 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700 border border-red-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
              onClick={onClearAll}
              title="Eliminar todos los proveedores"
            >
              <Trash2 size={15} />
              <span>Eliminar Proveedores</span>
            </button>
          ) : (
            <button
              type="button"
              className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
              onClick={onReset}
              title="Restablecer proveedores iniciales"
            >
              <RotateCcw size={14} />
              <span>Restablecer Lista</span>
            </button>
          )}
          <button
            type="button"
            className="providers-btn-new"
            onClick={onNew}
          >
            <Plus size={15} />
            <span>+ Nuevo Proveedor</span>
          </button>
        </div>
      </div>

      {/* 2-Column Responsive Grid or Empty State */}
      {providers.length > 0 ? (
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
      ) : (
        <div className="text-center py-12 px-4 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50 my-4">
          <p className="text-slate-500 font-medium mb-3 text-sm">No hay proveedores registrados.</p>
          <button
            type="button"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            onClick={onReset}
          >
            <RotateCcw size={14} />
            <span>Restablecer proveedores iniciales</span>
          </button>
        </div>
      )}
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

const AVAILABLE_ICONS: Array<{ key: string; label: string }> = [
  { key: 'sparkles', label: 'IA / Novedad' },
  { key: 'play', label: 'Streaming' },
  { key: 'graduation-cap', label: 'Educación' },
  { key: 'code', label: 'Software' },
  { key: 'shield-check', label: 'VPN / Seg.' },
  { key: 'gamepad-2', label: 'Gaming' },
  { key: 'palette', label: 'Diseño' },
  { key: 'monitor', label: 'Hardware' },
  { key: 'cloud', label: 'Cloud / Storage' },
  { key: 'gift', label: 'Gift Cards' },
  { key: 'package', label: 'Combos' },
  { key: 'share-2', label: 'Redes / Social' },
  { key: 'layers', label: 'Colecciones' },
  { key: 'music', label: 'Música' },
  { key: 'zap', label: 'Instantáneo' },
  { key: 'key', label: 'Licencias' },
  { key: 'tv', label: 'Televisión' },
  { key: 'cpu', label: 'Hardware / CPU' },
  { key: 'globe', label: 'Global / Web' },
  { key: 'headphones', label: 'Audio / Soporte' },
  { key: 'film', label: 'Películas' },
  { key: 'book-open', label: 'Lectura / Libros' },
  { key: 'package-search', label: 'Catálogo' },
  { key: 'rocket', label: 'Impulso' },
];

function CategoryEditorModal({
  category,
  existingCategories,
  products,
  onClose,
  onSave,
}: {
  category: Category | null;
  existingCategories: Category[];
  products: Product[];
  onClose: () => void;
  onSave: (cat: Category) => void;
}) {
  const isEdit = !!category;
  const [name, setName] = useState(category?.name || '');
  const [id, setId] = useState(category?.id || '');
  const [icon, setIcon] = useState(category?.icon || 'sparkles');
  const [autoSlug, setAutoSlug] = useState(!category);

  function slugify(text: string) {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function handleNameChange(val: string) {
    setName(val);
    if (autoSlug) {
      setId(slugify(val));
    }
  }

  function handleIdChange(val: string) {
    setAutoSlug(false);
    setId(slugify(val));
  }

  const assignedProductsCount = useMemo(() => {
    if (!category) return 0;
    return products.filter(p => p.category === category.id && p.status !== 'archived').length;
  }, [category, products]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanId = id.trim();

    if (!cleanName) {
      toast.error('El nombre de la categoría es obligatorio.');
      return;
    }

    if (!cleanId || !/^[a-z0-9-]+$/.test(cleanId)) {
      toast.error('El ID debe contener solo letras minúsculas, números y guiones.');
      return;
    }

    const duplicate = existingCategories.some(
      c => c.id === cleanId && (!isEdit || c.id !== category.id)
    );
    if (duplicate) {
      toast.error(`Ya existe una categoría con el ID "${cleanId}". Elige otro.`);
      return;
    }

    onSave({
      id: cleanId,
      name: cleanName,
      icon: icon || 'sparkles',
    });
  }

  return (
    <form onSubmit={handleSubmit} className="overflow-hidden">
      <div className="cat-modal-header">
        <div className="cat-modal-header-left">
          <div className="cat-modal-icon">
            <Tags size={20} />
          </div>
          <div className="cat-modal-title-wrap">
            <div className="flex items-center gap-2">
              <h3>{isEdit ? 'Modificar Categoría' : 'Agregar Nueva Categoría'}</h3>
              <span className={`cat-modal-badge ${isEdit ? 'edit' : ''}`}>
                {isEdit ? 'Modo Edición' : 'Nueva'}
              </span>
            </div>
            <p className="cat-modal-subtitle">
              Configura el nombre, identificador y el ícono que verán los clientes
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

      <div className="cat-modal-body">
        {/* Real-time galaxy button preview */}
        <div className="cat-preview-box">
          <span className="cat-preview-label">
            <Sparkles size={12} className="text-cyan-400" />
            Vista previa interactiva del botón en la tienda
          </span>
          <div className="flex items-center justify-center py-2">
            <div className="galaxy-btn active">
              <span className="galaxy-btn__content">
                <Icon name={icon} size={14} className="galaxy-btn__icon text-cyan-300" />
                <span className="galaxy-btn__text">{name.trim() || 'Nombre de categoría'}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full font-extrabold bg-white/20 text-white border border-white/30">
                  {isEdit ? assignedProductsCount : 0}
                </span>
              </span>
              <span className="galaxy-btn__glow"></span>
              <span className="galaxy-btn__stars"></span>
            </div>
          </div>
        </div>

        {/* Name input */}
        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1">
            Nombre de la categoría <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            required
            maxLength={60}
            placeholder="Ej: Inteligencia Artificial, Streaming, Software..."
            value={name}
            onChange={e => handleNameChange(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 focus:border-blue-500 text-sm font-bold text-white rounded-xl p-2.5 outline-none transition-all"
          />
        </div>

        {/* Slug / ID input */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-bold text-slate-300">
              Identificador (ID / Slug URL) <span className="text-rose-400">*</span>
            </label>
            <span className="text-[10px] text-slate-400 font-mono">Solo minúsculas y guiones</span>
          </div>
          <input
            type="text"
            required
            maxLength={40}
            disabled={isEdit && assignedProductsCount > 0}
            placeholder="ej: inteligencia-artificial"
            value={id}
            onChange={e => handleIdChange(e.target.value)}
            className={`w-full bg-slate-900 border text-xs font-mono rounded-xl p-2.5 outline-none transition-all ${
              isEdit && assignedProductsCount > 0
                ? 'border-slate-800 text-slate-500 cursor-not-allowed bg-slate-950'
                : 'border-slate-800 focus:border-blue-500 text-cyan-400'
            }`}
          />
          {isEdit && assignedProductsCount > 0 && (
            <p className="text-[11px] text-amber-400 mt-1 flex items-center gap-1">
              <AlertTriangle size={12} />
              El ID no se puede editar mientras tenga {assignedProductsCount} productos activos asociados.
            </p>
          )}
        </div>

        {/* Icon picker */}
        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1.5">
            Seleccionar Ícono para la Tienda
          </label>
          <div className="cat-icon-picker-grid">
            {AVAILABLE_ICONS.map(item => {
              const isSelected = icon === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setIcon(item.key)}
                  className={`cat-icon-option ${isSelected ? 'selected' : ''}`}
                  title={item.label}
                >
                  <Icon name={item.key} size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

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
          <span>{isEdit ? 'Guardar Cambios' : 'Crear Categoría'}</span>
        </button>
      </div>
    </form>
  );
}

function CategoriesPanel({
  settings,
  products,
  onSaved,
}: {
  settings: Settings;
  products: Product[];
  onSaved: () => void;
}) {
  const [categories, setCategories] = useState<Category[]>(settings.categories || []);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [busy, setBusy] = useState(false);
  const [activePreview, setActivePreview] = useState<string>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    setCategories(settings.categories || []);
  }, [settings.categories]);

  const counts = useMemo(() => {
    const map: Record<string, { total: number; published: number; draft: number; archived: number }> = {};
    for (const c of categories) {
      map[c.id] = { total: 0, published: 0, draft: 0, archived: 0 };
    }
    for (const p of products) {
      if (!map[p.category]) {
        map[p.category] = { total: 0, published: 0, draft: 0, archived: 0 };
      }
      map[p.category].total++;
      if (p.status === 'published') map[p.category].published++;
      else if (p.status === 'draft') map[p.category].draft++;
      else if (p.status === 'archived') map[p.category].archived++;
    }
    return map;
  }, [categories, products]);

  const totalPublishedProducts = useMemo(() => {
    return products.filter(p => p.status === 'published').length;
  }, [products]);

  async function persistCategories(updated: Category[], successMsg: string) {
    setBusy(true);
    try {
      await api('admin/categories', { categories: updated });
      setCategories(updated);
      toast.success(successMsg);
      onSaved();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function handleMove(index: number, direction: 'up' | 'down') {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= categories.length) return;
    const next = [...categories];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    await persistCategories(next, `Categoría "${moved.name}" reordenada.`);
  }

  async function handleSaveCategory(saved: Category) {
    const isEdit = !!editingCategory;
    let next: Category[];
    if (isEdit) {
      next = categories.map(c => (c.id === editingCategory.id ? saved : c));
    } else {
      next = [...categories, saved];
    }
    await persistCategories(
      next,
      isEdit ? `Categoría "${saved.name}" actualizada.` : `Categoría "${saved.name}" creada con éxito.`
    );
    setIsModalOpen(false);
    setEditingCategory(null);
  }

  async function confirmDelete() {
    if (!deletingCategory) return;
    const activeProductsInCat = products.filter(
      p => p.category === deletingCategory.id && p.status !== 'archived'
    ).length;

    if (activeProductsInCat > 0) {
      toast.error(
        `No se puede eliminar "${deletingCategory.name}": tiene ${activeProductsInCat} producto(s) activo(s). Reasígnalos primero.`
      );
      setDeletingCategory(null);
      return;
    }

    if (categories.length <= 1) {
      toast.error('El catálogo debe tener al menos una categoría.');
      setDeletingCategory(null);
      return;
    }

    const next = categories.filter(c => c.id !== deletingCategory.id);
    await persistCategories(next, `Categoría "${deletingCategory.name}" eliminada.`);
    setDeletingCategory(null);
  }

  const filtered = categories.filter(
    c => c.name.toLowerCase().includes(search.toLowerCase()) || c.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="categories-section-wrapper">
      {/* Top Banner */}
      <div className="categories-top-banner">
        <div className="categories-top-title-wrap">
          <div className="categories-top-icon">
            <Tags size={22} />
          </div>
          <div className="categories-top-titles">
            <h2>Categorías del Catálogo & Navegación</h2>
            <p>Gestiona, reordena, edita y agrega las categorías visibles en la tienda</p>
          </div>
        </div>

        <button
          type="button"
          className="categories-btn-new"
          onClick={() => {
            setEditingCategory(null);
            setIsModalOpen(true);
          }}
        >
          <Plus size={16} />
          <span>+ Nueva Categoría</span>
        </button>
      </div>

      {/* Live Storefront Category Bar Preview */}
      <div className="categories-preview-card">
        <div className="categories-preview-header">
          <div className="categories-preview-title">
            <Layers3 size={18} className="text-blue-400" />
            <h3>Barra Superior de Categorías</h3>
            <span className="categories-preview-badge">Vista Previa en Vivo</span>
          </div>
          <p className="categories-preview-help">
            Así ven y filtran tus clientes las categorías en la pantalla principal:
          </p>
        </div>

        <div className="categories-preview-bar no-scrollbar">
          <button
            type="button"
            onClick={() => setActivePreview('all')}
            className={`galaxy-btn shrink-0 ${activePreview === 'all' ? 'active' : ''}`}
            title="Ver todos los productos"
          >
            <span className="galaxy-btn__content">
              <Layers3 className={`galaxy-btn__icon ${activePreview === 'all' ? 'text-cyan-300' : 'text-blue-400'}`} />
              <span className="galaxy-btn__text">Todas las categorías</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-extrabold ${
                  activePreview === 'all'
                    ? 'bg-white/20 text-white border border-white/30'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {totalPublishedProducts}
              </span>
            </span>
            <span className="galaxy-btn__glow"></span>
            <span className="galaxy-btn__stars"></span>
          </button>

          {categories.map((cat) => {
            const isSelected = activePreview === cat.id;
            const count = counts[cat.id]?.published || 0;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActivePreview(cat.id)}
                className={`galaxy-btn shrink-0 ${isSelected ? 'active' : ''}`}
                title={`Categoría: ${cat.name} (${count} productos)`}
              >
                <span className="galaxy-btn__content">
                  <Icon
                    name={cat.icon}
                    size={14}
                    className={`galaxy-btn__icon ${isSelected ? 'text-cyan-300' : 'text-blue-400'}`}
                  />
                  <span className="galaxy-btn__text">{cat.name}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-extrabold ${
                      isSelected
                        ? 'bg-white/20 text-white border border-white/30'
                        : 'bg-slate-800 text-slate-400'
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
      </div>

      {/* Search and stats */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="input-icon max-w-sm w-full">
          <Search />
          <input
            className="admin-search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar categoría por nombre o ID..."
            aria-label="Buscar categoría"
          />
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 font-semibold text-slate-300">
            {categories.length} categorías activas
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 font-semibold text-slate-300">
            {products.length} productos totales
          </span>
        </div>
      </div>

      {/* Categories Cards Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No se encontraron categorías"
          text="Intenta con otro término o crea una nueva categoría con el botón superior."
        />
      ) : (
        <div className="categories-grid">
          {filtered.map((cat) => {
            const catCounts = counts[cat.id] || { total: 0, published: 0, draft: 0, archived: 0 };
            const originalIndex = categories.findIndex(c => c.id === cat.id);
            const isFirst = originalIndex === 0;
            const isLast = originalIndex === categories.length - 1;
            const hasActiveProducts = catCounts.published > 0 || catCounts.draft > 0;

            return (
              <div key={cat.id} className="category-admin-card">
                <div className="category-card-top">
                  <div className="category-card-main">
                    <div className="category-card-icon-box">
                      <Icon name={cat.icon} size={20} />
                    </div>
                    <div className="category-card-info">
                      <h4 title={cat.name}>{cat.name}</h4>
                      <p className="category-card-slug" title={`ID: ${cat.id}`}>
                        #{cat.id}
                      </p>
                    </div>
                  </div>

                  <span className="category-order-pill" title={`Posición #${originalIndex + 1}`}>
                    #{originalIndex + 1}
                  </span>
                </div>

                <div className="category-card-middle">
                  <div className="category-count-badge">
                    <Package size={13} className={hasActiveProducts ? 'text-blue-400' : 'text-slate-500'} />
                    <span className={hasActiveProducts ? 'text-slate-200' : 'text-slate-400'}>
                      <b>{catCounts.published}</b> publicados
                    </span>
                  </div>

                  <div className="text-[11px] font-mono text-slate-400">
                    {catCounts.draft > 0 && <span className="text-amber-400 mr-2">{catCounts.draft} borradores</span>}
                    <span className={hasActiveProducts ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                      {hasActiveProducts ? `${catCounts.total} total` : 'Sin productos'}
                    </span>
                  </div>
                </div>

                <div className="category-card-bottom">
                  <div className="category-reorder-group" title="Cambiar orden de visualización en la tienda">
                    <button
                      type="button"
                      disabled={isFirst || busy}
                      onClick={() => handleMove(originalIndex, 'up')}
                      className="category-btn-reorder"
                      aria-label={`Mover ${cat.name} hacia arriba`}
                      title="Mover hacia arriba"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      disabled={isLast || busy}
                      onClick={() => handleMove(originalIndex, 'down')}
                      className="category-btn-reorder"
                      aria-label={`Mover ${cat.name} hacia abajo`}
                      title="Mover hacia abajo"
                    >
                      <ArrowDown size={14} />
                    </button>
                  </div>

                  <div className="category-actions-group">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCategory(cat);
                        setIsModalOpen(true);
                      }}
                      className="category-btn-edit"
                      title="Modificar nombre, ID o ícono"
                    >
                      <Pencil size={13} />
                      <span>Modificar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingCategory(cat)}
                      className="category-btn-delete"
                      title={
                        hasActiveProducts
                          ? 'Esta categoría contiene productos asignados'
                          : 'Eliminar categoría'
                      }
                      aria-label={`Eliminar categoría ${cat.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Category Editor Modal */}
      <Dialog open={isModalOpen} onOpenChange={v => { if (!v) { setIsModalOpen(false); setEditingCategory(null); } }}>
        <DialogContent className="admin-category-dialog" showCloseButton={false}>
          <DialogTitle className="sr-only">
            {editingCategory ? 'Modificar Categoría' : 'Nueva Categoría'}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Configura el nombre, identificador y el ícono de la categoría.
          </DialogDescription>
          <CategoryEditorModal
            category={editingCategory}
            existingCategories={categories}
            products={products}
            onClose={() => {
              setIsModalOpen(false);
              setEditingCategory(null);
            }}
            onSave={handleSaveCategory}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Category Alert / Warning Dialog */}
      <AlertDialog open={!!deletingCategory} onOpenChange={v => { if (!v) setDeletingCategory(null); }}>
        <AlertDialogContent className="admin-alert">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              {deletingCategory && (counts[deletingCategory.id]?.published > 0 || counts[deletingCategory.id]?.draft > 0) ? (
                <>
                  <AlertTriangle className="text-amber-400 shrink-0" size={20} />
                  <span>No se puede eliminar esta categoría todavía</span>
                </>
              ) : (
                <>
                  <Trash2 className="text-red-400 shrink-0" size={20} />
                  <span>¿Eliminar la categoría "{deletingCategory?.name}"?</span>
                </>
              )}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {deletingCategory && (counts[deletingCategory.id]?.published > 0 || counts[deletingCategory.id]?.draft > 0) ? (
                <>
                  La categoría <b>"{deletingCategory.name}"</b> tiene{' '}
                  <span className="text-amber-300 font-bold">
                    {(counts[deletingCategory.id]?.published || 0) + (counts[deletingCategory.id]?.draft || 0)} producto(s) activo(s)
                  </span>{' '}
                  asignado(s). Para garantizar la integridad de la tienda, debes reasignar estos productos a otra categoría o archivarlos antes de eliminarla.
                </>
              ) : (
                <>
                  Esta acción eliminará la categoría <b>"{deletingCategory?.name}"</b> (#{deletingCategory?.id}) de la barra de navegación de la tienda.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {deletingCategory && (counts[deletingCategory.id]?.published > 0 || counts[deletingCategory.id]?.draft > 0)
                ? 'Entendido'
                : 'Cancelar'}
            </AlertDialogCancel>
            {deletingCategory && (counts[deletingCategory.id]?.published === 0 && counts[deletingCategory.id]?.draft === 0) && (
              <AlertDialogAction
                disabled={busy}
                className="bg-red-600 hover:bg-red-700 text-white font-bold"
                onClick={e => {
                  e.preventDefault();
                  confirmDelete();
                }}
              >
                {busy ? <Loader2 size={16} className="spin" /> : 'Eliminar Categoría'}
              </AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function SettingsEditor({initial,section,onSaved}:{initial:Settings;section:string;onSaved:()=>void}){const [s,setS]=useState(initial),[busy,setBusy]=useState(false),[err,setErr]=useState('');const set=<K extends keyof Settings>(key:K,value:Settings[K])=>setS(s=>({...s,[key]:value}));function field(key:keyof Settings,label:string,type='text'){return <label>{label}<input type={type} step={type==='number'?'.0001':undefined} value={String(s[key])} onChange={e=>set(key,(type==='number'?Number(e.target.value):e.target.value) as never)}/></label>}
return <form className="settings-form" onSubmit={async e=>{e.preventDefault();setBusy(true);setErr('');try{await api('admin/settings',s);toast.success('Cambios guardados en la tienda');onSaved();}catch(e){setErr((e as Error).message);}finally{setBusy(false);}}}>
{section==='apariencia'&&<><section className="admin-panel"><h2>Identidad y encabezado</h2>{field('tagline','Frase de marca')}{field('announcement','Mensaje de la franja superior')}</section><section className="admin-panel"><h2>Presentaciones del inicio</h2>{s.banners.map((b,i)=><article className="banner-editor" key={i}><h3>Presentación {i+1}</h3>{(['eyebrow','title','accent','description','button'] as const).map((key)=><label key={key}>{{eyebrow:'Texto superior',title:'Primera línea del título',accent:'Segunda línea destacada',description:'Descripción',button:'Texto del botón'}[key]}<input value={b[key]} onChange={e=>set('banners',s.banners.map((x,j)=>i===j?{...x,[key]:e.target.value}:x))}/></label>)}<label>Categoría de destino<Picker value={b.category} onChange={v=>set('banners',s.banners.map((x,j)=>i===j?{...x,category:v}:x))} label="Destino del botón" options={[{value:'all',label:'Todo el catálogo'},...s.categories.map(c=>({value:c.id,label:c.name}))]}/></label></article>)}</section></>}
{section==='configuracion'&&<><section className="admin-panel"><h2>Datos de tu negocio</h2>{field('businessName','Nombre comercial o razón social')}{field('whatsapp','WhatsApp: código de país + número, sin símbolos')}{field('email','Correo de contacto','email')}{field('country','País')}{field('hours','Horario de atención')}</section><section className="admin-panel"><h2>Moneda y funcionamiento</h2>{field('usdRate','Un dólar equivale a esta cantidad de soles','number')}{field('rateDate','Fecha de actualización del tipo de cambio','date')}<label className="switch-row">Modo demostración<Switch checked={s.demoMode} onCheckedChange={v=>set('demoMode',v)}/></label><p>Al desactivarlo, los productos de ejemplo se ocultan y los pedidos reales pueden continuar por WhatsApp. Se requiere la verificación de dos pasos del CEO.</p><label className="switch-row">Mostrar formulario de novedades<Switch checked={s.newsletterEnabled} onCheckedChange={v=>set('newsletterEnabled',v)}/></label></section><section className="admin-panel"><h2>Información para compradores</h2>{(['privacy','terms','returns'] as const).map(k=><label key={k}>{{privacy:'Privacidad',terms:'Términos y condiciones',returns:'Devoluciones'}[k]}<textarea value={s[k]} rows={7} onChange={e=>set(k,e.target.value)}/></label>)}</section></>}{err&&<p role="alert" className="error-text">{err}</p>}<button className="button primary" disabled={busy}>{busy?<Loader2 className="spin" size={17}/>:<Save size={17}/>} Guardar cambios</button></form>}
function CouponsEditor({initial,onSaved}:{initial:Coupon[];onSaved:()=>void}){const [cs,setCs]=useState(initial),[busy,setBusy]=useState(false);return <form className="settings-form" onSubmit={async e=>{e.preventDefault();setBusy(true);try{await api('admin/coupons',cs);toast.success('Cupones guardados');onSaved();}catch(e){toast.error((e as Error).message);}finally{setBusy(false);}}}><section className="admin-panel"><h2>Cupones de descuento</h2>{cs.map((c,i)=><article className="banner-editor" key={i}><div className="form-columns"><label>Código<input required value={c.code} onChange={e=>setCs(cs.map((x,j)=>j===i?{...x,code:e.target.value.toUpperCase()}:x))}/></label><label>Descuento (%)<input type="number" required min={1} max={80} value={c.percent} onChange={e=>setCs(cs.map((x,j)=>j===i?{...x,percent:Number(e.target.value)}:x))}/></label><label>Compra mínima (S/)<input type="number" required min={0} step=".01" value={c.minimum} onChange={e=>setCs(cs.map((x,j)=>j===i?{...x,minimum:Number(e.target.value)}:x))}/></label><label>Vencimiento<input type="date" required value={c.expires} onChange={e=>setCs(cs.map((x,j)=>j===i?{...x,expires:e.target.value}:x))}/></label></div><label className="switch-row">Cupón activo<Switch checked={c.active} onCheckedChange={v=>setCs(cs.map((x,j)=>j===i?{...x,active:v}:x))}/></label></article>)}<button className="button secondary" type="button" onClick={()=>setCs([...cs,{code:'NUEVO'+(cs.length+1),percent:10,minimum:0,active:false,expires:'2027-12-31'}])}><Plus size={17}/> Nuevo cupón</button></section><button className="button primary" disabled={busy}><Save size={17}/> Guardar cupones</button></form>}
function SecurityPanel({security,onSaved}:{security:AdminData['security'];onSaved:()=>void}){const [password,setPassword]=useState(''),[next,setNext]=useState(''),[otp,setOtp]=useState(''),[secret,setSecret]=useState(''),[busy,setBusy]=useState(false),[err,setErr]=useState('');async function action(value:string){setBusy(true);setErr('');try{const r=await api<{secret?:string}>('admin/security',{action:value,password,newPassword:next,otp});if(r.secret)setSecret(r.secret);else{setSecret('');setPassword('');setNext('');setOtp('');toast.success('Seguridad actualizada');onSaved();}}catch(e){setErr((e as Error).message);}finally{setBusy(false);}}
return <div className="settings-form">{security.mustChange&&<p className="security-note">Cambia la contraseña temporal para habilitar la administración. Usa una frase única de al menos 16 caracteres.</p>}<section className="admin-panel"><h2>Tu acceso CEO</h2><p>Usuario: <b>{security.username}</b>. Las sesiones vencen después de cuatro horas.</p><label>Contraseña actual<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/></label><label>Nueva contraseña (mínimo 16 caracteres)<input type="password" autoComplete="new-password" minLength={16} value={next} onChange={e=>setNext(e.target.value)}/></label><button className="button primary" disabled={busy||!password||next.length<16} onClick={()=>action('password')}><ShieldCheck size={17}/> Cambiar contraseña</button></section><section className="admin-panel"><h2>Verificación en dos pasos</h2><p>{security.mfa?'Activada. Al iniciar sesión también se solicita el código de tu aplicación autenticadora.':'Protege el panel con un código de tu aplicación autenticadora. Es necesario activarla para habilitar pedidos reales.'}</p>{!security.mfa&&!secret&&<button className="button secondary" disabled={busy||!password} onClick={()=>action('mfa-start')}>Configurar verificación</button>}{secret&&<><p>En tu aplicación autenticadora agrega una cuenta con esta clave manual (TOTP, 6 dígitos, 30 segundos). Conserva una copia segura.</p><code className="security-secret">{secret}</code></>}{(secret||security.mfa)&&<><label>Código de tu autenticador<input inputMode="numeric" autoComplete="one-time-code" value={otp} maxLength={6} onChange={e=>setOtp(e.target.value.replace(/\D/g,''))}/></label><button className="button secondary" disabled={busy||!password||otp.length!==6} onClick={()=>action(secret?'mfa-confirm':'mfa-disable')}>{secret?'Verificar y activar':'Desactivar verificación'}</button></>}<p className="microcopy">Escribe tu contraseña actual en el campo superior para confirmar cualquier cambio de seguridad.</p></section>{err&&<p className="error-text" role="alert">{err}</p>}</div>}
function OrderDetail({order:o,onSaved}:{order:Order;onSaved:()=>void}){const [next,setNext]=useState('pending'),[busy,setBusy]=useState(false),[confirm,setConfirm]=useState(false);return <div className="order-detail"><dl><dt>Cliente</dt><dd>{o.name}</dd><dt>WhatsApp</dt><dd>{o.phone}</dd><dt>Email</dt><dd>{o.email||'No proporcionado'}</dd><dt>Preferencia</dt><dd>{o.method}</dd><dt>Estado</dt><dd>{statuses[o.status]}{o.demo?' · PRUEBA':''}</dd></dl><ul>{o.items.map(p=><li key={p.id}>{p.quantity} × {p.name} · {sol(p.price*p.quantity)}</li>)}</ul><p>Subtotal: {sol(o.subtotal)} · Descuento: {sol(o.discount)}<br/><b>Total: {sol(o.total)}</b></p>{o.note&&<p>Nota: {o.note}</p>}{!['completed','cancelled'].includes(o.status)&&<><p className="microcopy">Marca Completado solo después de verificar el pago y realizar la entrega. Se descontará el stock una sola vez. Los pedidos de prueba no se convierten en ventas.</p><Picker value={next} onChange={setNext} label="Nuevo estado" options={[{value:'pending',label:'En coordinación'},...(!o.demo?[{value:'completed',label:'Completado: pago y entrega confirmados'}]:[]),{value:'cancelled',label:'Cancelado'}]}/><button className="button primary" onClick={()=>setConfirm(true)}>Actualizar estado</button><AlertDialog open={confirm} onOpenChange={setConfirm}><AlertDialogContent className="admin-alert"><AlertDialogHeader><AlertDialogTitle>¿Confirmar cambio de estado?</AlertDialogTitle><AlertDialogDescription>El pedido pasará a {statuses[next]}. {next==='completed'?'Esta acción registra la venta y descuenta el stock.':next==='cancelled'?'El pedido quedará cerrado.':'Podrás confirmar su entrega más adelante.'}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Volver</AlertDialogCancel><AlertDialogAction disabled={busy} onClick={async e=>{e.preventDefault();setBusy(true);try{await api('admin/orders',{id:o.id,status:next});setConfirm(false);toast.success('Pedido actualizado');onSaved();}catch(e){toast.error((e as Error).message);}finally{setBusy(false);}}}>Confirmar</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></>}</div>}
function Unsubscribe({email,onSaved}:{email:string;onSaved:()=>void}){const [open,setOpen]=useState(false);return <><button className="text-link" onClick={()=>setOpen(true)}>Dar de baja</button><AlertDialog open={open} onOpenChange={setOpen}><AlertDialogContent className="admin-alert"><AlertDialogHeader><AlertDialogTitle>¿Dar de baja esta suscripción?</AlertDialogTitle><AlertDialogDescription>Se eliminará {email} de la lista de novedades.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={async()=>{try{await api('admin/subscribers',{email},'DELETE');onSaved();toast.success('Suscripción eliminada');}catch(e){toast.error((e as Error).message);}}}>Dar de baja</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></>}
