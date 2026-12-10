import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { CheckCircle2, CircleAlert, X } from "lucide-react";

type Toast = { id: number; message: string; tone: "success" | "error" };
const ToastContext = createContext<(message: string, tone?: Toast["tone"]) => void>(() => undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const show = useCallback((message: string, tone: Toast["tone"] = "success") => {
    const toast = { id: Date.now() + Math.random(), message, tone };
    setToasts((current) => [...current, toast]);
    window.setTimeout(() => setToasts((current) => current.filter((item) => item.id !== toast.id)), 4200);
  }, []);
  return <ToastContext.Provider value={show}>
    {children}
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => <div className="toast" key={toast.id}>
        {toast.tone === "success" ? <CheckCircle2 size={19} /> : <CircleAlert size={19} />}
        <span>{toast.message}</span>
        <button className="icon-btn" onClick={() => setToasts((current) => current.filter((item) => item.id !== toast.id))} aria-label="Meldung schließen"><X size={16} /></button>
      </div>)}
    </div>
  </ToastContext.Provider>;
}

export function useToast() { return useContext(ToastContext); }