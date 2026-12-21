import { useT } from '../i18n/language';
import {
  AlertTriangle,
  ArrowDownToLine,
  Building,
  CheckCircle2,
  Clock,
  Coins,
  CreditCard,
  Receipt,
  Wallet,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { THAI_BANKS } from '../data/platformMock';
import type {
  AdsTopUpRequest,
  EscrowStatus,
  EscrowTransaction,
  UserProfile,
  WithdrawRequest,
} from '../types/platform';
import { ESCROW_STATUS, formatEscrowMoney as formatBaht, getWithdrawalBalances, maskBankAccount, MIN_WITHDRAWAL } from '../utils/escrow';
import { formatThaiDate } from '../utils/format';

interface WalletViewProps {
  currentAccount: UserProfile | null;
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
type DealStatusFilter = 'all' | 'pending_withdrawal' | EscrowStatus;

export function WalletView({
  currentAccount,
  escrowTxs,
  withdrawRequests,
  adsTopUps,
  adsCredits,
  defaultBank,
  onRequestWithdraw,
  onTopUpAdsCredits,
}: WalletViewProps) {
  const t = useT();
  const [activeTab, setActiveTab] = useState<WalletTab>('deals');
  const [dealStatusFilter, setDealStatusFilter] = useState<DealStatusFilter>('all');
  const [dealTypeFilter, setDealTypeFilter] = useState<'all' | 'sale' | 'rent'>('all');
  const [pinnedTop, setPinnedTop] = useState<number | null>(null);
  const availableAmountRef = useRef<HTMLParagraphElement>(null);
  const creditAmountRef = useRef<HTMLParagraphElement>(null);
  const withdrawFormRef = useRef<HTMLDivElement>(null);

  const openWithdrawSection = () => {
    setActiveTab('withdraw');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        withdrawFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  };

  const balances = getWithdrawalBalances(escrowTxs, withdrawRequests);
  const heldTotal = escrowTxs.filter((tx) => tx.status === 'held').reduce((sum, tx) => sum + tx.amount, 0);
  const disputedTotal = escrowTxs.filter((tx) => tx.status === 'disputed').reduce((sum, tx) => sum + tx.amount, 0);
  const availableTotal = Math.round(Array.from(balances.values()).reduce((sum, balance) => sum + balance.available, 0) * 100) / 100;
  const pendingTotal = Array.from(balances.values()).reduce((sum, balance) => sum + balance.pending, 0);
  const availableAmount = formatBaht(availableTotal);
  const creditAmount = adsCredits.toLocaleString('th-TH');
  const walletRequests = currentAccount ? withdrawRequests.filter((request) => request.requestedBy
    ? request.requestedBy === currentAccount.id
    : request.sellerName === currentAccount.displayName) : [];

  const [bankName, setBankName] = useState(
    defaultBank?.bankName ?? THAI_BANKS[0]
  );
  const [accountNo, setAccountNo] = useState(
    defaultBank?.accountNo ?? ''
  );
  const [accountName, setAccountName] = useState(
    defaultBank?.accountName ?? ''
  );
  const [withdrawAmount, setWithdrawAmount] = useState(
    availableTotal > 0 ? String(availableTotal) : ''
  );
  const [withdrawError, setWithdrawError] = useState('');

  useEffect(() => {
    const header = document.getElementById('site-header');
    const available = availableAmountRef.current;
    const credits = creditAmountRef.current;
    if (!header || !available || !credits) return;

    let amountObserver: IntersectionObserver | undefined;
    const observeAmounts = () => {
      amountObserver?.disconnect();
      const headerHeight = Math.ceil(header.getBoundingClientRect().height);
      const updatePinnedBalance = () => {
        const isBehindHeader = [available, credits].some((amount) => amount.getBoundingClientRect().top < headerHeight);
        setPinnedTop(isBehindHeader ? headerHeight : null);
      };
      amountObserver = new IntersectionObserver(updatePinnedBalance, {
        rootMargin: `-${headerHeight}px 0px 0px 0px`,
        threshold: 1,
      });
      amountObserver.observe(available);
      amountObserver.observe(credits);
    };

    const headerObserver = new ResizeObserver(observeAmounts);
    headerObserver.observe(header);
    return () => {
      headerObserver.disconnect();
      amountObserver?.disconnect();
    };
  }, []);

  const filteredDeals = escrowTxs.filter((tx) => {
    if (dealTypeFilter !== 'all' && tx.listingType !== dealTypeFilter) return false;
    const balance = balances.get(tx.id);
    if (dealStatusFilter === 'available') return (balance?.available ?? 0) > 0;
    if (dealStatusFilter === 'pending_withdrawal') return (balance?.pending ?? 0) > 0;
    if (dealStatusFilter === 'withdrawn') return tx.status === 'withdrawn' || (balance?.approved ?? 0) > 0;
    return dealStatusFilter === 'all' || tx.status === dealStatusFilter;
  });

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(withdrawAmount);
    if (!Number.isFinite(amount) || amount < MIN_WITHDRAWAL || amount > availableTotal || Math.abs(amount * 100 - Math.round(amount * 100)) > 1e-7) {
      setWithdrawError(t('กรอกยอดตั้งแต่ {min} และไม่เกินยอดพร้อมถอน {max}', { min: formatBaht(MIN_WITHDRAWAL), max: formatBaht(availableTotal) }));
      return;
    }
    if (!/^\d{6,20}$/.test(accountNo.replace(/[\s-]/g, '')) || !accountName.trim()) {
      setWithdrawError('ตรวจสอบเลขบัญชีและชื่อบัญชีปลายทาง');
      return;
    }
    setWithdrawError('');
    onRequestWithdraw(amount, bankName, accountNo.trim(), accountName.trim());
  };

  return (
    <div className={`listing-typography min-w-0 space-y-6 ${pinnedTop === null ? '' : '[&_button]:scroll-mt-20 [&_input]:scroll-mt-20 [&_select]:scroll-mt-20'}`}>
      {/* Mobile Banking Hero Card + 3 Segmented Tabs (< sm) */}
      <section aria-label={t("สรุปยอด Wallet มือถือ")} className="space-y-3 sm:hidden">
        <div className="rounded-2xl bg-linear-to-br from-brand-800 to-brand-950 p-4 text-white shadow-md">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-brand-100">
              <Wallet className="h-4 w-4 shrink-0" aria-hidden="true" />
              {t("ยอดพร้อมถอนเข้าบัญชี")}
            </span>
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold">
              {t("เครดิต")}: {creditAmount}
            </span>
          </div>
          <p className="mt-1.5 text-3xl font-extrabold tabular-nums">{availableAmount}</p>
          <div className="mt-2 flex flex-wrap gap-x-2 gap-y-0.5 text-[11px] text-brand-100">
            <span>{t("รอตรวจรับ")}: <strong className="text-white">{formatBaht(heldTotal)}</strong></span>
            <span>·</span>
            <span>{t("รออนุมัติถอน")}: <strong className="text-white">{formatBaht(pendingTotal)}</strong></span>
            {disputedTotal > 0 && (
              <>
                <span>·</span>
                <span>{t("ข้อพิพาท")}: <strong className="text-white">{formatBaht(disputedTotal)}</strong></span>
              </>
            )}
          </div>
          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={openWithdrawSection}
              className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-white text-xs font-bold text-brand-950 shadow-sm hover:bg-brand-50 cursor-pointer"
            >
              <ArrowDownToLine className="h-3.5 w-3.5" />
              {t("ถอนเงิน")}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ads')}
              className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-white/15 text-xs font-bold text-white hover:bg-white/25 cursor-pointer"
            >
              <Coins className="h-3.5 w-3.5" />
              {t("เครดิตโฆษณา")}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
          <button
            type="button"
            aria-pressed={activeTab === 'deals'}
            onClick={() => setActiveTab('deals')}
            className={`rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
              activeTab === 'deals' ? 'bg-brand-600 text-white shadow-xs' : 'text-slate-600'
            }`}
          >
            {t("รายการดีล")} ({escrowTxs.length})
          </button>
          <button
            type="button"
            aria-pressed={activeTab === 'withdraw'}
            onClick={openWithdrawSection}
            className={`rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
              activeTab === 'withdraw' ? 'bg-brand-600 text-white shadow-xs' : 'text-slate-600'
            }`}
          >
            {t("ถอนเงิน")} ({walletRequests.length})
          </button>
          <button
            type="button"
            aria-pressed={activeTab === 'ads'}
            onClick={() => setActiveTab('ads')}
            className={`rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
              activeTab === 'ads' ? 'bg-brand-600 text-white shadow-xs' : 'text-slate-600'
            }`}
          >
            {t("โฆษณา")}
          </button>
        </div>
      </section>

      <header className="hidden sm:block">
        <h1 className="text-2xl font-bold sm:text-3xl">{t("กระเป๋าเงิน")}</h1>
        <p className="listing-secondary mt-1 text-slate-600">{t("ติดตามเงินซื้อขายและเช่า แยกจากเครดิตโฆษณา")}</p>
      </header>

      <section aria-label={t("สรุปยอด Wallet")} className="hidden min-w-0 grid-cols-2 gap-2 sm:grid sm:gap-3 md:grid-cols-3">
        <div className="min-w-0 rounded-2xl bg-brand-900 p-2.5 text-white sm:p-5">
          <h2 className="flex items-center gap-1.5 text-sm font-semibold sm:text-base"><Wallet size={16} className="shrink-0" aria-hidden="true" />{t("ยอดพร้อมถอน")}</h2>
          <p ref={availableAmountRef} className="mt-2 wrap-anywhere text-xl font-bold tabular-nums sm:text-3xl">{availableAmount}</p>
          <p className="listing-secondary mt-1 text-brand-100">{t("ยอดสุทธิหลังหักค่าธรรมเนียมและยอดคำขอถอน")}</p>
          <button type="button" onClick={openWithdrawSection} className="mt-3 min-h-11 rounded-xl bg-white px-2 py-2 text-sm font-bold text-brand-950 hover:bg-brand-50 sm:px-4">{t("ไปหน้าถอนเงิน")}</button>
        </div>
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-2.5 sm:p-5 md:order-last">
          <h2 className="flex items-center gap-1.5 text-sm font-semibold sm:text-base"><Coins size={16} className="shrink-0 text-indigo-700" aria-hidden="true" />{t("เครดิตโฆษณา")}</h2>
          <p ref={creditAmountRef} className="mt-2 wrap-anywhere text-xl font-bold tabular-nums sm:text-2xl">{creditAmount} <span className="text-sm font-medium">{t("เครดิต")}</span></p>
          <button type="button" onClick={() => setActiveTab('ads')} className="mt-2 min-h-11 rounded-xl px-2 text-sm font-semibold text-indigo-800 hover:underline">{t("ดูเครดิตโฆษณา")}</button>
        </div>
        <div className="col-span-2 min-w-0 rounded-2xl border border-slate-200 bg-white p-3 sm:p-5 md:col-span-1">
          <h2 className="flex items-center gap-2 font-semibold"><Clock size={18} className="shrink-0 text-amber-700" />{t(" เงินดีลที่ยังใช้ไม่ได้")}</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3"><dt>{t("พักเงินรอตรวจรับ")}</dt><dd className="font-bold tabular-nums">{formatBaht(heldTotal)}</dd></div>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3"><dt>{t("ติดข้อพิพาท")}</dt><dd className="font-bold tabular-nums">{formatBaht(disputedTotal)}</dd></div>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 border-t border-slate-100 pt-2"><dt>{t("กันไว้สำหรับคำขอถอน")}</dt><dd className="font-bold tabular-nums">{formatBaht(pendingTotal)}</dd></div>
          </dl>
        </div>
      </section>

      {pinnedTop !== null && (
        <div
          aria-hidden="true"
          data-wallet-pinned-balances
          style={{ top: pinnedTop }}
          className="pointer-events-none fixed inset-x-0 z-30 hidden sm:block"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <dl className="grid grid-cols-2 divide-x divide-slate-200 rounded-b-2xl border border-slate-200 bg-white px-1.5 py-2 shadow-md sm:max-w-md">
              <div className="min-w-0 px-2">
                <dt className="text-xs font-semibold text-brand-900">{t("ยอดพร้อมถอน")}</dt>
                <dd className="wrap-anywhere text-base font-bold tabular-nums text-brand-950">{availableAmount}</dd>
              </div>
              <div className="min-w-0 px-2">
                <dt className="text-xs font-semibold text-indigo-800">{t("เครดิตโฆษณา")}</dt>
                <dd className="wrap-anywhere text-base font-bold tabular-nums text-indigo-950">{creditAmount} <span className="text-xs font-medium">{t("เครดิต")}</span></dd>
              </div>
            </dl>
          </div>
        </div>
      )}

      {/* Category Switcher Tabs (sm+) */}
      <div className="hidden flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xs sm:flex">
        <button
          type="button"
          aria-pressed={activeTab === 'deals'}
          onClick={() => setActiveTab('deals')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer sm:text-sm ${
            activeTab === 'deals'
              ? 'bg-brand-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Receipt className="h-4 w-4" />
          {t("รายการเงินดีลคอนโด (")}{escrowTxs.length})
        </button>

        <button
          type="button"
          aria-pressed={activeTab === 'withdraw'}
          onClick={openWithdrawSection}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer sm:text-sm ${
            activeTab === 'withdraw'
              ? 'bg-brand-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ArrowDownToLine className="h-4 w-4" />
          {t("ถอนเงินเข้าบัญชี & ประวัติ (")}{walletRequests.length})
        </button>

        <button
          type="button"
          aria-pressed={activeTab === 'ads'}
          onClick={() => setActiveTab('ads')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer sm:text-sm ${
            activeTab === 'ads'
              ? 'bg-brand-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Coins className="h-4 w-4" />
          {t("เติมเครดิตยิงแอดโฆษณา")}
        </button>
      </div>

      {/* ==================== TAB 1: DEAL TRANSACTIONS ==================== */}
      {activeTab === 'deals' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Building className="h-5 w-5 text-brand-600" />
                {t("รายการรับ-พักเงินดีลคอนโด (ซื้อ-ขาย / เช่า)")}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {t("กรองดูตามประเภทประกาศ (ขาย/เช่า) และสถานะเงินได้ด้านขวา")}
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
              ).map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setDealTypeFilter(filter.id)}
                  aria-pressed={dealTypeFilter === filter.id}
                  className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                    dealTypeFilter === filter.id
                      ? 'bg-white text-brand-700 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t(filter.label)}
                </button>
              ))}
            </div>
          </div>

          {/* Status Filter Pills */}
          <div className="mt-3 flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1">
            {(
              [
                { id: 'all', label: 'ทุกสถานะ ({count})' },
                { id: 'held', label: 'พักเงินรอตรวจรับ' },
                { id: 'available', label: 'พร้อมถอนเงิน' },
                { id: 'pending_withdrawal', label: 'รออนุมัติถอน' },
                { id: 'withdrawn', label: 'อนุมัติถอนแล้ว' },
                { id: 'disputed', label: 'มีข้อพิพาท' },
                { id: 'refunded', label: 'คืนเงินแล้ว' },
              ] as { id: DealStatusFilter; label: string }[]
            ).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setDealStatusFilter(st.id)}
                aria-pressed={dealStatusFilter === st.id}
                className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  dealStatusFilter === st.id
                    ? 'bg-brand-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {t(st.label, { count: escrowTxs.length })}
              </button>
            ))}
          </div>

          {/* List */}
          <div className="mt-4 space-y-3">
            {filteredDeals.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
                {t("ไม่มีรายการในหมวดหมู่ที่เลือก")}
              </div>
            ) : (
              filteredDeals.map((tx) => {
                const meta = ESCROW_STATUS[tx.status];
                const balance = balances.get(tx.id);
                return (
                  <div
                    key={tx.id}
                    className="rounded-2xl border border-slate-200 p-4 transition hover:border-brand-300"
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
                            {tx.listingType === 'sale' ? t("ขาย") : t("เช่า")}
                          </span>
                          <p className="text-sm font-bold text-slate-900">
                            {tx.listingTitle}
                          </p>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          {t("ผู้ซื้อ: ")}{tx.buyerName}{t(" → ผู้ขาย: ")}{tx.sellerName} ·{' '}
                          {formatThaiDate(tx.createdAt)}
                        </p>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${meta.tone}`}
                      >
                        {tx.status === 'disputed' ? (
                          <AlertTriangle className="h-3.5 w-3.5" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        {t(meta.label)}
                      </span>
                    </div>
                    {balance && (
                      <p className="listing-secondary mt-2 text-slate-700">
                        {t("พร้อมถอน ")}<strong>{formatBaht(balance.available)}</strong>
                        {balance.pending > 0 && ` · รออนุมัติ ${formatBaht(balance.pending)}`}
                        {balance.approved > 0 && ` · อนุมัติถอนแล้ว ${formatBaht(balance.approved)}`}
                      </p>
                    )}

                    <dl className="mt-3 grid grid-cols-1 gap-1.5 rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-xs sm:grid-cols-3 sm:gap-3">
                      <div className="flex items-center justify-between sm:block">
                        <dt className="text-slate-500">{t("ยอดชำระรวม")}</dt>
                        <dd className="font-bold tabular-nums text-slate-900 sm:mt-0.5 sm:text-sm">
                          {formatBaht(tx.amount)}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between sm:block">
                        <dt className="text-slate-500">{t("ค่าธรรมเนียม")}</dt>
                        <dd className="font-bold tabular-nums text-slate-900 sm:mt-0.5 sm:text-sm">
                          {tx.status === 'refunded' ? '—' : formatBaht(tx.feeAmount)}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between border-t border-slate-200/80 pt-1.5 sm:block sm:border-t-0 sm:pt-0">
                        <dt className="font-semibold text-slate-700 sm:font-normal sm:text-slate-500">
                          {tx.status === 'refunded' ? t("ยอดคืนผู้ซื้อ") : t("ยอดสุทธิผู้ขาย")}
                        </dt>
                        <dd className="text-sm font-extrabold tabular-nums text-emerald-700 sm:mt-0.5">
                          {formatBaht(tx.status === 'refunded' ? tx.amount : tx.netAmount)}
                        </dd>
                      </div>
                    </dl>
                    {tx.note && (
                      <p className="mt-2 text-xs text-slate-500">{t("หมายเหตุ: ")}{tx.note}</p>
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
          <div ref={withdrawFormRef} className="scroll-mt-32 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <ArrowDownToLine className="h-5 w-5 text-emerald-600" />
              {t("ถอนเงินดีลเข้าบัญชีธนาคาร")}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {t("ยอดเงินพร้อมถอนปัจจุบัน:")}{' '}
              <strong className="text-emerald-700">{formatBaht(availableTotal)}</strong>
            </p>

            <form onSubmit={handleWithdrawSubmit} className="mt-4 space-y-3">
              <div>
                <label htmlFor="withdraw-bank" className="listing-secondary mb-1 block font-semibold text-slate-800">
                  {t("ธนาคารปลายทาง")}
                </label>
                <select
                  id="withdraw-bank"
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
                <label htmlFor="withdraw-account" className="listing-secondary mb-1 block font-semibold text-slate-800">
                  {t("เลขที่บัญชี")}
                </label>
                <input
                  id="withdraw-account"
                  type="text"
                  inputMode="numeric"
                  value={accountNo}
                  onChange={(e) => setAccountNo(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
                  required
                />
              </div>

              <div>
                <label htmlFor="withdraw-owner" className="listing-secondary mb-1 block font-semibold text-slate-800">
                  {t("ชื่อบัญชี (ต้องตรงกับบัตรประชาชนผู้ขาย)")}
                </label>
                <input
                  id="withdraw-owner"
                  type="text"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
                  required
                />
              </div>

              <div>
                <div className="mb-1 flex flex-wrap items-center justify-between gap-1">
                  <label htmlFor="withdraw-amount" className="listing-secondary font-semibold text-slate-800">
                    {t("จำนวนเงินที่ต้องการถอน")}
                  </label>
                  {availableTotal > 0 && (
                    <button
                      type="button"
                      onClick={() => setWithdrawAmount(String(availableTotal))}
                      className="text-xs font-bold text-brand-600 hover:underline cursor-pointer"
                    >
                      {t("ถอนทั้งหมด (")}{formatBaht(availableTotal)})
                    </button>
                  )}
                </div>
                <input
                  id="withdraw-amount"
                  type="number"
                  inputMode="decimal"
                  min={MIN_WITHDRAWAL}
                  max={availableTotal}
                  step="0.01"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder={t("กรอกจำนวนเงิน")}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-900"
                  required
                />
              </div>

              <p role="alert" className={withdrawError ? 'listing-secondary text-rose-800' : 'sr-only'}>{withdrawError && t(withdrawError)}</p>

              <button
                type="submit"
                disabled={availableTotal < MIN_WITHDRAWAL}
                className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-700 disabled:bg-slate-200 disabled:text-slate-400 cursor-pointer"
              >
                {t("ทบทวนคำขอถอนเงิน")}
              </button>
            </form>
          </div>

          {/* Withdraw History */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Clock className="h-5 w-5 text-brand-600" />
              {t("ประวัติคำขอถอนเงินเข้าบัญชี (")}{walletRequests.length})
            </h3>
            <div className="mt-4 space-y-2.5">
              {walletRequests.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
                  {t("ยังไม่มีประวัติการถอนเงิน")}
                </div>
              ) : (
                walletRequests.map((wd) => (
                  <div
                    key={wd.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <div>
                      <p className="text-base font-extrabold text-slate-900">
                        {formatBaht(wd.amount)}
                      </p>
                      <p className="text-xs text-slate-600">
                        {wd.bankName} · {maskBankAccount(wd.accountNo)} · {wd.accountName}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {t("ส่งคำขอเมื่อ ")}{formatThaiDate(wd.createdAt)}
                        {wd.approvedAt
                          ? t(" · อนุมัติเมื่อ {v0}", { v0: formatThaiDate(wd.approvedAt) })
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
                      {wd.status === 'approved' ? t("อนุมัติคำขอแล้ว") : t("รออนุมัติ")}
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
          <div className="border-b border-slate-100 pb-4">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <CreditCard className="h-5 w-5 shrink-0 text-amber-500" aria-hidden="true" />
              {t("เติมเครดิตยิงแอดโฆษณาในเว็บ (Ads Credit)")}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {t("ใช้สำหรับดันประกาศ Spotlight / HOT บนหน้าค้นหาและแผนที่ (แยกบัญชีจากเงินดีลขาย-เช่า)")}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { amount: 500, bonus: 'แพ็กเริ่มต้น', desc: 'เหมาะสำหรับทดลองดันประกาศ 3–5 วัน' },
              { amount: 1500, bonus: 'ยอดนิยม', desc: 'เหมาะสำหรับยิงแอด Spotlight หลายห้อง' },
              { amount: 3000, bonus: 'คุ้มที่สุด', desc: 'เหมาะสำหรับเอเจนท์และเจ้าของหลายยูนิต' },
            ].map((pkg) => (
              <div
                key={pkg.amount}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-brand-400"
              >
                <div>
                  <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                    {pkg.bonus}
                  </span>
                  <p className="mt-2 text-2xl font-extrabold text-slate-900">
                    +{pkg.amount.toLocaleString()}{' '}
                    <span className="text-xs font-bold text-slate-500">{t("เครดิต")}</span>
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{pkg.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onTopUpAdsCredits(pkg.amount)}
                  className="mt-4 w-full rounded-xl bg-brand-600 py-2 text-xs font-bold text-white transition hover:bg-brand-700 cursor-pointer"
                >
                  {t("เติม ")}{formatBaht(pkg.amount)} (QR PromptPay)
                </button>
              </div>
            ))}
          </div>

          {/* Ads Top-Up History */}
          <div className="mt-6 border-t border-slate-100 pt-5">
            <h4 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Clock className="h-4 w-4 text-brand-600" />
              {t("ประวัติการเติมเครดิตยิงแอดทั้งหมด (")}{adsTopUps.length}{t(" รายการ)")}
            </h4>
            <div className="mt-3 space-y-2">
              {adsTopUps.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-500">
                  {t("ยังไม่มีประวัติการเติมเครดิตยิงแอด")}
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
                          +{topup.credits.toLocaleString()}{t(" เครดิต (")}{formatBaht(topup.amountBaht)})
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {topup.paymentMethod}{t(" · สลิป: ")}{topup.slipRef} · {formatThaiDate(topup.createdAt)}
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
                        ? t("เติมสำเร็จ")
                        : topup.status === 'pending'
                          ? t("รอตรวจสลิป")
                          : topup.status === 'credited_error'
                            ? t("รอแก้ไขเครดิต")
                            : t("ปฏิเสธ")}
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
