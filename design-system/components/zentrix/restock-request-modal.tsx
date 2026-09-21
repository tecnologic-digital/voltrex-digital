"use client";

import { useState, useEffect } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Package, Send, Phone, MessageSquare, Mail, CheckCircle2,
  AlertCircle, X, Sparkles, ShieldCheck,
} from "lucide-react";
import { useStore } from "@/store/use-store";
import { cn } from "@/lib/utils";

export function RestockRequestModal() {
  const { restockModalOpen, restockProductName, closeRestockModal } = useStore();
  const [clientName, setClientName] = useState("");
  const [contactChannel, setContactChannel] = useState<"whatsapp" | "telegram" | "email">("whatsapp");
  const [contactValue, setContactValue] = useState("");
  const [productName, setProductName] = useState("");
  const [requestedBatch, setRequestedBatch] = useState(10);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (restockModalOpen) {
      setProductName(restockProductName || "");
      setSuccess(false);
      setError("");
    }
  }, [restockModalOpen, restockProductName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !contactValue.trim() || !productName.trim()) {
      setError("Por favor completa tu nombre, medio de contacto y el producto deseado.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/restocks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName: clientName.trim(),
          contactChannel,
          contactValue: contactValue.trim(),
          productName: productName.trim(),
          requestedBatch: Number(requestedBatch) || 1,
          notes: notes.trim() || null,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSuccess(true);
      } else {
        setError(data.error || "No se pudo registrar la solicitud.");
      }
    } catch (err) {
      console.error("Error creating restock request:", err);
      setError("Error de conexión con el servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={restockModalOpen} onOpenChange={(o) => !o && closeRestockModal()}>
      <DialogContent className="max-w-lg p-0 gap-0 overflow-hidden bg-white text-slate-900 rounded-2xl shadow-2xl">
        <DialogHeader className="sr-only">
          <DialogTitle>Solicitud de Lote o Restock</DialogTitle>
          <DialogDescription>Formulario para solicitar pedidos mayoristas o reposición de stock</DialogDescription>
        </DialogHeader>

        {/* Gradient Header */}
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 p-6 text-white relative">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="size-11 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center text-white border border-white/20 shadow-inner">
                <Package className="size-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold leading-tight">Solicitud de Lote / Restock</h3>
                <p className="text-xs text-blue-100 mt-0.5">
                  Pide stock para productos agotados o compras mayoristas
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={closeRestockModal}
              className="size-8 text-white/80 hover:text-white hover:bg-white/10 rounded-lg -mt-1 -mr-2"
            >
              <X className="size-4" />
            </Button>
          </div>
        </div>

        {success ? (
          <div className="p-8 text-center space-y-4">
            <div className="size-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="size-9" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-slate-900">¡Solicitud Registrada con Éxito!</h4>
              <p className="text-xs text-slate-600 mt-1 max-w-sm mx-auto leading-relaxed">
                Tu pedido para <span className="font-semibold text-slate-900">{requestedBatch} unidades</span> de{" "}
                <span className="font-semibold text-slate-900">{productName}</span> ha sido guardado en la base de datos y notificado al equipo directivo.
              </p>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-500 text-left space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-400">Canal:</span>
                <span className="font-medium text-slate-700 capitalize">{contactChannel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Contacto:</span>
                <span className="font-mono text-slate-800">{contactValue}</span>
              </div>
            </div>
            <Button
              onClick={closeRestockModal}
              className="w-full h-10 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl"
            >
              Entendido, cerrar
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* Info notice */}
            <div className="p-3 bg-blue-50 border-l-4 border-blue-500 rounded-r-xl text-xs text-blue-800 flex items-center gap-2">
              <Sparkles className="size-4 text-blue-600 shrink-0" />
              <span>Un asesor comercial revisará el stock y te contactará con los precios y tiempos de entrega.</span>
            </div>

            {/* Product & Quantity */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <Label htmlFor="req-prod" className="text-xs font-semibold text-slate-700 mb-1 block">
                  Producto Solicitado
                </Label>
                <Input
                  id="req-prod"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="Ej. Netflix Premium 4K"
                  className="h-10 text-sm"
                  required
                />
              </div>

              <div>
                <Label htmlFor="req-qty" className="text-xs font-semibold text-slate-700 mb-1 block">
                  Cantidad (Lote)
                </Label>
                <Input
                  id="req-qty"
                  type="number"
                  min="1"
                  max="1000"
                  value={requestedBatch}
                  onChange={(e) => setRequestedBatch(Math.max(1, parseInt(e.target.value) || 1))}
                  className="h-10 text-sm font-semibold"
                  required
                />
              </div>
            </div>

            {/* Client Name */}
            <div>
              <Label htmlFor="req-name" className="text-xs font-semibold text-slate-700 mb-1 block">
                Tu Nombre o Nombre de Empresa
              </Label>
              <Input
                id="req-name"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Ej. Juan Pérez / Agencia Digital"
                className="h-10 text-sm"
                required
              />
            </div>

            {/* Contact Channel Selector */}
            <div>
              <Label className="text-xs font-semibold text-slate-700 mb-1.5 block">
                Canal de Contacto Preferido
              </Label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setContactChannel("whatsapp")}
                  className={cn(
                    "flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-semibold transition-all",
                    contactChannel === "whatsapp"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-700 shadow-sm"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  )}
                >
                  <Phone className="size-3.5 text-emerald-600" />
                  WhatsApp
                </button>

                <button
                  type="button"
                  onClick={() => setContactChannel("telegram")}
                  className={cn(
                    "flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-semibold transition-all",
                    contactChannel === "telegram"
                      ? "bg-blue-50 border-blue-500 text-blue-700 shadow-sm"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  )}
                >
                  <Send className="size-3.5 text-blue-600" />
                  Telegram
                </button>

                <button
                  type="button"
                  onClick={() => setContactChannel("email")}
                  className={cn(
                    "flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-semibold transition-all",
                    contactChannel === "email"
                      ? "bg-purple-50 border-purple-500 text-purple-700 shadow-sm"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  )}
                >
                  <Mail className="size-3.5 text-purple-600" />
                  Correo
                </button>
              </div>
            </div>

            {/* Contact Value */}
            <div>
              <Label htmlFor="req-val" className="text-xs font-semibold text-slate-700 mb-1 block">
                {contactChannel === "whatsapp" && "Número de WhatsApp con código de país (ej. +573001234567)"}
                {contactChannel === "telegram" && "Usuario de Telegram (ej. @tu_usuario)"}
                {contactChannel === "email" && "Correo Electrónico Oficial"}
              </Label>
              <Input
                id="req-val"
                value={contactValue}
                onChange={(e) => setContactValue(e.target.value)}
                placeholder={
                  contactChannel === "whatsapp"
                    ? "+573001234567"
                    : contactChannel === "telegram"
                    ? "@usuario_telegram"
                    : "contacto@correo.com"
                }
                className="h-10 text-sm"
                required
              />
            </div>

            {/* Optional Notes */}
            <div>
              <Label htmlFor="req-notes" className="text-xs font-semibold text-slate-700 mb-1 block">
                Notas adicionales (Opcional)
              </Label>
              <Textarea
                id="req-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Especifica detalles de facturación, urgencia o requerimientos técnicos..."
                className="text-xs resize-none"
              />
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="size-4 shrink-0" />
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Enviando solicitud...
                </>
              ) : (
                <>
                  <Send className="size-4" />
                  Enviar Solicitud de Lote
                </>
              )}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
