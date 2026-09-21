import Admin from '@/components/zentrix/admin';
export const dynamic='force-dynamic';
export const metadata={title:'Panel CEO',robots:{index:false,follow:false}};
export default async function Page({params}:{params:Promise<{path?:string[]}>}){const {path}=await params;return <Admin section={path?.[0]||''}/>;}
