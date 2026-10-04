import {env} from 'cloudflare:workers';
import {demoProducts,defaultSettings,demoCoupons} from '../defaults';
import type {Product,Settings,Coupon,Order} from '../types';
export const runtime=()=>env as unknown as {DB:D1Database;BUCKET:R2Bucket;CEO_USERNAME?:string;CEO_PASSWORD_HASH?:string};
export const db=()=>runtime().DB;
export async function initialize(){
await db().prepare('CREATE TABLE IF NOT EXISTS media (key TEXT PRIMARY KEY, content_type TEXT NOT NULL, data TEXT NOT NULL, created_at TEXT NOT NULL)').run();
const exists=await db().prepare('SELECT id,payload FROM configuration WHERE id=?').bind('settings').first<{id:string;payload:string}>();
if(!exists){await db().batch([
db().prepare('INSERT OR IGNORE INTO configuration (id,payload) VALUES (?,?)').bind('settings',JSON.stringify(defaultSettings)),
db().prepare('INSERT OR IGNORE INTO configuration (id,payload) VALUES (?,?)').bind('coupons',JSON.stringify(demoCoupons)),
...demoProducts.map(p=>db().prepare('INSERT OR IGNORE INTO products (id,slug,category,status,stock,payload,updated_at) VALUES (?,?,?,?,?,?,?)').bind(p.id,p.slug,p.category,p.status,p.stock,JSON.stringify(p),p.updatedAt))]);}
else{try{const s=JSON.parse(exists.payload) as Settings;let changed=false;if(s.brand==='ZENTRIX DIGITAL'){s.brand='VOLTREX DIGITAL';changed=true;}if(!s.demoMode&&(!s.whatsapp||!s.businessName||!s.email||!s.rateDate)){s.demoMode=true;changed=true;}if(changed){await db().prepare('UPDATE configuration SET payload=? WHERE id=?').bind(JSON.stringify(s),'settings').run();}}catch(e){console.warn('Error auto-repairing settings in initialize',e);}}
const {CEO_USERNAME,CEO_PASSWORD_HASH}=runtime();
if(CEO_USERNAME&&CEO_PASSWORD_HASH){
 await db().prepare('INSERT OR IGNORE INTO ceo (id,username,hash,must_change,last_totp) VALUES (1,?,?,1,0)').bind(CEO_USERNAME,CEO_PASSWORD_HASH).run();
 // Solo el operador puede renovar una contraseña inicial aún no reemplazada.
 // Una cuenta cuyo dueño ya eligió contraseña (must_change=0) jamás se sobrescribe.
 const initial=await db().prepare('SELECT id FROM ceo WHERE id=1 AND must_change=1 AND hash<>?').bind(CEO_PASSWORD_HASH).first();
 if(initial)await db().batch([
  db().prepare('DELETE FROM sessions WHERE EXISTS (SELECT 1 FROM ceo WHERE id=1 AND must_change=1 AND hash<>?)').bind(CEO_PASSWORD_HASH),
  db().prepare('UPDATE ceo SET hash=? WHERE id=1 AND must_change=1 AND hash<>?').bind(CEO_PASSWORD_HASH,CEO_PASSWORD_HASH)
 ]);
}

}
export async function config<T>(id:string){const row=await db().prepare('SELECT payload FROM configuration WHERE id=?').bind(id).first<{payload:string}>();if(!row)throw new Error('Configuración no disponible');return JSON.parse(row.payload) as T;}
export const settings=async()=>{const s=await config<Settings>('settings');if(!s.demoMode&&(!s.whatsapp||!s.businessName||!s.email||!s.rateDate)){return {...s,demoMode:true};}return s;};
export const coupons=()=>config<Coupon[]>('coupons');
export async function allProducts(admin=false){const {results}=await db().prepare(admin?'SELECT * FROM products ORDER BY updated_at DESC':'SELECT * FROM products WHERE status=? ORDER BY updated_at DESC').bind(...(admin?[]:['published'])).all<{payload:string;stock:number;status:Product['status']}>();return results.map(r=>({...JSON.parse(r.payload),stock:r.stock,status:r.status}) as Product);}
export async function allOrders(){const {results}=await db().prepare('SELECT payload,status FROM orders ORDER BY created_at DESC LIMIT 300').all<{payload:string;status:Order['status']}>();return results.map(r=>({...JSON.parse(r.payload),status:r.status}) as Order);}
export async function audit(action:string,target=''){await db().prepare('INSERT INTO audit(id,action,target,created_at) VALUES(?,?,?,?)').bind(crypto.randomUUID(),action,target,new Date().toISOString()).run();}
