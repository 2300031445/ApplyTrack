import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { CheckCircle2, CircleAlert, X } from 'lucide-react';

const ToastContext = createContext(null);
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const notify = useCallback((message, type = 'success') => setToast({ message, type }), []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);
  const Icon = toast?.type === 'error' ? CircleAlert : CheckCircle2;

  return <ToastContext.Provider value={notify}>
    {children}
    <div className="toast-region" aria-live="polite">
      {toast && <div className={`toast ${toast.type}`}><Icon size={20} />
        <span>{toast.message}</span><button className="icon-button" aria-label="Dismiss notification" onClick={() => setToast(null)}><X size={17} /></button>
      </div>}
    </div>
  </ToastContext.Provider>;
}
