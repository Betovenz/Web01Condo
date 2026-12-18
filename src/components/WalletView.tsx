import {
  AlertTriangle,
  ArrowDownToLine,
  Building,
  CheckCircle2,
  Clock,
  Coins,
  CreditCard,
  Receipt,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { useState } from 'react';
import { THAI_BANKS } from '../data/platformMock';
import type {
  AdsTopUpRequest,
  EscrowStatus,
  EscrowTransaction,
  UserTier,
  WithdrawRequest,
} from '../types/platform';
import { formatBaht, formatThaiDate } from '../utils/format';

interface WalletViewProps {
  currentTier: UserTier;
  escrowTxs: EscrowTransaction[];
  withdrawRequests: WithdrawRequest[];
  adsTopUps: AdsTopUpRequest[];
  adsCredits: number;
  defaultBank?: {
    bankName: string;
    accountNo: string;
    accountName: string;
  };
  onRequestWithdraw: (
    amount: number,
    bankName: string,
    accountNo: string,
    accountName: string
  ) => void;
  onTopUpAdsCredits: (amount: number) => void;
}

type WalletTab = 'deals' | 'withdraw' | 'ads';
type DealStatusFilter = 'all' | EscrowStatus;

const STATUS_META: Record<
  EscrowStatus,
  { label: string; badgeClass: string }
> = {
  held: {
    label: 'พักเงินรอตรวจรับ',
    badgeClass: 'bg-amber-100 text-amber-800',
  },
  available: {
    label: 'พร้อมถอนเงิน',
    badgeClass: 'bg-emerald-100 text-emerald-800',
  },
  withdrawn: {
    label: 'ถอนเข้าบัญชีแล้ว',
    badgeClass: 'bg-blue-100 text-blue-800',
  },
  disputed: {
    label: 'มีข้อพิพาท',
    badgeClass: 'bg-rose-100 text-rose-800',
  },
  refunded: {
    label: 'คืนเงินผู้ซื้อแล้ว',
    badgeClass: 'bg-slate-200 text-slate-700',
  },
};

export function WalletView({
  currentTier,
  escrowTxs,
  withdrawRequests,
  adsTopUps,
  adsCredits,
  defaultBank,
  onRequestWithdraw,
  onTopUpAdsCredits,
}: WalletViewProps) {
  const [activeTab, setActiveTab] = useState<WalletTab>('deals');
  const [dealStatusFilter, setDealStatusFilter] = useState<DealStatusFilter>('all');
  const [dealTypeFilter, setDealTypeFilter] = useState<'all' | 'sale' | 'rent'>('all');

  const heldTxs = escrowTxs.filter((tx) => tx.status === 'held');
  const availableTxs = escrowTxs.filter((tx) => tx.status === 'available');
  const heldTotal = heldTxs.reduce((sum, tx) => sum + tx.netAmount, 0);
  const availableTotal = availableTxs.reduce((sum, tx) => sum + tx.netAmount, 0);

  const [bankName, setBankName] = useState(
    defaultBank?.bankName ?? THAI_BANKS[0]
  );
  const [accountNo, setAccountNo] = useState(
    defaultBank?.accountNo ?? '045-2-88912-3'
  );
  const [accountName, setAccountName] = useState(
    defaultBank?.accountName ?? 'น.ส. นภัสสร วัฒนากูล'
  );
  const [withdrawAmount, setWithdrawAmount] = useState(
    availableTotal > 0 ? String(availableTotal) : ''
  );

  const feePercent = currentTier === 'premium' ? 1 : currentTier === 'pro' ? 2 : 4;

  const filteredDeals = escrowTxs.filter((tx) => {
    if (dealStatusFilter !== 'all' && tx.status !== dealStatusFilter) return false;
    if (dealTypeFilter !== 'all' && tx.listingType !== dealTypeFilter) return false;
    return true;
  });

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(withdrawAmount);
    if (!amount || amount <= 0 || amount > availableTotal) return;
    onRequestWithdraw(amount, bankName, accountNo, accountName);
    setWithdrawAmount('');
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-teal-950 to-emerald-950 p-6 text-white shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              กระเป๋าเงินแยกส่วนชัดเจน (เงินดีลคอนโด vs เครดิตโฆษณา)
            </span>
            <h2 className="mt-2 text-2xl font-extrabold">
              กระเป๋าเงินและรายการบัญชี
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              สิทธิ์ระดับ {currentTier === 'free' ? 'COMMON' : currentTier.toUpperCase()} · ค่าธรรมเนียมตัวกลาง {feePercent}% · แยกดูรายการตามประเภทได้ทันที
            </p>
          </div>
        </div>
      </div>

      {/* 3 Summary Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* 1. Held */}
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-800">
              1. เงินพักรอตรวจรับ ({heldTxs.length} ดีล)
            </span>
            <Clock className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {formatBaht(heldTotal)}
          </p>
          <p className="mt-1 text-xs text-amber-700">
            รอผู้ซื้อ/ผู้เช่ายืนยันรับมอบห้องจริง
          </p>
        </div>

        {/* 2. Available */}
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/75 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-800">
              2. เงินดีลพร้อมถอน ({availableTxs.length} ดีล)
            </span>
            <Wallet className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700 sm:text-3xl">
            {formatBaht(availableTotal)}
          </p>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="text-xs text-emerald-700">หักค่าธรรมเนียม {feePercent}% แล้ว</span>
            <button
              type="button"
              onClick={() => setActiveTab('withdraw')}
              className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
            >
              ถอนเงิน →
            </button>
          </div>
        </div>

        {/* 3. Ads Credit */}
        <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-teal-800">
              3. เครดิตยิงแอดโฆษณา (Ads Credit)
            </span>
            <Coins className="h-5 w-5 text-teal-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-teal-700 sm:text-3xl">
            {adsCredits.toLocaleString()}{' '}
            <span className="text-sm font-bold">เครดิต</span>
          </p>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="text-xs text-teal-700">แยกจากเงินขาย/เช่า</span>
            <button
              type="button"
              onClick={() => setActiveTab('ads')}
              className="rounded-lg bg-teal-600 px-3 py-1 text-xs font-bold text-white hover:bg-teal-700 cursor-pointer"
            >
              เติมเครดิต →
            </button>
          </div>
        </div>
      </div>

      {/* Category Switcher Tabs */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xs">
        <button
          type="button"
          onClick={() => setActiveTab('deals')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer sm:text-sm ${
            activeTab === 'deals'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Receipt className="h-4 w-4" />
          รายการเงินดีลคอนโด ({escrowTxs.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('withdraw')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer sm:text-sm ${
            activeTab === 'withdraw'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ArrowDownToLine className="h-4 w-4" />
          ถอนเงินเข้าบัญชี &amp; ประวัติ ({withdrawRequests.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('ads')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer sm:text-sm ${
            activeTab === 'ads'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Coins className="h-4 w-4" />
          เติมเครดิตยิงแอดโฆษณา
        </button>
      </div>

      {/* ==================== TAB 1: DEAL TRANSACTIONS ==================== */}
      {activeTab === 'deals' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Building className="h-5 w-5 text-teal-600" />
                รายการรับ-พักเงินดีลคอนโด (ซื้อ-ขาย / เช่า)
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                กรองดูตามประเภทประกาศ (ขาย/เช่า) และสถานะเงินได้ด้านขวา
              </p>
            </div>

            {/* Type Filter */}
            <div className="inline-flex rounded-xl bg-slate-100 p-1">
              {(
                [
                  { id: 'all', label: 'ทั้งหมด' },
                  { id: 'sale', label: 'ดีลขาย' },
                  { id: 'rent', label: 'ดีลเช่า' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDealTypeFilter(t.id)}
                  className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                    dealTypeFilter === t.id
                      ? 'bg-white text-teal-700 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Status Filter Pills */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: `ทุกสถานะ (${escrowTxs.length})` },
                { id: 'held', label: 'พักเงินรอตรวจรับ' },
                { id: 'available', label: 'พร้อมถอนเงิน' },
                { id: 'withdrawn', label: 'ถอนแล้ว' },
                { id: 'disputed', label: 'มีข้อพิพาท' },
              ] as { id: DealStatusFilter; label: string }[]
            ).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setDealStatusFilter(st.id)}
                className={`min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  dealStatusFilter === st.id
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          {/* List */}
          <div className="mt-4 space-y-3">
            {filteredDeals.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
                ไม่มีรายการในหมวดหมู่ที่เลือก
              </div>
            ) : (
              filteredDeals.map((tx) => {
                const meta = STATUS_META[tx.status];
                return (
                  <div
                    key={tx.id}
                    className="rounded-2xl border border-slate-200 p-4 transition hover:border-teal-300"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                              tx.listingType === 'sale'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {tx.listingType === 'sale' ? 'ขาย' : 'เช่า'}
                          </span>
                          <p className="text-sm font-bold text-slate-900">
                            {tx.listingTitle}
                          </p>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          ผู้ซื้อ: {tx.buyerName} → ผู้ขาย: {tx.sellerName} ·{' '}
                          {formatThaiDate(tx.createdAt)}
                        </p>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${meta.badgeClass}`}
                      >
                        {tx.status === 'disputed' ? (
                          <AlertTriangle className="h-3.5 w-3.5" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        {meta.label}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-2 rounded-xl bg-slate-50 p-3 text-xs sm:grid-cols-3">
                      <div>
                        <span className="text-slate-500">ยอดชำระรวม:</span>{' '}
                        <strong className="text-slate-900">
                          {formatBaht(tx.amount)}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-500">
                          ค่าธรรมเนียม ({tx.feeRate}%):
                        </span>{' '}
                        <strong className="text-rose-600">
                          -{formatBaht(tx.feeAmount)}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-500">ยอดสุทธิผู้ขาย:</span>{' '}
                        <strong className="text-emerald-700">
                          {formatBaht(tx.netAmount)}
                        </strong>
                      </div>
                    </div>
                    {tx.note && (
                      <p className="mt-2 text-xs text-slate-500">หมายเหตุ: {tx.note}</p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 2: WITHDRAW TO BANK ==================== */}
      {activeTab === 'withdraw' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Withdraw Form */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <ArrowDownToLine className="h-5 w-5 text-emerald-600" />
              ถอนเงินดีลเข้าบัญชีธนาคาร
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              ยอดเงินพร้อมถอนปัจจุบัน:{' '}
              <strong className="text-emerald-700">{formatBaht(availableTotal)}</strong>
            </p>

            <form onSubmit={handleWithdrawSubmit} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  ธนาคารปลายทาง
                </label>
                <select
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
                >
                  {THAI_BANKS.map((bank) => (
                    <option key={bank} value={bank}>
                      {bank}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  เลขที่บัญชี
                </label>
                <input
                  type="text"
                  value={accountNo}
                  onChange={(e) => setAccountNo(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  ชื่อบัญชี (ต้องตรงกับบัตรประชาชนผู้ขาย)
                </label>
                <input
                  type="text"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
                  required
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-600">
                    จำนวนเงินที่ต้องการถอน
                  </label>
                  {availableTotal > 0 && (
                    <button
                      type="button"
                      onClick={() => setWithdrawAmount(String(availableTotal))}
                      className="text-xs font-bold text-teal-600 hover:underline cursor-pointer"
                    >
                      ถอนทั้งหมด ({formatBaht(availableTotal)})
                    </button>
                  )}
                </div>
                <input
                  type="number"
                  min={100}
                  max={availableTotal}
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder="กรอกจำนวนเงิน"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-900"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={availableTotal <= 0}
                className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 cursor-pointer"
              >
                ส่งคำขอถอนเงินเข้าบัญชี
              </button>
            </form>
          </div>

          {/* Withdraw History */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Clock className="h-5 w-5 text-teal-600" />
              ประวัติคำขอถอนเงินเข้าบัญชี ({withdrawRequests.length})
            </h3>
            <div className="mt-4 space-y-2.5">
              {withdrawRequests.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
                  ยังไม่มีประวัติการถอนเงิน
                </div>
              ) : (
                withdrawRequests.map((wd) => (
                  <div
                    key={wd.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <div>
                      <p className="text-base font-extrabold text-slate-900">
                        {formatBaht(wd.amount)}
                      </p>
                      <p className="text-xs text-slate-600">
                        {wd.bankName} · เลขบัญชี {wd.accountNo} ({wd.accountName})
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        ส่งคำขอเมื่อ {formatThaiDate(wd.createdAt)}
                        {wd.approvedAt
                          ? ` · โอนสำเร็จเมื่อ ${formatThaiDate(wd.approvedAt)}`
                          : ''}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        wd.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {wd.status === 'approved' ? 'โอนสำเร็จ' : 'รออนุมัติโอน'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: ADS CREDIT TOP-UP ==================== */}
      {activeTab === 'ads' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <CreditCard className="h-5 w-5 text-amber-500" />
                เติมเครดิตยิงแอดโฆษณาในเว็บ (Ads Credit)
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                ใช้สำหรับดันประกาศ Spotlight / HOT บนหน้าค้นหาและแผนที่ (แยกบัญชีจากเงินดีลขาย-เช่า)
              </p>
            </div>
            <div className="rounded-xl bg-teal-50 px-4 py-2 text-right">
              <p className="text-[11px] font-semibold text-teal-700">เครดิตคงเหลือ</p>
              <p className="text-lg font-extrabold text-teal-800">
                {adsCredits.toLocaleString()} เครดิต
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { amount: 500, bonus: 'แพ็กเริ่มต้น', desc: 'เหมาะสำหรับทดลองดันประกาศ 3–5 วัน' },
              { amount: 1500, bonus: 'ยอดนิยม', desc: 'เหมาะสำหรับยิงแอด Spotlight หลายห้อง' },
              { amount: 3000, bonus: 'คุ้มที่สุด', desc: 'เหมาะสำหรับเอเจนท์และเจ้าของหลายยูนิต' },
            ].map((pkg) => (
              <div
                key={pkg.amount}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-teal-400"
              >
                <div>
                  <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                    {pkg.bonus}
                  </span>
                  <p className="mt-2 text-2xl font-extrabold text-slate-900">
                    +{pkg.amount.toLocaleString()}{' '}
                    <span className="text-xs font-bold text-slate-500">เครดิต</span>
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{pkg.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onTopUpAdsCredits(pkg.amount)}
                  className="mt-4 w-full rounded-xl bg-teal-600 py-2 text-xs font-bold text-white transition hover:bg-teal-700 cursor-pointer"
                >
                  เติม {formatBaht(pkg.amount)} (QR PromptPay)
                </button>
              </div>
            ))}
          </div>

          {/* Ads Top-Up History */}
          <div className="mt-6 border-t border-slate-100 pt-5">
            <h4 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Clock className="h-4 w-4 text-teal-600" />
              ประวัติการเติมเครดิตยิงแอดทั้งหมด ({adsTopUps.length} รายการ)
            </h4>
            <div className="mt-3 space-y-2">
              {adsTopUps.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-500">
                  ยังไม่มีประวัติการเติมเครดิตยิงแอด
                </div>
              ) : (
                adsTopUps.map((topup) => (
                  <div
                    key={topup.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                          {topup.id}
                        </span>
                        <span className="font-bold text-slate-900">
                          +{topup.credits.toLocaleString()} เครดิต ({formatBaht(topup.amountBaht)})
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {topup.paymentMethod} · สลิป: {topup.slipRef} · {formatThaiDate(topup.createdAt)}
                      </p>
                      {topup.note && (
                        <p className="mt-0.5 text-[11px] text-slate-500">{topup.note}</p>
                      )}
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        topup.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-700'
                          : topup.status === 'pending'
                            ? 'bg-amber-100 text-amber-800'
                            : topup.status === 'credited_error'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {topup.status === 'approved'
                        ? 'เติมสำเร็จ'
                        : topup.status === 'pending'
                          ? 'รอตรวจสลิป'
                          : topup.status === 'credited_error'
                            ? 'รอแก้ไขเครดิต'
                            : 'ปฏิเสธ'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
