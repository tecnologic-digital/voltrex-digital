"use client";

import { useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import {
  X, FileText, Info, Phone, Send, ShieldCheck, BadgeCheck, Copy, Check,
} from "lucide-react";
import { useStore } from "@/store/use-store";

export function RequestPreviewDialog() {
  const { requestPreview, closeRequestPreview, closeDetail, contactConfig, appliedCoupon } = useStore();
  const [channel, setChannel] = useState<"whatsapp" | "telegram">("whatsapp");
  const [copied, setCopied] = useState(false);

  if (!requestPreview) return null;

  const { products } = requestPreview;
  const rawSubtotal = products.reduce((s, p) => s + p.price * p.quantity, 0);
  const discountAmount = appliedCoupon ? (rawSubtotal * appliedCoupon.discount) / 100 : 0;
  const finalSubtotal = Math.max(0, rawSubtotal - discountAmount);
  const currency = products[0]?.currency || "USD";
  const penSubtotal = (finalSubtotal * 3.5).toFixed(2);

  const messageLines = [
    "Hola Zentrix Digital! Me gustaría realizar el siguiente pedido:",
    "",
    ...products.map(
      (p, i) =>
        `${i + 1}. *${p.name}*\n   SKU: ${p.sku}\n   Cantidad: ${p.quantity} un.\n   Precio: $${(p.price * p.quantity).toFixed(2)} ${p.currency}`
    ),
    "",
    ...(appliedCoupon ? [`🎟️ *Cupón Aplicado:* ${appliedCoupon.code} (-${appliedCoupon.discount}%)`] : []),
    `💰 *Subtotal informativo:* $${finalSubtotal.toFixed(2)} ${currency} (S/ ${penSubtotal} PEN)`,
    "",
    "¿Tienen disponibilidad para entrega inmediata?",
  ];

  const message = messageLines.join("\n");
  const encodedMessage = encodeURIComponent(message);

  const rawPhone = (contactConfig?.supportWhatsapp || "+51 935 245 236").replace(/[^0-9]/g, "");
  const rawTelegram = (contactConfig?.supportTelegram || "@zentrix_soporte").replace("@", "");

  const whatsappUrl = `https://wa.me/${rawPhone}?text=${encodedMessage}`;
  const telegramUrl = `https://t.me/${rawTelegram}?text=${encodedMessage}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(message);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenApp = () => {
    const url = channel === "whatsapp" ? whatsappUrl : telegramUrl;
    window.open(url, "_blank", "noopener,noreferrer");
    closeRequestPreview();
    closeDetail();
  };

  return (
    <Dialog open={!!requestPreview} onOpenChange={(o) => !o && closeRequestPreview()}>
      <DialogContent className="max-w-lg p-0 gap-0 overflow-hidden bg-white text-slate-900 rounded-3xl shadow-2xl border border-slate-200">
        <DialogHeader className="sr-only">
          <DialogTitle>Preparar Solicitud</DialogTitle>
          <DialogDescription>Revisa los detalles antes de enviar el mensaje</DialogDescription>
        </DialogHeader>

        {/* Header */}
        <div className="px-6 pt-6 pb-4 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="size-11 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shadow-sm">
              <FileText className="size-6" />
            </div>
            <div>
              <h2 className="text-lg font-display font-black text-slate-900">Preparar Solicitud</h2>
              <p className="text-xs text-slate-500">Revisa los detalles antes de enviar el mensaje</p>
            </div>
          </div>
          <button
            onClick={closeRequestPreview}
            className="size-8 text-slate-400 hover:text-slate-700 rounded-lg flex items-center justify-center cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Recipient Provider Destination Card */}
          <div className="p-3.5 bg-gradient-to-r from-blue-50/90 via-sky-50/70 to-indigo-50/80 border border-blue-200/80 rounded-2xl flex items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="size-11 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center font-black text-sm font-mono shadow-md">
                ZT
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-xs sm:text-sm text-slate-900 font-display">Zentrix Oficial</span>
                  <span className="px-1.5 py-0.5 text-[9px] bg-blue-100 text-blue-800 rounded-md font-bold flex items-center gap-0.5">
                    <BadgeCheck className="size-2.5" /> Verificado
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 font-mono mt-0.5 flex items-center gap-1">
                  <Phone className="size-3 text-emerald-600" /> WhatsApp: {contactConfig?.supportWhatsapp || "+51 935 245 236"}
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-lg inline-block">
                Atención Directa
              </span>
              <span className="text-[10px] text-slate-500 font-bold block mt-1">
                ⚡ Responde en ~5 min
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-3 bg-blue-50/80 border border-blue-100 rounded-xl text-xs text-blue-800 font-display font-medium">
            <ShieldCheck className="size-4 text-blue-600 shrink-0" />
            <span>Solicitud directa con el proveedor asignado. Recibirás atención inmediata en tu canal preferido.</span>
          </div>

          {/* Channel Selector */}
          <div>
            <label className="block text-xs font-display font-bold uppercase tracking-wider text-slate-700 mb-2">
              Canal de envío:
            </label>
            <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setChannel("whatsapp")}
                className={`py-2.5 rounded-lg text-xs font-display font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  channel === "whatsapp"
                    ? "bg-white text-emerald-600 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Phone className="size-3.5" /> WhatsApp
              </button>
              <button
                type="button"
                onClick={() => setChannel("telegram")}
                className={`py-2.5 rounded-lg text-xs font-display font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  channel === "telegram"
                    ? "bg-white text-sky-600 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Send className="size-3.5" /> Telegram
              </button>
            </div>
          </div>

          {/* Message Preview */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-display font-bold uppercase tracking-wider text-slate-700">
                Vista previa del mensaje:
              </label>
              <button
                type="button"
                onClick={handleCopy}
                className="text-[11px] text-blue-600 hover:underline font-semibold flex items-center gap-1 font-display cursor-pointer"
              >
                {copied ? <Check className="size-3 text-emerald-600" /> : <Copy className="size-3" />}
                <span>{copied ? "Copiado!" : "Copiar"}</span>
              </button>
            </div>
            <pre className="w-full bg-slate-900 text-slate-200 text-xs font-mono p-4 rounded-xl max-h-48 overflow-y-auto whitespace-pre-wrap border border-slate-800 leading-relaxed no-scrollbar">
              {message}
            </pre>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={closeRequestPreview}
              className="flex-1 py-3 border border-slate-200 rounded-xl text-xs font-display font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleOpenApp}
              className={`flex-1 py-3 text-white rounded-xl text-xs font-display font-bold shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-all ${
                channel === "whatsapp"
                  ? "bg-[#25D366] hover:bg-emerald-600 shadow-emerald-600/30"
                  : "bg-[#229ED9] hover:bg-sky-600 shadow-sky-600/30"
              }`}
            >
              <Send className="size-4" />
              <span>Abrir {channel === "whatsapp" ? "WhatsApp" : "Telegram"}</span>
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
