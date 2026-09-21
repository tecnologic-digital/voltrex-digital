import type { Metadata } from "next";
import { Inter, Geist_Mono, Orbitron, Oxanium } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
  display: "swap",
});

const oxanium = Oxanium({
  variable: "--font-oxanium",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Zentrix Digital — Marketplace de Productos Digitales Autorizados",
  description:
    "Descubre productos digitales autorizados: streaming, cursos, software, IA, gift cards y más. Proveedores verificados, stock en tiempo real y atención directa por WhatsApp y Telegram.",
  keywords: [
    "Zentrix Digital",
    "marketplace digital",
    "productos digitales",
    "streaming",
    "cursos online",
    "software legal",
    "gift cards",
    "VPN",
    "inteligencia artificial",
  ],
  authors: [{ name: "Zentrix Digital" }],
  icons: {
    icon: "/logo.png",
  },
  openGraph: {
    title: "Zentrix Digital",
    description: "Marketplace de productos digitales autorizados",
    siteName: "Zentrix Digital",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${orbitron.variable} ${oxanium.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
