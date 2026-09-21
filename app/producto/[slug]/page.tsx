import Storefront from '@/components/zentrix/storefront';
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;return <Storefront view="product" slug={slug}/>;}
