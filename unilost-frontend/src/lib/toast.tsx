import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { CheckCircle2, Info, X } from "lucide-react";

type ToastKind = "info" | "success";

interface ToastEntry {
  id: number;
  kind: ToastKind;
  title: string;
  description?: string;
}

interface ToastContextValue {
  info: (title: string, options?: { description?: string }) => void;
  success: (title: string, options?: { description?: string }) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const push = useCallback(
    (kind: ToastKind, title: string, options?: { description?: string }) => {
      const id = Date.now() + Math.floor(Math.random() * 10000);
      setToasts((current) => [
        ...current.slice(-3),
        { id, kind, title, description: options?.description },
      ]);
      window.setTimeout(() => dismiss(id), 3600);
    },
    [dismiss]
  );

  const value: ToastContextValue = {
    info: (title, options) => push("info", title, options),
    success: (title, options) => push("success", title, options),
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-viewport" aria-live="polite" aria-atomic="true">
        {toasts.map((item) => (
          <div key={item.id} className={`toast-card toast-card--${item.kind}`}>
            <span className="toast-icon" aria-hidden="true">
              {item.kind === "success" ? (
                <CheckCircle2 size={17} />
              ) : (
                <Info size={17} />
              )}
            </span>
            <div className="toast-body">
              <p className="toast-title">{item.title}</p>
              {item.description ? (
                <p className="toast-desc">{item.description}</p>
              ) : null}
            </div>
            <button
              type="button"
              className="toast-close"
              onClick={() => dismiss(item.id)}
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
}
