import { useT } from '../i18n/language';
import { X } from 'lucide-react';
import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';

export function SellerDialog({ title, subtitle, children, onClose, wide = false, busy = false }: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
  busy?: boolean;
}) {
  const t = useT();
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement;
    if (!dialog) return;
    dialog.showModal();
    titleRef.current?.focus({ preventScroll: true });
    return () => {
      dialog.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog ref={dialogRef} aria-labelledby={id} aria-describedby={subtitle ? `${id}-description` : undefined} className={`seller-dialog listing-typography rounded-2xl bg-white p-0 text-slate-950 shadow-2xl ${wide ? 'seller-dialog-wide' : ''}`} onCancel={(event) => {
      event.preventDefault();
      if (!busy) onClose();
    }}>
      <div className="flex max-h-[92dvh] min-w-0 flex-col">
        <header className="flex shrink-0 items-start justify-between gap-2 border-b border-slate-200 px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <h2 id={id} ref={titleRef} tabIndex={-1} className="text-lg font-bold focus:outline-none">{title}</h2>
            {subtitle && <p id={`${id}-description`} className="listing-secondary mt-0.5 text-slate-600">{subtitle}</p>}
          </div>
          <button type="button" disabled={busy} aria-label={t("ปิดหน้าต่าง")} onClick={onClose} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-brand-800">
            <X aria-hidden="true" size={18} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
