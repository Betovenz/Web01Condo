import { useT } from '../i18n/language';
import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import { formatEscrowMoney } from '../utils/escrow';

export interface MoneyReview {
  title: string;
  amount: number;
  amountLabel: string;
  fields: { label: string; value: ReactNode }[];
  consequence: string;
  confirmLabel: string;
}

export function MoneyReviewDialog({ review, error, onCancel, onConfirm }: {
  review: MoneyReview;
  error?: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const id = useId();

  useLayoutEffect(() => {
    const element = dialog.current;
    const opener = document.activeElement;
    if (!element) return;
    element.showModal();
    heading.current?.focus({ preventScroll: true });
    return () => {
      element.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog ref={dialog} aria-labelledby={id} className="money-review listing-typography rounded-2xl bg-white p-0 text-slate-900 shadow-2xl"
      onCancel={(event) => { event.preventDefault(); onCancel(); }}>
      <div className="space-y-4 px-4 py-5 sm:px-6">
        <h2 id={id} ref={heading} tabIndex={-1} className="text-xl font-bold focus:outline-none">{t(review.title)}</h2>
        <div className="rounded-xl bg-brand-50 px-4 py-3">
          <p className="listing-secondary font-semibold text-brand-900">{t(review.amountLabel)}</p>
          <p className="mt-0.5 text-2xl font-bold tabular-nums text-brand-950">{formatEscrowMoney(review.amount)}</p>
        </div>
        <dl className="divide-y divide-slate-200">
          {review.fields.map(({ label, value }) => (
            <div key={label} className="grid min-w-0 grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-2 py-2.5 text-sm leading-relaxed">
              <dt className="text-slate-600">{t(label)}</dt>
              <dd className="min-w-0 font-semibold text-slate-900">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="listing-secondary rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-950">{t(review.consequence)}</p>
        <p role="alert" className={error ? 'listing-secondary font-semibold text-rose-800' : 'sr-only'}>{error && t(error)}</p>
        <div className="grid gap-2 min-[380px]:grid-cols-2">
          <button type="button" onClick={onCancel} className="min-h-11 rounded-xl border border-slate-400 px-3 py-2 text-sm font-semibold hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand-800">{t("ย้อนกลับ")}</button>
          <button type="button" onClick={onConfirm} className="min-h-11 rounded-xl bg-brand-800 px-3 py-2 text-sm font-bold text-white hover:bg-brand-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-800">{t(review.confirmLabel)}</button>
        </div>
      </div>
    </dialog>
  );
}
