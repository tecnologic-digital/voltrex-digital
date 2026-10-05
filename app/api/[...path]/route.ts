import {z} from 'zod';
import {initialize,db,runtime,settings,coupons,allProducts,allOrders,audit} from '@/lib/server/db';
import {HttpError,checkOrigin,rateLimit,requireCEO,ceoAccount,newSession,sessionToken,cookie} from '@/lib/server/auth';
import {verifyPassword,passwordHash,digest,verifyTotp,totpSecret} from '@/lib/server/crypto';
import {productSchema,settingsSchema,couponSchema,checkoutSchema,categoriesSchema} from '@/lib/server/validation';
import {quote,whatsappLink} from '@/lib/commerce';
import type {Order} from '@/lib/types';
export const dynamic='force-dynamic';
const json=(data:unknown,status=200,extra:Record<string,string>={})=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...extra}});
async function body(req:Request){const reader=req.body?.getReader();if(!reader)throw new HttpError(400,'Faltan datos.');let length=0;const chunks:Uint8Array[]=[];while(true){const r=await reader.read();if(r.done)break;length+=r.value.length;if(length>70000){await reader.cancel();throw new HttpError(413,'Formulario demasiado grande.');}chunks.push(r.value);}const all=new Uint8Array(length);let n=0;for(const c of chunks){all.set(c,n);n+=c.length;}try{return JSON.parse(new TextDecoder().decode(all));}catch{throw new HttpError(400,'Datos no válidos.');}}
async function handle(req:Request):Promise<Response>{try{
const url=new URL(req.url),path=url.pathname.replace(/^\/api\//,'');
if(path.startsWith('media/')&&req.method==='GET'){const key=path.slice(6);if(!/^[a-f0-9-]+\.(png|webp|jpg)$/.test(key))throw new HttpError(404,'Imagen no encontrada.');const b=runtime().BUCKET;if(b&&typeof b.get==='function'){try{const file=await b.get(key);if(file)return new Response(file.body,{headers:{'Content-Type':file.httpMetadata?.contentType||'image/png','Cache-Control':'public, max-age=31536000, immutable','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox"}});}catch(err){console.warn('R2 get error, trying D1 fallback',err);}}const row=await db().prepare('SELECT content_type, data FROM media WHERE key=?').bind(key).first<{content_type:string;data:string}>();if(row){const bin=Uint8Array.from(atob(row.data),c=>c.charCodeAt(0));return new Response(bin,{headers:{'Content-Type':row.content_type||'image/png','Cache-Control':'public, max-age=31536000, immutable','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox"}});}throw new HttpError(404,'Imagen no encontrada.');}
await initialize();
if(req.method!=='GET')checkOrigin(req);
if(path==='catalog'&&req.method==='GET'){const s=await settings(),ps=await allProducts();return json({settings:s,products:ps.filter(p=>s.demoMode||!p.demo),coupons:(await coupons()).filter(c=>c.active)});}
if(path==='auth/login'&&req.method==='POST'){
await rateLimit(req,'login',8,900);const p=z.object({username:z.string().max(100),password:z.string().max(200),otp:z.string().max(8).optional()}).parse(await body(req));const ceo=await ceoAccount();if(!ceo)throw new HttpError(503,'El acceso CEO aún no está configurado. Consulta la guía de instalación.');
const valid=await verifyPassword(p.password,ceo.hash);if(p.username!==ceo.username||!valid)throw new HttpError(401,'Credenciales incorrectas.');
if(ceo.totp){const step=await verifyTotp(ceo.totp,p.otp||'',ceo.last_totp);if(!step)throw new HttpError(401,'Introduce un código de verificación válido.');const changed=await db().prepare('UPDATE ceo SET last_totp=? WHERE id=1 AND last_totp<?').bind(step,step).run();if(!changed.meta.changes)throw new HttpError(401,'Código ya utilizado.');}
await audit('CEO_LOGIN');return json({ok:true,mustChange:!!ceo.must_change},200,{'Set-Cookie':await newSession(req)});
}
if(path==='auth/logout'&&req.method==='POST'){await requireCEO(req);await db().prepare('DELETE FROM sessions WHERE hash=?').bind(await digest(sessionToken(req))).run();await audit('CEO_LOGOUT');return json({ok:true},200,{'Set-Cookie':cookie('',req,0)});}
if(path==='newsletter'&&req.method==='POST'){await rateLimit(req,'newsletter',5,3600);if(!(await settings()).newsletterEnabled)throw new HttpError(400,'Las suscripciones no están disponibles.');const p=z.object({email:z.string().trim().email().max(200),consent:z.literal(true),website:z.string().max(100).optional()}).parse(await body(req));if(p.website)throw new HttpError(400,'No se pudo procesar.');await db().prepare('INSERT OR IGNORE INTO subscribers(email,created_at) VALUES(?,?)').bind(p.email.toLowerCase(),new Date().toISOString()).run();return json({ok:true});}
if(path==='quote'&&req.method==='POST'){await rateLimit(req,'quote',90,600);const p=z.object({items:z.array(z.object({id:z.string(),quantity:z.number().int().min(1).max(50)})).min(1).max(30),coupon:z.string().max(30)}).parse(await body(req));return json(quote(await allProducts(),p.items,await coupons(),p.coupon));}
if(path==='checkout'&&req.method==='POST'){
await rateLimit(req,'checkout',12,3600);const p=checkoutSchema.parse(await body(req));const s=await settings();const ps=(await allProducts()).filter(v=>s.demoMode||!v.demo);let q;try{q=quote(ps,p.items,await coupons(),p.coupon);}catch(e){throw new HttpError(400,(e as Error).message);}
const demo=s.demoMode||q.items.some(i=>i.demo);if(!demo&&!s.whatsapp)throw new HttpError(503,'El canal de pedidos no está disponible. Inténtalo más tarde.');
const id='ZX-'+p.idempotencyKey.toUpperCase();const old=await db().prepare('SELECT payload FROM orders WHERE id=?').bind(id).first<{payload:string}>();const fingerprint=await digest(JSON.stringify(p));if(old){const stored=JSON.parse(old.payload);if(stored.fingerprint!==fingerprint)throw new HttpError(409,'Esta solicitud ya existe con otros datos. Vuelve a preparar el pedido.');return json({id,message:stored.message,demo:stored.demo,url:stored.demo?null:whatsappLink(s.whatsapp,stored.message),total:stored.total});}
const message=[`Hola, VOLTREX DIGITAL. Quiero consultar este pedido:`,id,`Nombre: ${p.name}`,`Contacto: ${p.phone}`,...q.items.map(i=>`${i.quantity} × ${i.name} [${i.sku}] · S/ ${(i.price*i.quantity).toFixed(2)}`),`Subtotal: S/ ${q.subtotal.toFixed(2)}`,`Descuento: S/ ${q.discount.toFixed(2)}`,`Total: S/ ${q.total.toFixed(2)}`,`Pago a coordinar: ${p.method}`,p.email?`Email: ${p.email}`:'',p.note?`Nota: ${p.note}`:'','Solicito confirmar stock, entrega y condiciones antes del pago.'].filter(Boolean).join('\n');
if(!old){const order:Order={id,name:p.name,phone:p.phone,email:p.email,note:p.note,method:p.method,...q,coupon:p.coupon.toUpperCase(),status:'new',demo,createdAt:new Date().toISOString()};await db().prepare('INSERT OR IGNORE INTO orders(id,status,items,payload,created_at) VALUES(?,?,?,?,?)').bind(id,'new',JSON.stringify(q.items),JSON.stringify({...order,fingerprint,message}),order.createdAt).run();}
return json({id,message,demo,url:demo?null:whatsappLink(s.whatsapp,message),total:q.total});
}
if(path.startsWith('admin/')){
const ceo=await requireCEO(req);
if(path==='admin/data'&&req.method==='GET'){const [ps,s,cs,os,subs,log]=await Promise.all([allProducts(true),settings(),coupons(),allOrders(),db().prepare('SELECT * FROM subscribers ORDER BY created_at DESC LIMIT 500').all(),db().prepare('SELECT * FROM audit ORDER BY created_at DESC LIMIT 150').all()]);return json({products:ps,settings:s,coupons:cs,orders:os,subscribers:subs.results,audit:log.results,security:{username:ceo.username,mfa:!!ceo.totp,mustChange:!!ceo.must_change}});}
if(path==='admin/security'&&req.method==='POST'){
await rateLimit(req,'security',10,900);const p=z.object({action:z.enum(['password','mfa-start','mfa-confirm','mfa-disable']),password:z.string().max(200),newPassword:z.string().max(200).optional(),otp:z.string().max(8).optional()}).parse(await body(req));if(!await verifyPassword(p.password,ceo.hash))throw new HttpError(401,'La contraseña actual no es correcta.');
if(p.action==='password'){if(!p.newPassword||p.newPassword.length<16)throw new HttpError(400,'Usa una contraseña de al menos 16 caracteres.');await db().batch([db().prepare('UPDATE ceo SET hash=?,must_change=0 WHERE id=1').bind(await passwordHash(p.newPassword)),db().prepare('DELETE FROM sessions')]);await audit('PASSWORD_CHANGED');return json({ok:true},200,{'Set-Cookie':await newSession(req)});}
if(p.action==='mfa-start'){if(ceo.totp)throw new HttpError(400,'La verificación ya está activada.');const secret=totpSecret();await db().prepare('UPDATE ceo SET pending_totp=? WHERE id=1').bind(secret).run();return json({secret,uri:`otpauth://totp/VOLTREX%20DIGITAL:CEO?secret=${secret}&issuer=VOLTREX%20DIGITAL&algorithm=SHA1&digits=6&period=30`});}
if(p.action==='mfa-disable'&&!(await settings()).demoMode)throw new HttpError(400,'Activa primero el modo demostración para desactivar la verificación.');const secret=p.action==='mfa-confirm'?ceo.pending_totp:ceo.totp;const step=secret?await verifyTotp(secret,p.otp||'',ceo.last_totp):0;if(!step)throw new HttpError(400,'Código de verificación incorrecto.');await db().batch([db().prepare('UPDATE ceo SET totp=?,pending_totp=NULL,last_totp=? WHERE id=1').bind(p.action==='mfa-confirm'?secret:null,step),db().prepare('DELETE FROM sessions')]);await audit(p.action==='mfa-confirm'?'MFA_ENABLED':'MFA_DISABLED');return json({ok:true},200,{'Set-Cookie':await newSession(req)});
}
if(ceo.must_change&&req.method!=='GET')throw new HttpError(403,'Cambia tu contraseña inicial en Seguridad antes de administrar la tienda.');
if(path==='admin/products'&&req.method==='POST'){const p=productSchema.parse(await body(req));const s=await settings();if(!s.categories.some(c=>c.id===p.category))throw new HttpError(400,'Selecciona una categoría existente.');p.updatedAt=new Date().toISOString();if(!p.id)p.id='ZX-'+crypto.randomUUID();const existingSlug=await db().prepare('SELECT id FROM products WHERE slug=? AND id<>?').bind(p.slug,p.id).first();if(existingSlug){p.slug=`${p.slug}-${p.id.toLowerCase().replace(/[^a-z0-9]/g,'').slice(-4)}`;}await db().prepare('INSERT INTO products(id,slug,category,status,stock,payload,updated_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET slug=excluded.slug,category=excluded.category,status=excluded.status,stock=excluded.stock,payload=excluded.payload,updated_at=excluded.updated_at').bind(p.id,p.slug,p.category,p.status,p.stock,JSON.stringify(p),p.updatedAt).run();await audit('PRODUCT_SAVED',p.id);return json({ok:true,product:p});}
if(path==='admin/products'&&req.method==='DELETE'){const p=z.object({id:z.string().optional(),all:z.boolean().optional()}).parse(await body(req));if(p.all){await db().prepare('DELETE FROM products').run();await audit('CATALOG_CLEARED');return json({ok:true});}if(!p.id)throw new HttpError(400,'Falta el identificador del producto a eliminar.');await db().prepare('DELETE FROM products WHERE id=?').bind(p.id).run();await audit('PRODUCT_DELETED',p.id);return json({ok:true});}
if(path==='admin/catalog/import'&&req.method==='POST'){
const raw=await body(req);
let productsToImport:any[]=[];
let settingsToImport:any=null;
let couponsToImport:any[]|null=null;
if(Array.isArray(raw)){productsToImport=raw;}
else if(raw&&typeof raw==='object'){
if(Array.isArray(raw.products))productsToImport=raw.products;
else if(Array.isArray(raw.items))productsToImport=raw.items;
if(raw.settings&&typeof raw.settings==='object')settingsToImport=raw.settings;
if(Array.isArray(raw.coupons))couponsToImport=raw.coupons;
}
if(!productsToImport.length&&!settingsToImport&&!couponsToImport){
throw new HttpError(400,'El archivo JSON no contiene productos ni datos de catálogo válidos.');
}
let currentSettings=await settings();
if(settingsToImport&&Array.isArray(settingsToImport.categories)&&settingsToImport.categories.length){
const existingCatIds=new Set(currentSettings.categories.map((c:any)=>c.id));
const mergedCats=[...currentSettings.categories];
for(const cat of settingsToImport.categories){
if(cat&&cat.id&&!existingCatIds.has(cat.id)){
mergedCats.push({id:cat.id,name:cat.name||cat.id,description:cat.description||''});
existingCatIds.add(cat.id);
}
}
currentSettings={...currentSettings,categories:mergedCats};
await db().prepare('UPDATE configuration SET payload=? WHERE id=?').bind(JSON.stringify(currentSettings),'settings').run();
}
const catIds=new Set(currentSettings.categories.map((c:any)=>c.id));
const fallbackCat=currentSettings.categories[0]?.id||'cuentas-streaming';
const validProducts:any[]=[];
for(const rawP of productsToImport){
if(!rawP||typeof rawP!=='object')continue;
const name=String(rawP.name||'Producto Importado').trim();
const id=String(rawP.id||('ZX-'+crypto.randomUUID()));
let slug=String(rawP.slug||name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,''));
if(!slug||slug.length<2)slug='prod-'+id.toLowerCase().replace(/[^a-z0-9]/g,'').slice(-6);
let category=String(rawP.category||fallbackCat);
if(!catIds.has(category)){
const newCat={id:category,name:category.replace(/[-_]/g,' ').toUpperCase(),description:'Categoría importada'};
currentSettings.categories.push(newCat);
catIds.add(category);
await db().prepare('UPDATE configuration SET payload=? WHERE id=?').bind(JSON.stringify(currentSettings),'settings').run();
}
const price=typeof rawP.price==='number'&&rawP.price>0?rawP.price:(Number(rawP.price)>0?Number(rawP.price):1);
const originalPrice=typeof rawP.originalPrice==='number'&&rawP.originalPrice>=0?rawP.originalPrice:(Number(rawP.originalPrice)>=0?Number(rawP.originalPrice):0);
const stock=typeof rawP.stock==='number'?Math.max(0,Math.floor(rawP.stock)):(Number(rawP.stock)>=0?Math.floor(Number(rawP.stock)):10);
const status=['published','draft','archived'].includes(rawP.status)?rawP.status:'published';
const updatedAt=rawP.updatedAt||new Date().toISOString();
const normalizedP={
...rawP,
id,
slug,
name,
category,
subtitle:String(rawP.subtitle||''),
description:String(rawP.description||''),
price,
originalPrice,
stock,
duration:String(rawP.duration||'30 días'),
region:String(rawP.region||'Global'),
delivery:String(rawP.delivery||'Entrega digital a coordinar'),
warranty:String(rawP.warranty||'Garantía oficial'),
features:Array.isArray(rawP.features)?rawP.features.map(String):['Acceso completo autorizado','Garantía de reposición','Soporte prioritario'],
gallery:Array.isArray(rawP.gallery)?rawP.gallery.map(String):[],
icon:String(rawP.icon||'sparkles'),
color:typeof rawP.color==='string'&&/^#[0-9a-fA-F]{6}$/.test(rawP.color)?rawP.color:'#b3e6d2',
badge:String(rawP.badge||''),
featured:Boolean(rawP.featured),
demo:Boolean(rawP.demo),
authorized:true,
status,
updatedAt
};
validProducts.push(normalizedP);
}
const BATCH_SIZE=50;
for(let i=0;i<validProducts.length;i+=BATCH_SIZE){
const chunk=validProducts.slice(i,i+BATCH_SIZE);
const stmts=chunk.map(p=>
db().prepare('INSERT INTO products(id,slug,category,status,stock,payload,updated_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET slug=excluded.slug,category=excluded.category,status=excluded.status,stock=excluded.stock,payload=excluded.payload,updated_at=excluded.updated_at')
.bind(p.id,p.slug,p.category,p.status,p.stock,JSON.stringify(p),p.updatedAt)
);
await db().batch(stmts);
}
if(couponsToImport&&Array.isArray(couponsToImport)){
await db().prepare('UPDATE configuration SET payload=? WHERE id=?').bind(JSON.stringify(couponsToImport),'coupons').run();
}
await audit('CATALOG_IMPORTED',`${validProducts.length} productos importados`);
return json({ok:true,count:validProducts.length});
}
if(path==='admin/categories'&&req.method==='POST'){const p=z.object({categories:categoriesSchema}).parse(await body(req));const s=await settings();const ps=await allProducts(true);if(ps.some(v=>v.status!=='archived'&&!p.categories.some(c=>c.id===v.category)))throw new HttpError(400,'Reasigna los productos antes de eliminar su categoría.');await db().prepare('UPDATE configuration SET payload=? WHERE id=?').bind(JSON.stringify({...s,categories:p.categories}),'settings').run();await audit('CATEGORIES_UPDATED');return json({ok:true,categories:p.categories});}
if(path==='admin/settings'&&req.method==='POST'){const p=settingsSchema.parse(await body(req));if(!p.demoMode&&!ceo.totp)throw new HttpError(400,'Activa la verificación de dos pasos antes de abrir pedidos reales.');const ps=await allProducts(true);if(ps.some(v=>v.status!=='archived'&&!p.categories.some(c=>c.id===v.category)))throw new HttpError(400,'Reasigna los productos antes de eliminar su categoría.');await db().prepare('UPDATE configuration SET payload=? WHERE id=?').bind(JSON.stringify(p),'settings').run();await audit('SETTINGS_UPDATED');return json({ok:true});}
if(path==='admin/coupons'&&req.method==='POST'){const p=couponSchema.parse(await body(req));await db().prepare('UPDATE configuration SET payload=? WHERE id=?').bind(JSON.stringify(p),'coupons').run();await audit('COUPONS_UPDATED');return json({ok:true});}
if(path==='admin/orders'&&req.method==='POST'){const p=z.object({id:z.string(),status:z.enum(['pending','completed','cancelled'])}).parse(await body(req));const row=await db().prepare('SELECT payload,status FROM orders WHERE id=?').bind(p.id).first<{payload:string;status:string}>();if(!row)throw new HttpError(404,'Pedido no encontrado.');if(row.status==='completed'||row.status==='cancelled')throw new HttpError(400,'Este pedido ya está cerrado.');if(p.status==='completed'&&JSON.parse(row.payload).demo)throw new HttpError(400,'Un pedido de prueba no se contabiliza como venta.');if(p.status==='completed'){
const items=JSON.parse(row.payload).items as {id:string;quantity:number}[];
await db().batch([
db().prepare(`INSERT INTO sale_commits (order_id,valid)
 SELECT id, CASE WHEN status IN ('new','pending') AND json_extract(payload,'$.demo')=0
 AND NOT EXISTS (SELECT 1 FROM json_each(orders.items) AS item
 LEFT JOIN products AS product ON product.id=json_extract(item.value,'$.id')
 WHERE product.id IS NULL OR product.stock<json_extract(item.value,'$.quantity'))
 THEN 1 ELSE 0 END FROM orders WHERE id=?`).bind(p.id),
...items.map(item=>db().prepare('UPDATE products SET stock=stock-? WHERE id=?').bind(item.quantity,item.id)),
db().prepare("UPDATE orders SET status='completed' WHERE id=?").bind(p.id)
]);
}else{const updated=await db().prepare("UPDATE orders SET status=? WHERE id=? AND status IN ('new','pending')").bind(p.status,p.id).run();if(!updated.meta.changes)throw new HttpError(409,'El estado del pedido ha cambiado. Actualiza la lista.');}await audit('ORDER_'+p.status.toUpperCase(),p.id);return json({ok:true});}
if(path==='admin/orders'&&req.method==='DELETE'){const p=z.object({id:z.string().optional(),all:z.boolean().optional()}).parse(await body(req));if(p.all){await db().prepare('DELETE FROM orders').run();await audit('ORDERS_CLEARED');return json({ok:true});}if(!p.id)throw new HttpError(400,'Falta el identificador del pedido a eliminar.');await db().prepare('DELETE FROM orders WHERE id=?').bind(p.id).run();await audit('ORDER_DELETED',p.id);return json({ok:true});}
if(path==='admin/audit'&&req.method==='DELETE'){await db().prepare('DELETE FROM audit').run();return json({ok:true});}
if(path==='admin/subscribers'&&req.method==='DELETE'){const p=z.object({email:z.string().email()}).parse(await body(req));await db().prepare('DELETE FROM subscribers WHERE email=?').bind(p.email).run();await audit('SUBSCRIBER_REMOVED');return json({ok:true});}
if(path==='admin/upload'&&req.method==='POST'){
const type=req.headers.get('content-type')||'';if(!['image/png','image/jpeg','image/webp'].includes(type))throw new HttpError(400,'Solo se permiten PNG, JPG y WebP.');const size=Number(req.headers.get('content-length'));if(size>5*1024*1024)throw new HttpError(413,'Máximo 5 MB por imagen.');const reader=req.body?.getReader();if(!reader)throw new HttpError(400,'Imagen vacía.');const parts:Uint8Array[]=[];let total=0;while(true){const v=await reader.read();if(v.done)break;total+=v.value.length;if(total>5*1024*1024){await reader.cancel();throw new HttpError(413,'Máximo 5 MB por imagen.');}parts.push(v.value);}const bytes=new Uint8Array(total);let n=0;for(const b of parts){bytes.set(b,n);n+=b.length;}const png=bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71;const jpg=bytes[0]===255&&bytes[1]===216&&bytes[2]===255;const webp=new TextDecoder().decode(bytes.slice(0,4))==='RIFF'&&new TextDecoder().decode(bytes.slice(8,12))==='WEBP';if(!(type==='image/png'&&png||type==='image/jpeg'&&jpg||type==='image/webp'&&webp))throw new HttpError(400,'El archivo no coincide con su formato.');const key=crypto.randomUUID()+'.'+(png?'png':jpg?'jpg':'webp');const b=runtime().BUCKET;let savedToR2=false;if(b&&typeof b.put==='function'){try{await b.put(key,bytes,{httpMetadata:{contentType:type}});savedToR2=true;}catch(err){console.warn('R2 put error, falling back to D1',err);}}if(!savedToR2){let binary='';for(let i=0;i<bytes.length;i++)binary+=String.fromCharCode(bytes[i]);const b64=btoa(binary);await db().prepare('CREATE TABLE IF NOT EXISTS media (key TEXT PRIMARY KEY, content_type TEXT NOT NULL, data TEXT NOT NULL, created_at TEXT NOT NULL)').run();await db().prepare('INSERT INTO media(key,content_type,data,created_at) VALUES(?,?,?,?)').bind(key,type,b64,new Date().toISOString()).run();}await audit('IMAGE_UPLOADED',key);return json({url:'/api/media/'+key});
}
}
throw new HttpError(404,'Ruta no encontrada.');
}catch(e){if(e instanceof HttpError||(typeof e==='object'&&e!==null&&'status' in e&&typeof (e as any).status==='number')){return json({error:(e as any).message},(e as any).status);}if(e instanceof z.ZodError||(e as any)?.name==='ZodError'||Array.isArray((e as any)?.issues)){const issues=(e as any).issues;const msg=Array.isArray(issues)?issues.map((i:any)=>i.message).join(' '):(e as any).message;return json({error:msg||'Error de validación en los datos.'},400);}const message=e instanceof Error?e.message:String(e);if(message.includes('UNIQUE'))return json({error:'Ese identificador o slug ya existe en el catálogo. Usa otro nombre o SKU.'},409);if(message.includes('stock_insuficiente')||message.includes('sale_is_valid'))return json({error:'Stock insuficiente. Actualiza el inventario antes de confirmar.'},409);if(message.includes('Stock')||message.includes('cupón')||message.includes('carrito')||message.includes('autorización')||message.includes('categoría'))return json({error:message},400);console.error('VOLTREX_API_ERROR',message);return json({error:message||'No se pudo completar la operación. Vuelve a intentarlo.'},400);}}
export const GET=handle;export const POST=handle;export const DELETE=handle;
