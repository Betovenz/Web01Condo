import { useT } from '../i18n/language';
import { CheckCircle2, FileText, HandCoins, Receipt } from 'lucide-react';
import { useState } from 'react';
import type { ChatMessage } from '../types/platform';
import { formatBaht } from '../utils/format';

interface OfferActionCardProps {
  msg: ChatMessage;
  depositAmount: number;
  isMe: boolean;
  onReadContract: (offerAmount: number, txId?: string) => void;
  onReadReceipt: (offerAmount: number, txId?: string) => void;
  onAcceptOffer: (msgId: string) => void;
  onPayOffer: (msgId: string, depositAmount: number) => void;
}

export function OfferActionCard({
  msg,
  depositAmount,
  isMe,
  onReadContract,
  onReadReceipt,
  onAcceptOffer,
  onPayOffer,
}: OfferActionCardProps) {
  const t = useT();
  const [hasReadContract, setHasReadContract] = useState(false);

  if (!msg.offerAmount) return null;

  const status = msg.offerStatus ?? 'pending';

  return (
    <div
      className={`mt-2 rounded-xl border p-2.5 text-xs ${
        isMe
          ? 'border-brand-400/50 bg-brand-700/60 text-white'
          : 'border-amber-200 bg-amber-50/90 text-slate-900'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="min-w-0 font-bold wrap-anywhere">
          {t("ข้อเสนอราคา: ")}{formatBaht(msg.offerAmount)}
        </span>
        {status === 'accepted' && (
          <span className="rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-900">
            {t("ตกลงแล้ว · รอจ่ายเงิน")}
          </span>
        )}
        {status === 'paid' && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
            <CheckCircle2 className="size-3 shrink-0" />
            {t("จ่ายแล้ว")}
          </span>
        )}
      </div>

      {status === 'pending' && (
        <div className="mt-2 space-y-2 border-t border-black/10 pt-2">
          <button
            type="button"
            onClick={() => onReadContract(msg.offerAmount!)}
            className={`inline-flex items-center gap-1 text-[11px] font-bold underline cursor-pointer ${
              isMe ? 'text-brand-100 hover:text-white' : 'text-brand-700 hover:text-brand-900'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            {t("อ่านรายละเอียดสัญญา")}
          </button>

          <label className="flex items-start gap-1.5 text-[11px] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={hasReadContract}
              onChange={(e) => setHasReadContract(e.target.checked)}
              className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 accent-brand-600 cursor-pointer"
            />
            <span>{t("ยืนยันว่าอ่านรายละเอียดสัญญาแล้ว")}</span>
          </label>

          <button
            type="button"
            disabled={!hasReadContract}
            onClick={() => onAcceptOffer(msg.id)}
            className="w-full rounded-lg bg-brand-600 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 cursor-pointer"
          >
            {t("ตกลงรับข้อเสนอ")}
          </button>
        </div>
      )}

      {status === 'accepted' && (
        <div className="mt-2 space-y-1.5 border-t border-black/10 pt-2">
          <button
            type="button"
            onClick={() => onReadContract(msg.offerAmount!)}
            className={`inline-flex items-center gap-1 text-[11px] font-semibold underline cursor-pointer ${
              isMe ? 'text-brand-100' : 'text-brand-700'
            }`}
          >
            <FileText className="h-3 w-3" />
            {t("ดูรายละเอียดสัญญา")}
          </button>
          <button
            type="button"
            onClick={() => onPayOffer(msg.id, depositAmount)}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-brand-600 px-3 py-2 text-[11px] font-bold text-white shadow-xs transition hover:bg-brand-700 cursor-pointer"
          >
            <HandCoins className="h-3.5 w-3.5" />
            {t("ชำระเงินเข้าตัวกลาง (")}{formatBaht(depositAmount)})
          </button>
        </div>
      )}

      {status === 'paid' && (
        <div className="mt-2 flex flex-wrap gap-1.5 border-t border-black/10 pt-2">
          <button
            type="button"
            onClick={() => onReadContract(msg.offerAmount!, msg.receiptTxId)}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-bold text-brand-800 border border-brand-200 hover:bg-brand-50 cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5" />
            {t("ดูสัญญา")}
          </button>
          <button
            type="button"
            onClick={() => onReadReceipt(msg.offerAmount!, msg.receiptTxId)}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-brand-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-brand-700 cursor-pointer"
          >
            <Receipt className="h-3.5 w-3.5" />
            {t("ดูใบเสร็จ")}
          </button>
        </div>
      )}
    </div>
  );
}
