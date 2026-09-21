import type {Metadata} from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'ZENTRIX DIGITAL · Marketplace Oficial de Productos Digitales',
    template: '%s | ZENTRIX DIGITAL',
  },
  description: 'Descubre cuentas streaming, licencias de software original, herramientas de IA, cursos y productos digitales autorizados con entrega inmediata y garantía.',
  icons: {icon: '/favicon.svg'},
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="es" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Orbitron:wght@500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
