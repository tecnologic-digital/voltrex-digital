"use client";

import { useState, useEffect, useTransition } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  X, Lock, UserCog, Store, ShieldCheck, Eye, EyeOff, KeyRound,
} from "lucide-react";
import { useStore } from "@/store/use-store";
import { cn } from "@/lib/utils";

// Demo credentials (in production this would be a real backend auth)
const CREDENTIALS = {
  ceo: { pin: "zentrix2026", label: "CEO / Administrador" },
  provider: { pin: "proveedor2026", label: "Proveedor" },
};

export function LoginDialog() {
  const { loginOpen, loginTarget, closeLogin, login } = useStore();
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [, startTransition] = useTransition();

  useEffect(() => {
    if (loginOpen) {
      startTransition(() => {
        setPin("");
        setError("");
        setShowPin(false);
      });
    }
  }, [loginOpen, startTransition]);

  if (!loginTarget) return null;

  const targetConfig = CREDENTIALS[loginTarget];
  const isCeo = loginTarget === "ceo";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    setTimeout(() => {
      if (pin === targetConfig.pin) {
        login(loginTarget);
        setLoading(false);
      } else {
        setError("PIN incorrecto. Verifica e intenta nuevamente.");
        setLoading(false);
      }
    }, 400);
  };

  return (
    <Dialog open={loginOpen} onOpenChange={(o) => !o && closeLogin()}>
      <DialogContent className="max-w-md p-0 gap-0 overflow-hidden">
        <DialogHeader className="sr-only">
          <DialogTitle>Acceso {isCeo ? "CEO" : "Proveedor"}</DialogTitle>
          <DialogDescription>{targetConfig.label}</DialogDescription>
        </DialogHeader>
        {/* Header with gradient */}
        <div className={cn(
          "px-6 pt-6 pb-5 text-white relative overflow-hidden",
          isCeo
            ? "bg-gradient-to-br from-[#0F172A] via-blue-900 to-blue-700"
            : "bg-gradient-to-br from-[#0F172A] via-violet-900 to-violet-700"
        )}>
          {/* Decorative circles */}
          <div className="absolute top-0 right-0 size-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 size-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/4" />

          <div className="flex items-start justify-between relative">
            <div className="flex items-center gap-3">
              <div className={cn(
                "size-12 rounded-xl flex items-center justify-center backdrop-blur-sm border border-white/20",
                isCeo ? "bg-white/15" : "bg-white/15"
              )}>
                {isCeo ? <UserCog className="size-6 text-white" /> : <Store className="size-6 text-white" />}
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">
                  Acceso {isCeo ? "CEO" : "Proveedor"}
                </h2>
                <p className="text-xs text-white/70 mt-0.5">
                  {targetConfig.label}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={closeLogin}
              className="size-8 text-white hover:bg-white/10 shrink-0"
            >
              <X className="size-4" />
            </Button>
          </div>
        </div>

        <div className="p-6">
          {/* Restricted notice */}
          <Alert className="mb-5 border-blue-200 bg-blue-50">
            <ShieldCheck className="size-4 text-blue-600" />
            <AlertDescription className="text-xs text-blue-800">
              Esta área es <span className="font-semibold">privada y restringida</span>.
              Ingresa tu PIN de acceso para continuar.
            </AlertDescription>
          </Alert>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="pin" className="text-sm font-semibold text-slate-700 mb-1.5 block">
                PIN de acceso
              </Label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                <Input
                  id="pin"
                  type={showPin ? "text" : "password"}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Ingresa tu PIN..."
                  className="h-11 pl-10 pr-10 text-sm"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPin ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            {error && (
              <Alert className="border-red-200 bg-red-50">
                <AlertDescription className="text-xs text-red-700">{error}</AlertDescription>
              </Alert>
            )}

            <Button
              type="submit"
              disabled={loading || !pin}
              className={cn(
                "w-full h-11 text-white font-semibold shadow-lg",
                isCeo
                  ? "bg-blue-600 hover:bg-blue-700 shadow-blue-600/30"
                  : "bg-violet-600 hover:bg-violet-700 shadow-violet-600/30"
              )}
            >
              {loading ? (
                <>
                  <div className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Verificando...
                </>
              ) : (
                <>
                  <Lock className="size-4" />
                  Acceder al panel
                </>
              )}
            </Button>
          </form>

          {/* Demo hint */}
          <div className="mt-5 pt-4 border-t border-slate-100">
            <div className="flex items-start gap-2 text-xs text-slate-500 bg-slate-50 rounded-lg p-3">
              <span className="text-amber-500 mt-0.5">💡</span>
              <div>
                <span className="font-semibold text-slate-600">Demo:</span> PIN para {targetConfig.label.toLowerCase()} es{" "}
                <code className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono text-[11px] text-blue-600">
                  {targetConfig.pin}
                </code>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
