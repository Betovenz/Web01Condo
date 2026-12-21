import {
  ArrowDownToLine,
  Building2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Coins,
  CreditCard,
  ShieldCheck,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  INITIAL_ADS_TOPUPS,
  INITIAL_ESCROW_TXS,
  INITIAL_USER,
  INITIAL_WITHDRAW_REQUESTS,
  THAI_BANKS,
} from '../data/platformMock';
import { useT } from '../i18n/language';
import type { EscrowTransaction, WithdrawRequest } from '../types/platform';
import {
  ESCROW_STATUS,
  formatEscrowMoney as formatBaht,
  getWithdrawalBalances,
  maskBankAccount,
  MIN_WITHDRAWAL,
} from '../utils/escrow';

type MobileWalletVariant = 1 | 2 | 3 | 4;

const designs = [
  { id: 1, name: 'แอปธนาคาร (Hero Card + 3 แท็บ)', desc: 'ยอดพร้อมถอนเด่นด้านบน พร้อมปุ่มถอนเงินทันที และสลับ 3 แท็บอ่านง่าย' },
  { id: 2, name: 'ปุ่มถอนลัด + ลิ้นชักล่าง (Bottom Sheet)', desc: 'หน้าหลักดูรายการดีลโล่งๆ กดปุ่มถอนเงินแล้วเด้งแบบฟอร์มขึ้นมาจากด้านล่าง' },
  { id: 3, name: 'สไลด์การ์ดแยกบัญชี (Account Cards)', desc: 'เลื่อนการ์ดซ้าย-ขวาเลือกระหว่าง เงินดีล / เครดิตโฆษณา / เงินพักรอตรวจรับ' },
  { id: 4, name: 'พับ/กางทีละหมวด (Accordion)', desc: 'แบ่ง 3 หมวดชัดเจน กางทีละส่วน ไม่ต้องเลื่อนยาว ไม่สับสน' },
] as const;

function readVariant(): MobileWalletVariant {
  const id = Number(new URLSearchParams(location.search).get('variant'));
  return designs.find((d) => d.id === id)?.id ?? 1;
}

