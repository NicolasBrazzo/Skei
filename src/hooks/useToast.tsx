import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

export type ToastData = { id: number; message: string; onUndo: () => void };

type ToastContextValue = {
  toast: ToastData | null;
  showToast: (message: string, onUndo: () => void) => void;
  hideToast: () => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

// Un toast alla volta. Lo lancia il tastierino e lo mostra la home, che sono due
// schermate diverse: per questo lo stato sta sopra lo Stack, in un context.
export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toast, setToast] = useState<ToastData | null>(null);

  // L'id cambia a ogni toast: anche con lo stesso messaggio il timer riparte.
  const showToast = useCallback((message: string, onUndo: () => void) => {
    setToast((prev) => ({ id: (prev?.id ?? 0) + 1, message, onUndo }));
  }, []);

  const hideToast = useCallback(() => setToast(null), []);

  const value = useMemo(
    () => ({ toast, showToast, hideToast }),
    [toast, showToast, hideToast],
  );

  return <ToastContext value={value}>{children}</ToastContext>;
};

export function useToast(): ToastContextValue {
  const value = useContext(ToastContext);
  if (!value) throw new Error("useToast va usato dentro ToastProvider");
  return value;
}
