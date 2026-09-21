'use client';
export default function ErrorPage({reset}:{error:Error;reset:()=>void}){return <main className="wrap legal-section"><h1>No pudimos cargar esta página.</h1><p>Inténtalo de nuevo. Tu carrito sigue guardado en este navegador.</p><button className="button primary" onClick={reset}>Reintentar</button></main>}
