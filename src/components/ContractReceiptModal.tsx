import { CheckCircle2, FileText, Printer, Receipt, ShieldCheck, X } from 'lucide-react';
import type { ChatThread, EscrowTransaction } from '../types/platform';
import { formatBaht, formatThaiDate } from '../utils/format';

interface ContractReceiptModalProps {
  mode: 'contract' | 'receipt';
  thread: ChatThread;
  offerAmount: number;
  tx?: EscrowTransaction;
  onClose: () => void;
}

export function ContractReceiptModal({
  mode,
  thread,
  offerAmount,
  tx,
  onClose,
}: ContractReceiptModalProps) {
  const isSale = thread.listingType === 'sale';
  const depositAmount = isSale ? 50000 : offerAmount * 2;
  const contractNo = `CH-CTR-${thread.listingId.toUpperCase()}`;
  const todayStr = formatThaiDate(tx?.createdAt ?? new Date().toISOString());

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-900 px-6 py-4 text-white">
          <div className="flex items-center gap-2">
            {mode === 'contract' ? (
              <FileText className="h-5 w-5 text-teal-400" />
            ) : (
              <Receipt className="h-5 w-5 text-emerald-400" />
            )}
            <h2 className="text-base font-bold">
              {mode === 'contract'
                ? 'รายละเอียดสัญญาอิเล็กทรอนิกส์ (E-Contract)'
                : 'ใบเสร็จรับเงินระบบตัวกลาง (Escrow Receipt)'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1 text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[75vh] space-y-4 overflow-y-auto p-6 text-sm">
          {mode === 'contract' ? (
            <>
              <div className="flex items-center justify-between rounded-2xl border border-teal-100 bg-teal-50/70 p-4">
                <div>
                  <p className="text-xs font-semibold text-teal-700">เลขที่สัญญา</p>
                  <p className="text-base font-extrabold text-slate-900">{contractNo}</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-teal-600 px-3 py-1 text-xs font-bold text-white">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  คุ้มครองโดย CondoHub
                </span>
              </div>

              <div className="space-y-2.5 rounded-2xl border border-slate-200 p-4 text-xs leading-relaxed text-slate-700">
                <p className="text-sm font-bold text-slate-900">
                  {isSale
                    ? 'สัญญาจะซื้อจะขายห้องชุด (ตามข้อเสนอที่ตกลง)'
                    : 'สัญญาเช่าห้องชุดมาตรฐาน (ตามข้อเสนอที่ตกลง)'}
                </p>
                <p>
                  <strong>วันที่ทำรายการ:</strong> {todayStr}
                </p>
                <p>
                  <strong>ผู้เสนอ / ผู้ซื้อ-ผู้เช่า:</strong> {thread.buyerName}
                </p>
                <p>
                  <strong>ผู้รับข้อเสนอ / เจ้าของห้อง-ผู้ให้เช่า:</strong> {thread.sellerName}
                </p>
                <p>
                  <strong>ทรัพย์สิน:</strong> {thread.listingProject} ({thread.listingTitle})
                </p>
                <p>
                  <strong>ราคาที่ตกลงกัน:</strong>{' '}
                  <span className="font-bold text-teal-700">
                    {formatBaht(offerAmount)}
                    {!isSale ? ' / เดือน' : ''}
                  </span>
                </p>
                <p>
                  <strong>ยอดเงินจอง / มัดจำผ่านระบบกลาง:</strong>{' '}
                  <span className="font-bold text-emerald-700">
                    {formatBaht(tx?.amount ?? depositAmount)}
                  </span>
                </p>

                <div className="mt-3 rounded-xl bg-slate-50 p-3 text-[11px] text-slate-600">
                  <p className="font-bold text-slate-800">เงื่อนไขการพักเงินและปล่อยเงิน (Escrow):</p>
                  <ul className="mt-1 list-disc space-y-1 pl-4">
                    <li>เงินที่ชำระจะถูกพักไว้ในบัญชีกลาง CondoHub Escrow เพื่อความปลอดภัยของทั้งสองฝ่าย</li>
                    <li>ผู้ขาย/ผู้ให้เช่าจะได้รับเงินเมื่อผู้ซื้อ/ผู้เช่าตรวจรับห้องและกดยืนยันในระบบ</li>
                    <li>หากห้องไม่ตรงตามประกาศหรือเกิดข้อพิพาท สามารถกดร้องเรียนเพื่อให้แอดมินพิจารณาคืนเงินได้</li>
                  </ul>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />
                <p className="mt-1 text-base font-extrabold text-emerald-900">
                  ชำระเงินเข้าบัญชีกลางสำเร็จ
                </p>
                <p className="text-xs text-emerald-700">
                  เลขที่ใบเสร็จ: {tx?.id.toUpperCase() ?? `REC-${Date.now()}`} · {todayStr}
                </p>
              </div>

              <div className="space-y-2 rounded-2xl border border-slate-200 p-4 text-xs">
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">โครงการคอนโด</span>
                  <span className="font-bold text-slate-900">{thread.listingProject}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">ผู้ชำระเงิน</span>
                  <span className="font-semibold text-slate-800">{thread.buyerName}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">ผู้รับผลประโยชน์ (รอส่งมอบ)</span>
                  <span className="font-semibold text-slate-800">{thread.sellerName}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">ราคาดีลที่ตกลง</span>
                  <span className="font-bold text-teal-700">{formatBaht(offerAmount)}</span>
                </div>
                <hr className="border-slate-100" />
                <div className="flex justify-between py-1 text-sm">
                  <span className="font-bold text-slate-700">ยอดชำระเข้าบัญชีกลาง</span>
                  <span className="font-extrabold text-emerald-700">
                    {formatBaht(tx?.amount ?? depositAmount)}
                  </span>
                </div>
                {tx && (
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>ค่าธรรมเนียมระบบกลาง ({tx.feeRate}%)</span>
                    <span>{formatBaht(tx.feeAmount)}</span>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50 px-6 py-3.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            พิมพ์ / บันทึก PDF
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-teal-600 px-5 py-2 text-xs font-bold text-white hover:bg-teal-700 cursor-pointer"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
}
