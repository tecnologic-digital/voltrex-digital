import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:{default:'ZENTRIX DIGITAL · Tu próximo nivel empieza aquí',template:'%s | ZENTRIX DIGITAL'},description:'Descubre licencias, inteligencia artificial, cursos y productos digitales. Explora sin registrarte y coordina tu pedido por WhatsApp.',icons:{icon:'/favicon.svg'}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="es" className="dark"><body>{children}</body></html>}
