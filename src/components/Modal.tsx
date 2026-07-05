import type { ReactNode } from 'react';
import { IconClose } from './icons';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

export function Modal({ title, onClose, children, footer }: ModalProps) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[var(--color-vault-ink)]/40 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-[var(--color-vault-surface)] shadow-xl">
        <div className="flex items-center justify-between border-b border-[var(--color-vault-border)] px-5 py-4">
          <h2 className="font-display text-lg font-semibold text-[var(--color-vault-ink)]">{title}</h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="rounded-full p-1.5 text-[var(--color-vault-mist)] hover:bg-[var(--color-vault-mist-light)]"
          >
            <IconClose width={18} height={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="border-t border-[var(--color-vault-border)] px-5 py-4">{footer}</div>}
      </div>
    </div>
  );
}
