const enc=new TextEncoder();
export const hex=(a:ArrayBuffer)=>Array.from(new Uint8Array(a),x=>x.toString(16).padStart(2,'0')).join('');
const unhex=(s:string)=>Uint8Array.from(s.match(/.{2}/g)??[],x=>parseInt(x,16));
export const randomToken=()=>hex(crypto.getRandomValues(new Uint8Array(32)).buffer);
export const digest=async(s:string)=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));
export function equal(a:string,b:string){let d=a.length^b.length;for(let i=0;i<Math.max(a.length,b.length);i++)d|=(a.charCodeAt(i)||0)^(b.charCodeAt(i)||0);return d===0;}
export async function passwordHash(password:string,salt=hex(crypto.getRandomValues(new Uint8Array(16)).buffer)){
const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:unhex(salt),iterations:100000},key,256);
return `pbkdf2-sha256$100000$${salt}$${hex(bits)}`;
}
export async function verifyPassword(password:string,hash:string){const parts=hash.split('$');if(parts.length!==4||parts[0]!=='pbkdf2-sha256'||parts[1]!=='100000'||!/^[a-f0-9]{32}$/.test(parts[2]))return false;return equal(await passwordHash(password,parts[2]),hash);}
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export function totpSecret(){return Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>alphabet[x%32]).join('');}
export async function totpCode(secret:string,step:number){let bits='';for(const c of secret)bits+=alphabet.indexOf(c).toString(2).padStart(5,'0');const bytes=Uint8Array.from(bits.match(/.{8}/g)??[],b=>parseInt(b,2));const counter=new ArrayBuffer(8);new DataView(counter).setBigUint64(0,BigInt(step));const key=await crypto.subtle.importKey('raw',bytes,{name:'HMAC',hash:'SHA-1'},false,['sign']);const mac=new Uint8Array(await crypto.subtle.sign('HMAC',key,counter));const off=mac[19]&15;const n=((mac[off]&127)<<24)|(mac[off+1]<<16)|(mac[off+2]<<8)|mac[off+3];return (n%1000000).toString().padStart(6,'0');}
export async function verifyTotp(secret:string,code:string,last=0){const step=Math.floor(Date.now()/30000);for(const n of [step-1,step,step+1])if(n>last&&equal(await totpCode(secret,n),code))return n;return 0;}
