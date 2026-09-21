import type {Product,CartItem,Coupon,OrderItem,Settings} from './types';
export function quote(products:Product[],cart:CartItem[],coupons:Coupon[],code:string,now=Date.now()){
const merged=new Map<string,number>();for(const item of cart)merged.set(item.id,(merged.get(item.id)||0)+item.quantity);
const items:OrderItem[]=[];
for(const [id,quantity]of merged){const p=products.find(p=>p.id===id&&p.status==='published');if(!p)throw new Error('Un producto ya no está disponible. Actualiza tu carrito.');if(!Number.isInteger(quantity)||quantity<1||quantity>50||quantity>p.stock)throw new Error(`Stock insuficiente para ${p.name}.`);items.push({id,name:p.name,sku:p.id,quantity,price:p.price,demo:p.demo});}
if(!items.length)throw new Error('Tu carrito está vacío.');
const subtotal=items.reduce((n,p)=>n+Math.round(p.price*100)*p.quantity,0);let discount=0;
if(code){const c=coupons.find(c=>c.code===code.toUpperCase().trim()&&c.active&&Date.parse(c.expires+'T23:59:59Z')>=now);if(!c)throw new Error('El cupón no existe o ha vencido.');if(subtotal<Math.round(c.minimum*100))throw new Error(`El cupón requiere un mínimo de S/ ${c.minimum.toFixed(2)}.`);discount=Math.round(subtotal*c.percent/100);}
return {items,subtotal:subtotal/100,discount:discount/100,total:(subtotal-discount)/100};
}
export function whatsappLink(number:string,message:string){if(!/^[1-9]\d{7,14}$/.test(number))return null;return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;}
export function displayPrice(value:number,currency:string,settings:Settings){return currency==='USD'?`US$ ${(value/settings.usdRate).toFixed(2)}`:`S/ ${value.toFixed(2)}`;}
