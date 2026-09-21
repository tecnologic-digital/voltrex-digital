import {notFound} from 'next/navigation';
import Storefront from '@/components/zentrix/storefront';
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(!["privacidad","terminos","devoluciones","cookies"].includes(slug))notFound();return <Storefront view="legal" slug={slug}/>;}
