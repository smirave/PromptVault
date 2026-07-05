import { useEffect, useState } from 'react';
import { IconCheck } from './icons';

export interface ToastState {
  message: string;
  tone?: 'success' | 'error';
}

export function useToast() {
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  return { toast, showToast: setToast };
}

export function Toast({ toast }: { toast: ToastState | null }) {
  if (!toast) return null;
  const isError = toast.tone === 'error';

  return (
    <div
      role="status"
      className="pointer-events-none fixed bottom-4 left-1/2 z-50 -translate-x-1/2 animate-[fadeIn_0.15s_ease-out]"
    >
      <div
        className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-white shadow-lg"
        style={{ background: isError ? 'var(--color-vault-clay)' : 'var(--color-vault-violet)' }}
      >
        {!isError && <IconCheck width={14} height={14} />}
        {toast.message}
      </div>
    </div>
  );
}
