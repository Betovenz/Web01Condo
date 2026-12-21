import { SellerDialog } from './SellerDialog';
import { useT } from '../i18n/language';
import { Send } from 'lucide-react';
import { useState } from 'react';
import type { ChatThread } from '../types/platform';
import { formatBaht } from '../utils/format';

interface ScheduleViewingModalProps {
  thread: ChatThread;
  onClose: () => void;
  onConfirm: (date: string, time: string, note: string) => void;
}

export function ScheduleViewingModal({
  thread,
  onClose,
  onConfirm,
}: ScheduleViewingModalProps) {
  const t = useT();
  const [visitDate, setVisitDate] = useState('2026-12-19');
  const [visitTime, setVisitTime] = useState('14:00');
  const [note, setNote] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitDate) return;
    onConfirm(visitDate, visitTime, note.trim());
    onClose();
  };

  return (
    <SellerDialog title={t("นัดวัน-เวลาเข้าดูห้อง")} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
          <img
            src={thread.listingImage}
            alt={thread.listingProject}
            className="h-12 w-16 shrink-0 rounded-xl object-cover"
          />
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-slate-900">
              {thread.listingProject}
            </p>
            <p className="truncate text-[11px] text-slate-500">
              {t("คู่สัญญา: ")}{thread.sellerName}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="visit-date" className="mb-1 block text-xs font-semibold text-slate-600">
              {t("วันที่ต้องการเข้าดูห้อง")}
            </label>
            <input
              id="visit-date" type="date"
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none"
              required
            />
          </div>

          <div>
            <label htmlFor="visit-time" className="mb-1 block text-xs font-semibold text-slate-600">
              {t("ช่วงเวลา")}
            </label>
            <select
              id="visit-time" value={visitTime}
              onChange={(e) => setVisitTime(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none"
            >
              <option value="10:00">{t("10:00 น.")}</option>
              <option value="11:30">{t("11:30 น.")}</option>
              <option value="14:00">{t("14:00 น.")}</option>
              <option value="16:00">{t("16:00 น.")}</option>
              <option value="18:00">{t("18:00 น.")}</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="visit-note" className="mb-1 block text-xs font-semibold text-slate-600">
            {t("หมายเหตุเพิ่มเติม (ไม่บังคับ)")}
          </label>
          <input
            id="visit-note" type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t("เช่น ขอดูส่วนกลางและที่จอดรถด้วย")}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            {t("ยกเลิก")}
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-brand-700 cursor-pointer"
          >
            <Send className="h-3.5 w-3.5" />
            {t("ส่งนัดดูห้องเข้าแชท")}
          </button>
        </div>
      </form>
    </SellerDialog>
  );
}

interface MakeOfferModalProps {
  thread: ChatThread;
  onClose: () => void;
  onConfirm: (offerAmount: number, note: string) => void;
}

export function MakeOfferModal({
  thread,
  onClose,
  onConfirm,
}: MakeOfferModalProps) {
  const t = useT();
  const [amount, setAmount] = useState<string>(
    String(
      thread.listingType === 'sale'
        ? Math.round(thread.listingPrice * 0.95)
        : thread.listingPrice
    )
  );
  const [note, setNote] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!num || num <= 0) return;
    onConfirm(num, note.trim());
    onClose();
  };

  return (
    <SellerDialog title={t("ยื่นข้อเสนอราคา (Make Offer)")} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-slate-900">
              {thread.listingProject}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">{t("ราคาตั้งปัจจุบัน")}</p>
          </div>
          <span className="shrink-0 text-sm font-extrabold text-brand-700">
            {formatBaht(thread.listingPrice)}
            {thread.listingType === 'rent' ? t("/ด.") : ''}
          </span>
        </div>

        <div>
          <label htmlFor="offer-amount" className="mb-1 block text-xs font-semibold text-slate-600">
            {t("ราคาที่ต้องการเสนอ (บาท)")}
          </label>
          <input
            id="offer-amount" type="number"
            min={1}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base font-extrabold text-slate-900 focus:border-amber-500 focus:bg-white focus:outline-none"
            required
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[
              { label: 'ราคาเต็ม', val: thread.listingPrice },
              { label: '-3%', val: Math.round(thread.listingPrice * 0.97) },
              { label: '-5%', val: Math.round(thread.listingPrice * 0.95) },
              { label: '-10%', val: Math.round(thread.listingPrice * 0.9) },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setAmount(String(preset.val))}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-amber-400 hover:bg-amber-50 cursor-pointer"
              >
                {t(preset.label)} ({formatBaht(preset.val)})
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="offer-note" className="mb-1 block text-xs font-semibold text-slate-600">
            {t("เงื่อนไขเพิ่มเติม (ไม่บังคับ)")}
          </label>
          <input
            id="offer-note" type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t("เช่น พร้อมวางมัดจำผ่านระบบกลางทันที")}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-amber-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            {t("ยกเลิก")}
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-sm hover:bg-amber-400 cursor-pointer"
          >
            <Send className="h-3.5 w-3.5" />
            {t("ส่งข้อเสนอเข้าแชท")}
          </button>
        </div>
      </form>
    </SellerDialog>
  );
}