export function MobileWalletDesignPreview() {
  const t = useT();
  const [variant, setVariant] = useState<MobileWalletVariant>(readVariant);
  const [escrowTxs] = useState<EscrowTransaction[]>(INITIAL_ESCROW_TXS);
  const [withdrawRequests, setWithdrawRequests] = useState<WithdrawRequest[]>(INITIAL_WITHDRAW_REQUESTS);
  const [adsTopups] = useState(INITIAL_ADS_TOPUPS);
  const adsCredits = 650;

  const balances = getWithdrawalBalances(escrowTxs, withdrawRequests);
  const availableTotal = Math.round(Array.from(balances.values()).reduce((sum, b) => sum + b.available, 0) * 100) / 100;
  const heldTotal = escrowTxs.filter((tx) => tx.status === 'held').reduce((sum, tx) => sum + tx.amount, 0);
  const pendingTotal = Array.from(balances.values()).reduce((sum, b) => sum + b.pending, 0);

  // Form state
  const [bankName, setBankName] = useState(INITIAL_USER.bankAccount?.bankName ?? THAI_BANKS[0]);
  const [accountNo, setAccountNo] = useState(INITIAL_USER.bankAccount?.accountNo ?? '089-2-34567-8');
  const [accountName, setAccountName] = useState(INITIAL_USER.bankAccount?.accountName ?? 'นภัสสร วงศ์สุวรรณ');
  const [withdrawAmount, setWithdrawAmount] = useState(availableTotal > 0 ? String(availableTotal) : '');
  const [withdrawNotice, setWithdrawNotice] = useState('');

  // Variant 1 tabs
  const [v1Tab, setV1Tab] = useState<'deals' | 'withdraw' | 'ads'>('deals');

  // Variant 2 bottom sheet & filter
  const [v2SheetOpen, setV2SheetOpen] = useState(false);
  const [v2Filter, setV2Filter] = useState<'all' | 'available' | 'held'>('all');

  // Variant 3 active card
  const [v3Card, setV3Card] = useState<'deals' | 'ads' | 'held'>('deals');

  // Variant 4 accordion
  const [v4Open, setV4Open] = useState<'withdraw' | 'deals' | 'ads'>('withdraw');

  useEffect(() => {
    document.title = t('พรีวิวหน้ากระเป๋าเงินมือถือ (4 แบบ)') + ' | CondoHub';
    const onPopState = () => setVariant(readVariant());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [t]);

  const handleSubmitWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(withdrawAmount);
    if (!Number.isFinite(amount) || amount < MIN_WITHDRAWAL || amount > availableTotal) {
      setWithdrawNotice(t('กรุณากรอกยอดตั้งแต่ {min} และไม่เกิน {max}', { min: formatBaht(MIN_WITHDRAWAL), max: formatBaht(availableTotal) }));
      return;
    }
    const newReq: WithdrawRequest = {
      id: `wd-${Date.now()}`,
      sellerName: INITIAL_USER.displayName,
      requestedBy: INITIAL_USER.id,
      amount,
      bankName,
      accountNo,
      accountName,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setWithdrawRequests((prev) => [newReq, ...prev]);
    setWithdrawNotice(t('ส่งคำขอถอนเงิน {amount} สำเร็จ (ตัวอย่าง)', { amount: formatBaht(amount) }));
    setV2SheetOpen(false);
  };

  const renderWithdrawForm = () => (
    <form onSubmit={handleSubmitWithdraw} className="space-y-3">
      <div>
        <label className="mb-1 block text-[11px] font-semibold text-slate-600">{t('ธนาคารปลายทาง')}</label>
        <select
          value={bankName}
          onChange={(e) => setBankName(e.target.value)}
          className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-900"
        >
          {THAI_BANKS.map((bank) => (
            <option key={bank} value={bank}>{bank}</option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-600">{t('เลขบัญชี')}</label>
          <input
            type="text"
            value={accountNo}
            onChange={(e) => setAccountNo(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-600">{t('ชื่อบัญชี')}</label>
          <input
            type="text"
            value={accountName}
            onChange={(e) => setAccountName(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900"
          />
        </div>
      </div>
      <div>
        <div className="mb-1 flex items-center justify-between">
          <label className="text-[11px] font-semibold text-slate-600">{t('จำนวนเงิน (บาท)')}</label>
          <button
            type="button"
            onClick={() => setWithdrawAmount(String(availableTotal))}
            className="text-[11px] font-bold text-brand-700 hover:underline cursor-pointer"
          >
            {t('ถอนทั้งหมด')} ({formatBaht(availableTotal)})
          </button>
        </div>
        <input
          type="number"
          value={withdrawAmount}
          onChange={(e) => setWithdrawAmount(e.target.value)}
          className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-bold text-slate-900"
        />
      </div>
      {withdrawNotice && (
        <p className="rounded-xl bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-800">
          {withdrawNotice}
        </p>
      )}
      <button
        type="submit"
        disabled={availableTotal < MIN_WITHDRAWAL}
        className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
      >
        <ArrowDownToLine className="h-4 w-4" />
        {t('ยืนยันถอนเงินเข้าบัญชี')}
      </button>
    </form>
  );

  const renderDealList = (list: EscrowTransaction[]) => (
    <div className="space-y-2.5">
      {list.map((tx) => {
        const balance = balances.get(tx.id);
        return (
          <div key={tx.id} className="rounded-2xl border border-slate-200 bg-white p-3 shadow-2xs">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-slate-900">{tx.listingTitle}</p>
                <p className="truncate text-[11px] text-slate-500">{tx.buyerName}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${ESCROW_STATUS[tx.status].tone}`}>
                {t(ESCROW_STATUS[tx.status].label)}
              </span>
            </div>
            <div className="mt-2.5 flex items-baseline justify-between border-t border-slate-100 pt-2">
              <div>
                <p className="text-[10px] text-slate-500">{t('ยอดสุทธิผู้ขาย')}</p>
                <p className="text-sm font-extrabold tabular-nums text-slate-900">{formatBaht(tx.netAmount)}</p>
              </div>
              {balance && balance.available > 0 && (
                <span className="rounded-lg bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">
                  {t('พร้อมถอน')} {formatBaht(balance.available)}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderWithdrawHistory = () => (
    <div className="space-y-2">
      <p className="text-xs font-bold text-slate-700">{t('ประวัติคำขอถอนเงิน')} ({withdrawRequests.length})</p>
      {withdrawRequests.map((req) => (
        <div key={req.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3">
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-900">{req.bankName}</p>
            <p className="text-[11px] text-slate-500">{maskBankAccount(req.accountNo)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-extrabold tabular-nums text-slate-900">{formatBaht(req.amount)}</p>
            <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
              req.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
            }`}>
              {req.status === 'approved' ? t('โอนแล้ว') : t('รออนุมัติ')}
            </span>
          </div>
        </div>
      ))}
    </div>
  );

  const renderAdsList = () => (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between rounded-2xl bg-indigo-50 p-3 text-indigo-950">
        <div>
          <p className="text-[11px] font-semibold text-indigo-700">{t('เครดิตโฆษณาคงเหลือ')}</p>
          <p className="text-xl font-extrabold tabular-nums">{adsCredits.toLocaleString('th-TH')} {t('เครดิต')}</p>
        </div>
        <button type="button" className="rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white cursor-pointer">
          + {t('เติมเครดิต')}
        </button>
      </div>
      {adsTopups.map((topup) => (
        <div key={topup.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3">
          <div>
            <p className="text-xs font-bold text-slate-900">+{topup.credits} {t('เครดิต')}</p>
            <p className="text-[11px] text-slate-500">{topup.paymentMethod}</p>
          </div>
          <span className="text-xs font-bold tabular-nums text-slate-800">{formatBaht(topup.amountBaht)}</span>
        </div>
      ))}
    </div>
  );

  const activeDesign = designs.find((d) => d.id === variant) ?? designs[0];

  return (
    <main className="listing-typography min-h-screen bg-slate-100 pb-10">
      <header className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-base font-bold text-slate-900">{t('พรีวิวหน้ากระเป๋าเงินมือถือ (4 แบบให้เลือก)')}</p>
            <p className="text-xs text-slate-600">{t(activeDesign.desc)}</p>
          </div>
          <a href="/" className="inline-flex min-h-11 items-center font-bold text-brand-800 hover:underline">
            {t('กลับหน้าเว็บหลัก')}
          </a>
        </div>

        <nav aria-label={t('เลือกแบบหน้ากระเป๋าเงินมือถือ')} className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {designs.map((design) => (
            <a
              key={design.id}
              href={`?variant=${design.id}`}
              aria-current={variant === design.id ? 'page' : undefined}
              className={`flex min-h-11 items-center gap-2.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                variant === design.id
                  ? 'border-brand-800 bg-brand-800 text-white shadow-sm'
                  : 'border-slate-300 bg-white text-brand-950 hover:bg-brand-50'
              }`}
              onClick={(event) => {
                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                if (variant === design.id) return;
                history.pushState(null, '', `?variant=${design.id}`);
                setVariant(design.id);
              }}
            >
              <span
                className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold ${
                  variant === design.id ? 'bg-white text-brand-900' : 'bg-brand-100 text-brand-900'
                }`}
              >
                {design.id}
              </span>
              <span className="leading-snug">{t(design.name)}</span>
            </a>
          ))}
        </nav>
      </header>

      {/* Mobile Viewport Simulator */}
      <section className="mx-auto max-w-[390px] px-2 sm:px-0">
        <div className="relative flex h-[680px] flex-col overflow-hidden rounded-[2rem] border-4 border-slate-800 bg-slate-50 shadow-2xl">
          {/* VARIANT 1: Banking App Style */}
          {variant === 1 && (
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
              <div className="bg-linear-to-br from-brand-800 to-brand-950 px-4 pt-4 pb-5 text-white">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-brand-100">
                    <Wallet className="h-4 w-4" />
                    {t('ยอดพร้อมถอนเข้าบัญชี')}
                  </span>
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold">
                    {t('เครดิตโฆษณา')}: {adsCredits}
                  </span>
                </div>
                <p className="mt-1.5 text-3xl font-extrabold tabular-nums">{formatBaht(availableTotal)}</p>
                <div className="mt-3 flex gap-2 text-[11px] text-brand-100">
                  <span>{t('รอตรวจรับ')}: <strong className="text-white">{formatBaht(heldTotal)}</strong></span>
                  <span>·</span>
                  <span>{t('รออนุมัติถอน')}: <strong className="text-white">{formatBaht(pendingTotal)}</strong></span>
                </div>
                <div className="mt-3.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setV1Tab('withdraw')}
                    className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-white text-xs font-bold text-brand-950 shadow-sm cursor-pointer"
                  >
                    <ArrowDownToLine className="h-3.5 w-3.5" />
                    {t('ถอนเงิน')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setV1Tab('ads')}
                    className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-white/15 text-xs font-bold text-white cursor-pointer"
                  >
                    <Coins className="h-3.5 w-3.5" />
                    {t('เครดิตโฆษณา')}
                  </button>
                </div>
              </div>

              <div className="sticky top-0 z-10 grid grid-cols-3 border-b border-slate-200 bg-white p-1.5">
                {[
                  { id: 'deals' as const, label: t('รายการดีล') },
                  { id: 'withdraw' as const, label: t('ถอนเงิน') },
                  { id: 'ads' as const, label: t('โฆษณา') },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setV1Tab(tab.id)}
                    className={`rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
                      v1Tab === tab.id ? 'bg-brand-50 text-brand-800' : 'text-slate-500'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="space-y-4 p-3">
                {v1Tab === 'deals' && renderDealList(escrowTxs)}
                {v1Tab === 'withdraw' && (
                  <>
                    <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs">
                      <h3 className="mb-3 text-xs font-bold text-slate-900">{t('ถอนเงินดีลเข้าบัญชีธนาคาร')}</h3>
                      {renderWithdrawForm()}
                    </div>
                    {renderWithdrawHistory()}
                  </>
                )}
                {v1Tab === 'ads' && renderAdsList()}
              </div>
            </div>
          )}

          {/* VARIANT 2: Quick Action + Bottom Sheet */}
          {variant === 2 && (
            <>
              <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-3 space-y-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-semibold text-slate-500">{t('ยอดพร้อมถอน')}</p>
                      <p className="text-2xl font-extrabold tabular-nums text-brand-900">{formatBaht(availableTotal)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] font-semibold text-slate-500">{t('เครดิตโฆษณา')}</p>
                      <p className="text-base font-extrabold tabular-nums text-indigo-700">{adsCredits}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setV2SheetOpen(true)}
                    className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-700 text-xs font-bold text-white shadow-sm hover:bg-brand-800 cursor-pointer"
                  >
                    <ArrowDownToLine className="h-4 w-4" />
                    {t('ถอนเงินเข้าบัญชีธนาคาร')}
                  </button>
                </div>

                <div className="flex gap-1.5 overflow-x-auto pb-0.5">
                  {[
                    { id: 'all' as const, label: t('ทั้งหมด') },
                    { id: 'available' as const, label: t('พร้อมถอน') },
                    { id: 'held' as const, label: t('รอตรวจรับ') },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setV2Filter(f.id)}
                      className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold cursor-pointer ${
                        v2Filter === f.id ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {renderDealList(
                  escrowTxs.filter((tx) => {
                    if (v2Filter === 'available') return (balances.get(tx.id)?.available ?? 0) > 0;
                    if (v2Filter === 'held') return tx.status === 'held';
                    return true;
                  })
                )}
                {renderWithdrawHistory()}
              </div>

              {v2SheetOpen && (
                <div className="absolute inset-0 z-20 flex flex-col justify-end bg-slate-950/45">
                  <div className="max-h-[82%] overflow-y-auto rounded-t-2xl bg-white p-4 shadow-2xl">
                    <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5">
                      <h3 className="text-sm font-bold text-slate-900">{t('ถอนเงินดีลเข้าบัญชีธนาคาร')}</h3>
                      <button
                        type="button"
                        onClick={() => setV2SheetOpen(false)}
                        aria-label={t('ปิด')}
                        className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    {renderWithdrawForm()}
                  </div>
                </div>
              )}
            </>
          )}

          {/* VARIANT 3: Swipeable Account Cards */}
          {variant === 3 && (
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
              <div className="p-3 pb-2">
                <p className="mb-2 text-xs font-bold text-slate-700">{t('เลือกกระเป๋าเงิน (แตะหรือเลื่อน)')}</p>
                <div className="flex snap-x gap-2.5 overflow-x-auto pb-2">
                  <button
                    type="button"
                    onClick={() => setV3Card('deals')}
                    className={`w-[78%] shrink-0 snap-start rounded-2xl p-3.5 text-left transition cursor-pointer ${
                      v3Card === 'deals'
                        ? 'bg-brand-800 text-white shadow-md ring-2 ring-brand-400'
                        : 'border border-slate-200 bg-white text-slate-900'
                    }`}
                  >
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold opacity-85">
                      <Wallet className="h-3.5 w-3.5" />
                      {t('เงินดีลพร้อมถอน')}
                    </p>
                    <p className="mt-1 text-2xl font-extrabold tabular-nums">{formatBaht(availableTotal)}</p>
                    <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold">
                      {t('แตะเพื่อถอนเงิน & ดูดีล')} <ChevronRight className="h-3.5 w-3.5" />
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setV3Card('ads')}
                    className={`w-[78%] shrink-0 snap-start rounded-2xl p-3.5 text-left transition cursor-pointer ${
                      v3Card === 'ads'
                        ? 'bg-indigo-700 text-white shadow-md ring-2 ring-indigo-300'
                        : 'border border-slate-200 bg-white text-slate-900'
                    }`}
                  >
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold opacity-85">
                      <Sparkles className="h-3.5 w-3.5" />
                      {t('เครดิตโฆษณา')}
                    </p>
                    <p className="mt-1 text-2xl font-extrabold tabular-nums">{adsCredits} {t('เครดิต')}</p>
                    <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold">
                      {t('ประวัติการเติมเครดิต')} <ChevronRight className="h-3.5 w-3.5" />
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setV3Card('held')}
                    className={`w-[78%] shrink-0 snap-start rounded-2xl p-3.5 text-left transition cursor-pointer ${
                      v3Card === 'held'
                        ? 'bg-amber-600 text-white shadow-md ring-2 ring-amber-300'
                        : 'border border-slate-200 bg-white text-slate-900'
                    }`}
                  >
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold opacity-85">
                      <Clock className="h-3.5 w-3.5" />
                      {t('เงินพักรอตรวจรับ')}
                    </p>
                    <p className="mt-1 text-2xl font-extrabold tabular-nums">{formatBaht(heldTotal)}</p>
                    <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold">
                      {t('ดูรายการที่รอปล่อยเงิน')} <ChevronRight className="h-3.5 w-3.5" />
                    </p>
                  </button>
                </div>
              </div>

              <div className="space-y-4 px-3 pb-4">
                {v3Card === 'deals' && (
                  <>
                    <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs">
                      <h3 className="mb-2.5 text-xs font-bold text-slate-900">{t('ถอนเงินดีลเข้าบัญชีธนาคาร')}</h3>
                      {renderWithdrawForm()}
                    </div>
                    {renderDealList(escrowTxs)}
                  </>
                )}
                {v3Card === 'ads' && renderAdsList()}
                {v3Card === 'held' && renderDealList(escrowTxs.filter((tx) => tx.status === 'held'))}
              </div>
            </div>
          )}

          {/* VARIANT 4: Step-by-Step Accordion */}
          {variant === 4 && (
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-3 space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-2xl bg-brand-900 p-3 text-white">
                  <p className="text-[10px] text-brand-200">{t('พร้อมถอน')}</p>
                  <p className="text-lg font-extrabold tabular-nums">{formatBaht(availableTotal)}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-3">
                  <p className="text-[10px] text-slate-500">{t('เครดิตโฆษณา')}</p>
                  <p className="text-lg font-extrabold tabular-nums text-indigo-700">{adsCredits} {t('เครดิต')}</p>
                </div>
              </div>

              {[
                {
                  id: 'withdraw' as const,
                  icon: Building2,
                  title: t('1. ถอนเงินดีลเข้าบัญชีธนาคาร'),
                  badge: formatBaht(availableTotal),
                },
                {
                  id: 'deals' as const,
                  icon: ShieldCheck,
                  title: t('2. รายการเงินดีลคอนโด'),
                  badge: `${escrowTxs.length} ${t('รายการ')}`,
                },
                {
                  id: 'ads' as const,
                  icon: CreditCard,
                  title: t('3. เครดิตโฆษณา & ประวัติ'),
                  badge: `${adsCredits} ${t('เครดิต')}`,
                },
              ].map(({ id, icon: Icon, title, badge }) => {
                const isOpen = v4Open === id;
                return (
                  <div key={id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
                    <button
                      type="button"
                      onClick={() => setV4Open(id)}
                      className="flex w-full items-center justify-between gap-2 px-3.5 py-3 text-left cursor-pointer"
                    >
                      <span className="flex items-center gap-2 text-xs font-bold text-slate-900">
                        <Icon className="h-4 w-4 text-brand-700" />
                        {title}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                          {badge}
                        </span>
                        {isOpen ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="border-t border-slate-100 bg-slate-50/50 p-3">
                        {id === 'withdraw' && (
                          <div className="space-y-4">
                            {renderWithdrawForm()}
                            {renderWithdrawHistory()}
                          </div>
                        )}
                        {id === 'deals' && renderDealList(escrowTxs)}
                        {id === 'ads' && renderAdsList()}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
