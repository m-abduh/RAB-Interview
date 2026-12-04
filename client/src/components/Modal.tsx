import { useEffect, type ReactNode } from 'react';

interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  width?: string;
}

export default function Modal({ open, title, onClose, children, footer, width = '560px' }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-5 animate-[fadeIn_.15s_ease-out]"
      onMouseDown={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="max-h-[calc(100vh-40px)] w-full overflow-auto rounded-2xl bg-white shadow-[0_25px_60px_rgba(0,0,0,0.25)] animate-[slideUp_.18s_ease-out]"
        style={{ maxWidth: width }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-[1] flex items-center justify-between gap-4 border-b border-line bg-white px-6 py-5 max-md:px-4">
          <h2 className="m-0 text-xl font-semibold tracking-tight text-ink">{title}</h2>
          <button
            type="button"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] border border-line bg-white text-2xl leading-none text-muted transition hover:bg-slate-50 hover:text-ink"
            onClick={onClose}
            aria-label="Tutup"
          >
            ×
          </button>
        </div>
        <div className="p-6 max-md:px-4">{children}</div>
        {footer && <div className="flex justify-end gap-2.5 border-t border-line bg-[#fcfdff] px-6 py-4 max-md:px-4">{footer}</div>}
      </div>
    </div>
  );
}
