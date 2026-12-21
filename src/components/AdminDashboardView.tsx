import { useT } from '../i18n/language';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Coins,
  CreditCard,
  KeyRound,
  Scale,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Users,
  Wallet,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import type { CondoListing } from '../types/condo';
import type {
  AdminManagedUser,
  AdsCampaign,
  AdsTopUpRequest,
  EscrowTransaction,
  UserTier,
  WithdrawRequest,
} from '../types/platform';
import { ESCROW_STATUS, formatEscrowMoney as formatBaht, getWithdrawalBalances, maskBankAccount } from '../utils/escrow';
import { formatThaiDate } from '../utils/format';
import { SellerDialog } from './SellerDialog';

interface AdminDashboardViewProps {
  listings: CondoListing[];
  escrowTxs: EscrowTransaction[];
  withdrawRequests: WithdrawRequest[];
  campaigns: AdsCampaign[];
  adsTopUps: AdsTopUpRequest[];
  users: AdminManagedUser[];
  onApproveWithdraw: (id: string) => void;
  onResolveDispute: (txId: string, decision: 'release' | 'refund') => void;
  onApproveAdsTopUp: (id: string) => void;
  onRejectAdsTopUp: (id: string) => void;
  onResetUserPassword: (userId: string, newPassword: string) => void;
  onUpdateUserCredits: (userId: string, newCredits: number, reason: string) => void;
}

type AdminTab =
  | 'overview'
  | 'payouts'
  | 'ads_approval'
  | 'listings'
  | 'settings';

export function AdminDashboardView({
  listings,
  escrowTxs,
  withdrawRequests,
  campaigns,
  adsTopUps,
  users,
  onApproveWithdraw,
  onResolveDispute,
  onApproveAdsTopUp,
  onRejectAdsTopUp,
  onResetUserPassword,
  onUpdateUserCredits,
}: AdminDashboardViewProps) {
  const t = useT();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // Settings & User Account Management state
  const [userSearch, setUserSearch] = useState('');
  const [userTierFilter, setUserTierFilter] = useState<'all' | UserTier>('all');
  const [resetTargetUser, setResetTargetUser] = useState<AdminManagedUser | null>(null);
  const [newUserPassword, setNewUserPassword] = useState('');
  const [confirmUserPassword, setConfirmUserPassword] = useState('');
  const [forceChangeNextLogin, setForceChangeNextLogin] = useState(true);
  const [passwordError, setPasswordError] = useState('');
  const [editCreditUser, setEditCreditUser] = useState<AdminManagedUser | null>(null);
  const [editCreditValue, setEditCreditValue] = useState('');
  const [editCreditReason, setEditCreditReason] = useState(
    'เติม/แก้ไขเครดิตให้ผู้ใช้ (กรณีอนุมัติแล้วเครดิตไม่เข้า)'
  );
  const [requireKycWithdraw, setRequireKycWithdraw] = useState(true);
  const [requireOtpRegister, setRequireOtpRegister] = useState(true);

  // Strict financial separation
  const escrowHeldPool = escrowTxs
    .filter((t) => t.status === 'held' || t.status === 'disputed')
    .reduce((s, t) => s + t.amount, 0);
  const withdrawalBalances = getWithdrawalBalances(escrowTxs, withdrawRequests);
  const escrowAvailablePool = Array.from(withdrawalBalances.values()).reduce((s, balance) => s + balance.available, 0);
  const feeRevenue = escrowTxs.filter((t) => t.status === 'available' || t.status === 'withdrawn').reduce((s, t) => s + t.feeAmount, 0);
  const adsApprovedRevenue = adsTopUps
    .filter((t) => t.status === 'approved' || t.status === 'credited_error')
    .reduce((s, t) => s + t.amountBaht, 0);
  const adsSpentRevenue = campaigns.reduce((s, c) => s + c.costCredits, 0);

  const pendingWithdraws = withdrawRequests.filter((w) => w.status === 'pending');
  const payoutTotal = pendingWithdraws.reduce((total, request) => total + request.amount, 0);
  const disputedTxs = escrowTxs.filter((t) => t.status === 'disputed');
  const pendingTopUps = adsTopUps.filter((t) => t.status === 'pending');

  const filteredUsers = users.filter((u) => {
    if (userTierFilter !== 'all' && u.tier !== userTierFilter) return false;
    const q = userSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      u.username.toLowerCase().includes(q) ||
      u.displayName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.phone.toLowerCase().includes(q)
    );
  });

  const handleOpenResetModal = (u: AdminManagedUser) => {
    setResetTargetUser(u);
    setNewUserPassword('');
    setConfirmUserPassword('');
    setPasswordError('');
  };

  const handleOpenEditCreditModal = (u: AdminManagedUser) => {
    setEditCreditUser(u);
    setEditCreditValue(String(u.adsCredits));
    setEditCreditReason('เติม/แก้ไขเครดิตให้ผู้ใช้ (กรณีอนุมัติแล้วเครดิตไม่เข้า)');
  };

  const handleConfirmEditCredits = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editCreditUser) return;
    const nextCredits = Math.max(0, Number(editCreditValue) || 0);
    onUpdateUserCredits(
      editCreditUser.id,
      nextCredits,
      editCreditReason.trim() || 'แก้ไขเครดิตจากผู้ดูแลระบบ'
    );
    setEditCreditUser(null);
  };

  const handleGenerateTempPassword = () => {
    const temp = `CH-${Math.random().toString(36).slice(2, 6).toUpperCase()}@${Math.floor(100 + Math.random() * 900)}`;
    setNewUserPassword(temp);
    setConfirmUserPassword(temp);
    setPasswordError('');
  };

  const handleConfirmResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTargetUser) return;
    if (newUserPassword.trim().length < 6) {
      setPasswordError('รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร');
      return;
    }
    if (newUserPassword !== confirmUserPassword) {
      setPasswordError('รหัสผ่านและการยืนยันรหัสผ่านไม่ตรงกัน');
      return;
    }
    onResetUserPassword(resetTargetUser.id, newUserPassword.trim());
    setResetTargetUser(null);
  };

  const accountTier = (user: AdminManagedUser) => (
    <span className={`inline-block rounded-md px-2 py-1 text-xs font-bold uppercase ${user.tier === 'premium' ? 'bg-purple-100 text-purple-800' : user.tier === 'pro' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'}`}>
      {user.tier === 'free' ? 'Common' : user.tier}
    </span>
  );
  const accountVerification = (user: AdminManagedUser) => user.sellerKyc?.status === 'verified' ? (
    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-2 py-1 text-xs font-bold text-emerald-800">
      <CheckCircle2 aria-hidden="true" className="size-3 shrink-0" />{t('ยืนยันบัตร ปชช.')}
    </span>
  ) : user.sellerKyc?.status === 'pending' ? (
    <span className="inline-block rounded-lg bg-amber-100 px-2 py-1 text-xs font-bold text-amber-800">{t('รอตรวจบัตร ปชช.')}</span>
  ) : <span className="text-slate-600">{t('ยืนยัน OTP แล้ว')}</span>;
  const accountPasswordStatus = (user: AdminManagedUser) => user.passwordUpdatedAt
    ? t('รีเซ็ตเมื่อ {v0}', { v0: formatThaiDate(user.passwordUpdatedAt) })
    : t('รหัสเดิมตั้งแต่สมัคร');
  const accountActions = (user: AdminManagedUser) => (
    <div className="flex flex-wrap gap-2 xl:justify-end">
      <button type="button" onClick={() => handleOpenEditCreditModal(user)} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-bold text-brand-800 hover:bg-brand-100">
        <Coins aria-hidden="true" className="size-4 shrink-0" />{t('แก้เครดิต')}
      </button>
      <button type="button" onClick={() => handleOpenResetModal(user)} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-800 hover:bg-indigo-100">
        <KeyRound aria-hidden="true" className="size-4 shrink-0" />{t('เปลี่ยนรหัสผ่าน')}
      </button>
    </div>
  );

  return (
    <div className="min-w-0 space-y-6">
      {/* Header */}
      <div className="rounded-3xl bg-slate-900 p-6 text-white shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 px-3 py-1 text-xs font-bold text-rose-300">
              <ShieldAlert className="h-4 w-4" />
              Admin Financial &amp; Ads Control Center
            </span>
            <h1 className="mt-2 text-2xl font-bold">
              {t("จัดการเงินดีลและคำขอถอน")}
            </h1>
            <p className="listing-secondary mt-1 text-slate-200">
              {t("ตรวจยอดเงินที่พักไว้ ยอดของผู้ขาย และรายการที่ต้องดำเนินการในเดโม")}
            </p>
          </div>
        </div>
      </div>

      {/* Admin Sub-Page Tabs */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xs">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
            activeTab === 'overview'
              ? 'bg-brand-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Scale className="h-4 w-4" />
          {t("ภาพรวมการเงิน & ข้อพิพาท")}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('payouts')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
            activeTab === 'payouts'
              ? 'bg-brand-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Wallet className="h-4 w-4" />
          {t("อนุมัติถอนเงินดีล (")}{pendingWithdraws.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('ads_approval')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
            activeTab === 'ads_approval'
              ? 'bg-brand-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <CreditCard className="h-4 w-4" />
          {t("อนุมัติการเติมแอด (")}{pendingTopUps.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('listings')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
            activeTab === 'listings'
              ? 'bg-brand-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Building2 className="h-4 w-4" />
          {t("ประกาศทั้งหมด (")}{listings.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
            activeTab === 'settings'
              ? 'bg-brand-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Settings className="h-4 w-4" />
          {t("Setting · บัญชีผู้ใช้ (")}{users.length})
        </button>
      </div>

      {/* ==================== TAB 1: OVERVIEW & DISPUTES ==================== */}
      {activeTab === 'overview' && (
        <>
      {/* Separated Financial KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-amber-800">
            <span>{t("บัญชีเงินพักลูกค้า (Escrow Pool)")}</span>
            <ShieldCheck className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {formatBaht(escrowHeldPool)}
          </p>
          <p className="mt-1 text-[11px] text-amber-700">
            {t("ยอดสุทธิของผู้ขายที่ยังพร้อมถอน: ")}{formatBaht(escrowAvailablePool)}
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-emerald-800">
            <span>{t("ค่าธรรมเนียมและยอดเติมโฆษณา")}</span>
            <Coins className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700">
            {formatBaht(feeRevenue + adsApprovedRevenue)}
          </p>
          <p className="mt-1 text-[11px] text-emerald-700">
            {t("ค่าธรรมเนียม ")}{formatBaht(feeRevenue)}{t(" + เติมแอด ")}{formatBaht(adsApprovedRevenue)}{t(" (ใช้แอดแล้ว ")}{adsSpentRevenue.toLocaleString()})
          </p>
        </div>

        <div className="rounded-2xl border border-blue-200 bg-blue-50/40 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-blue-800">
            <span>{t("คิวอนุมัติถอนเงิน / ข้อพิพาท")}</span>
            <Scale className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-blue-700">
            {pendingWithdraws.length}{t(" ถอน · ")}{disputedTxs.length}{t(" พิพาท")}
          </p>
          <p className="mt-1 text-[11px] text-blue-700">
            {t("ยอดรออนุมัติรวม ")}{formatBaht(payoutTotal)}
          </p>
        </div>

        <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-rose-800">
            <span>{t("คิวอนุมัติการเติมแอด")}</span>
            <CreditCard className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-rose-600">
            {pendingTopUps.length}{t(" รายการรอตรวจ")}
          </p>
          <p className="mt-1 text-[11px] text-rose-700">
            {t("ตรวจสลิปและแก้ไขเครดิตผู้ใช้ได้ที่หน้า Setting")}
          </p>
        </div>
      </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Dispute Center */}
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 lg:col-span-5">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <AlertTriangle className="h-5 w-5 text-rose-600" />
              {t("ศูนย์ไกล่เกลี่ยข้อพิพาท (")}{disputedTxs.length})
            </h3>
            <div className="mt-4 space-y-3">
              {disputedTxs.length === 0 ? (
                <div className="rounded-2xl bg-slate-50 p-6 text-center text-xs text-slate-500">
                  {t("ไม่มีเคสข้อพิพาทค้างอยู่")}
                </div>
              ) : (
                disputedTxs.map((tx) => (
                  <div
                    key={tx.id}
                    className="rounded-2xl border border-rose-200 bg-rose-50/40 p-4"
                  >
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${ESCROW_STATUS.disputed.tone}`}>{t(ESCROW_STATUS.disputed.label)}</span>
                    <p className="listing-copy mt-2 font-bold text-slate-900">{tx.listingTitle}</p>
                    <p className="listing-price mt-1 font-bold text-slate-950">{formatBaht(tx.amount)}</p>
                    <p className="listing-secondary mt-1 text-slate-700">{t("ผู้ซื้อ: ")}{tx.buyerName}{t(" · ผู้ขาย: ")}{tx.sellerName}</p>
                    <p className="mt-1.5 rounded-lg border border-rose-100 bg-white p-2 text-xs text-rose-700">
                      {t("เหตุผล: ")}{tx.note}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onResolveDispute(tx.id, 'refund')}
                        className="min-h-11 rounded-xl border border-rose-300 bg-white px-3 py-2 text-sm font-semibold text-rose-900 hover:bg-rose-100 cursor-pointer"
                      >
                        {t("ทบทวนการคืนเงิน")}
                      </button>
                      <button
                        type="button"
                        onClick={() => onResolveDispute(tx.id, 'release')}
                        className="min-h-11 rounded-xl border border-brand-300 bg-white px-3 py-2 text-sm font-semibold text-brand-900 hover:bg-brand-50 cursor-pointer"
                      >
                        {t("ทบทวนการปล่อยเงิน")}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Escrow Ledger */}
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 lg:col-span-7">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <ShieldCheck className="h-5 w-5 text-brand-600" />
              {t("สมุดบัญชีเงินดีลคอนโด (Escrow Ledger)")}
            </h3>
            <ul className="mt-4 grid gap-2 xl:hidden">
              {escrowTxs.map((tx) => {
                const status = ESCROW_STATUS[tx.status];
                const balance = withdrawalBalances.get(tx.id);
                return (
                  <li key={tx.id} className="min-w-0 rounded-xl border border-slate-200 p-3">
                    <div className="flex flex-wrap items-start gap-1.5">
                      <p className="flex-1 basis-full text-sm font-bold text-slate-900">{tx.listingTitle}</p>
                      <span className={`rounded-full px-2 py-1 text-xs font-semibold ${status.tone}`}>{t(status.label)}</span>
                    </div>
                    <dl className="mt-2 space-y-1 text-sm">
                      <div className="flex flex-wrap justify-between gap-x-2"><dt>{t("ยอดชำระรวม")}</dt><dd className="font-bold tabular-nums">{formatBaht(tx.amount)}</dd></div>
                      <div className="flex flex-wrap justify-between gap-x-2"><dt>{tx.status === 'refunded' ? t("ยอดคืนผู้ซื้อ") : t("ยอดสุทธิผู้ขาย")}</dt><dd className="font-bold tabular-nums">{formatBaht(tx.status === 'refunded' ? tx.amount : tx.netAmount)}</dd></div>
                      {balance && <div className="flex flex-wrap justify-between gap-x-2"><dt>{t("คงเหลือพร้อมถอน")}</dt><dd className="font-bold tabular-nums">{formatBaht(balance.available)}</dd></div>}
                    </dl>
                    {tx.decision && <p className="mt-2 text-xs text-slate-600">{t("บันทึกโดย ")}{tx.decision.by} · {formatThaiDate(tx.decision.at)}</p>}
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 hidden max-w-full overflow-x-auto xl:block">
              <table className="w-full min-w-[34rem] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3">{t("ดีล / คู่สัญญา")}</th>
                    <th className="py-2 pr-3">{t("ยอดเต็ม")}</th>
                    <th className="py-2 pr-3">{t("ค่าธรรมเนียมเว็บ")}</th>
                    <th className="py-2 pr-3">{t("สุทธิผู้ขาย")}</th>
                    <th className="py-2">{t("สถานะ")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {escrowTxs.map((tx) => (
                    <tr key={tx.id}>
                      <td className="py-2.5 pr-3">
                        <p className="font-bold text-slate-800">{tx.listingTitle}</p>
                        <p className="text-[11px] text-slate-500">
                          {tx.buyerName} → {tx.sellerName}
                        </p>
                        {tx.decision && <p className="mt-1 text-xs text-slate-600">{tx.decision.by} · {formatThaiDate(tx.decision.at)}</p>}
                      </td>
                      <td className="py-2.5 pr-3 font-semibold text-slate-900">
                        {formatBaht(tx.amount)}
                      </td>
                      <td className="py-2.5 pr-3 font-semibold text-emerald-700">
                        {tx.status === 'refunded' ? '—' : `${formatBaht(tx.feeAmount)} (${tx.feeRate}%)`}
                      </td>
                      <td className="py-2.5 pr-3 font-bold text-slate-900">
                        {tx.status === 'refunded' ? '—' : formatBaht(tx.netAmount)}
                        {withdrawalBalances.has(tx.id) && <p className="mt-1 text-xs font-normal text-slate-600">{t("พร้อมถอน ")}{formatBaht(withdrawalBalances.get(tx.id)?.available ?? 0)}</p>}
                      </td>
                      <td className="py-2.5">
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${ESCROW_STATUS[tx.status].tone}`}
                        >
                          {t(ESCROW_STATUS[tx.status].label)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        </>
      )}

      {/* ==================== TAB 2: PAYOUT APPROVAL ==================== */}
      {activeTab === 'payouts' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Wallet className="h-5 w-5 text-emerald-600" />
            {t("คิวอนุมัติคำขอถอนเงินดีลเข้าบัญชีธนาคารผู้ขาย (Payout Approval)")}
          </h3>
          <p className="listing-secondary mt-1 text-slate-700">
            {t("รออนุมัติ ")}{pendingWithdraws.length}{t(" รายการ · ยอดรวม ")}{formatBaht(payoutTotal)}
          </p>

          <div className="mt-4 space-y-3">
            {withdrawRequests.map((wd) => (
              <div
                key={wd.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 p-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900">
                    {wd.sellerName}
                  </p>
                  <p className="listing-price font-bold text-slate-950">{formatBaht(wd.amount)}</p>
                  <p className="listing-secondary text-slate-700">
                    {wd.bankName} · {maskBankAccount(wd.accountNo)} · {wd.accountName}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">{t("ส่งเมื่อ ")}{formatThaiDate(wd.createdAt)}{wd.approvedAt && ` · อนุมัติเมื่อ ${formatThaiDate(wd.approvedAt)}`}{wd.approvedBy && ` โดย ${wd.approvedBy}`}</p>
                </div>
                {wd.status === 'pending' ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900">{t("รออนุมัติ")}</span>
                    <button type="button" onClick={() => onApproveWithdraw(wd.id)} className="min-h-11 rounded-xl bg-brand-800 px-3 py-2 text-sm font-bold text-white hover:bg-brand-900 cursor-pointer">{t("ทบทวนคำขอถอน")}</button>
                  </div>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {t("อนุมัติคำขอแล้ว")}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: ADS TOP-UP APPROVAL ==================== */}
      {activeTab === 'ads_approval' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <CreditCard className="h-5 w-5 text-brand-600" />
                {t("หน้าอนุมัติการเติมเครดิตยิงแอด (Ads Top-Up Approval)")}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {t("ตรวจยอดเงินเข้าจากสลิป QR PromptPay / โอนธนาคาร ก่อนปล่อยเครดิตเข้ากระเป๋าโฆษณา")}
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {adsTopUps.map((req) => (
              <div
                key={req.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 p-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                      {req.id}
                    </span>
                    <p className="text-sm font-bold text-slate-900">
                      {req.displayName} (@{req.username})
                    </p>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        req.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-700'
                          : req.status === 'pending'
                            ? 'bg-amber-100 text-amber-800'
                            : req.status === 'credited_error'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {req.status === 'approved'
                        ? t("อนุมัติ & เข้าเครดิตแล้ว")
                        : req.status === 'pending'
                          ? t("รอตรวจสลิปอนุมัติ")
                          : req.status === 'credited_error'
                            ? t("อนุมัติแล้วแต่เครดิตไม่เข้า!")
                            : t("ปฏิเสธสลิป")}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    {t("ยอดโอน: ")}<strong className="text-brand-700">{formatBaht(req.amountBaht)}</strong>{' '}
                    {t("→ รับ ")}<strong>{req.credits.toLocaleString()}{t(" เครดิต")}</strong>{t(" · ช่องทาง: ")}{req.paymentMethod}{t(" · เลขสลิป: ")}<code>{req.slipRef}</code>
                  </p>
                  {req.note && (
                    <p className="text-[11px] text-slate-500">{t("หมายเหตุ: ")}{req.note}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {req.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => onApproveAdsTopUp(req.id)}
                        className="inline-flex items-center gap-1 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-700 cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {t("อนุมัติเติมเครดิต")}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRejectAdsTopUp(req.id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        {t("ปฏิเสธ")}
                      </button>
                    </>
                  )}
                  {req.status === 'credited_error' && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('settings')}
                      className="rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700 cursor-pointer"
                    >
                      {t("ไปแก้เครดิตในหน้าบัญชี →")}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== TAB 4: LISTING MODERATION ==================== */}
      {activeTab === 'listings' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5">
          <h3 className="text-base font-bold text-slate-900">
            {t("ประกาศคอนโดในระบบทั้งหมด (")}{listings.length}{t(" รายการ)")}
          </h3>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 md:hidden">
            {listings.map((item) => <li key={item.id} className="min-w-0 rounded-xl border border-slate-200 p-3">
              <h4 className="text-base font-bold text-slate-900">{item.projectName}</h4>
              <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
                <div><dt className="text-slate-600">{t('ประเภท')}</dt><dd>{t(item.type === 'sale' ? 'ขาย' : 'ให้เช่า')}</dd></div>
                <div><dt className="text-slate-600">{t('ราคา')}</dt><dd className="font-bold text-brand-800">{formatBaht(item.price)}</dd></div>
                <div><dt className="text-slate-600">{t('สถานะแอด')}</dt><dd className="uppercase">{item.boostTier ?? t('ปกติ')}</dd></div>
                <div><dt className="text-slate-600">{t('ยืนยันตัวตน')}</dt><dd>{t(item.isVerified ? 'ยืนยันตัวตน' : 'รอตรวจ')}</dd></div>
              </dl>
            </li>)}
          </ul>
          <div className="mt-3 hidden overflow-x-auto md:block">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-4">{t("โครงการ / หัวข้อ")}</th>
                  <th className="py-2 pr-4">{t("ประเภท")}</th>
                  <th className="py-2 pr-4">{t("ราคา")}</th>
                  <th className="py-2 pr-4">{t("สถานะแอด")}</th>
                  <th className="py-2">{t("ยืนยันตัวตน")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {listings.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2.5 pr-4 font-semibold text-slate-800">
                      {item.projectName}
                    </td>
                    <td className="py-2.5 pr-4">
                      {item.type === 'sale' ? t("ขาย") : t("ให้เช่า")}
                    </td>
                    <td className="py-2.5 pr-4 font-bold text-brand-700">
                      {formatBaht(item.price)}
                    </td>
                    <td className="py-2.5 pr-4">
                      {item.boostTier ? (
                        <span className="rounded-md bg-brand-100 px-2 py-0.5 text-[11px] font-bold uppercase text-brand-700">
                          {item.boostTier}
                        </span>
                      ) : (
                        <span className="text-slate-400">{t("ปกติ")}</span>
                      )}
                    </td>
                    <td className="py-2.5 font-semibold text-emerald-600">
                      {item.isVerified ? t('ยืนยันตัวตน') : t("รอตรวจ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== TAB 6: ADMIN SETTINGS & ALL USERS ==================== */}
      {activeTab === 'settings' && (
        <div className="space-y-6">
          {/* System Security Toggles */}
          <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Settings className="h-5 w-5 text-indigo-600" />
              {t("ตั้งค่าระบบและความปลอดภัยแพลตฟอร์ม")}
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    {t("บังคับยืนยันบัตรประชาชนผู้ขาย (KYC) ก่อนถอนเงินดีล")}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {t("ชื่อบัญชีธนาคารต้องตรงกับบัตรประชาชนที่อนุมัติแล้ว")}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={requireKycWithdraw}
                  onChange={(e) => setRequireKycWithdraw(e.target.checked)}
                  className="h-4 w-4 rounded text-indigo-600"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    {t("ล็อก 1 เบอร์โทรศัพท์ OTP = 1 บัญชีผู้ใช้")}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {t("ป้องกันการสมัครซ้ำและสแปมประกาศในระบบ")}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={requireOtpRegister}
                  onChange={(e) => setRequireOtpRegister(e.target.checked)}
                  className="h-4 w-4 rounded text-indigo-600"
                />
              </label>
            </div>
          </div>

          {/* All Accounts Directory & Password Reset */}
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <Users className="h-5 w-5 text-brand-600" />
                  {t("บัญชีผู้ใช้ทั้งหมดในระบบ (")}{filteredUsers.length} / {users.length}{t(" บัญชี)")}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {t("ค้นหาจาก Username, ชื่อ, อีเมล หรือเบอร์โทร เพื่อตรวจสอบและเปลี่ยนรหัสผ่านให้ผู้ใช้")}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex min-w-0 max-w-full items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-indigo-500 focus-within:bg-white">
                  <Search className="h-4 w-4 shrink-0 text-slate-400" />
                  <input
                    type="text"
                    value={userSearch}
                    aria-label={t("ค้นหาชื่อ, @username, อีเมล, เบอร์...")}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder={t("ค้นหาชื่อ, @username, อีเมล, เบอร์...")}
                    className="w-44 min-w-0 max-w-full bg-transparent text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none sm:w-56"
                  />
                </div>

                <select
                  value={userTierFilter}
                  onChange={(e) => setUserTierFilter(e.target.value as 'all' | UserTier)}
                  aria-label={t("กรองตามแพ็กเกจ")}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700"
                >
                  <option value="all">{t("ทุกแพ็กเกจ")}</option>
                  <option value="free">Common</option>
                  <option value="pro">Pro</option>
                  <option value="premium">Premium</option>
                </select>
              </div>
            </div>

            <ul className="mt-4 grid gap-3 md:grid-cols-2 xl:hidden">
              {filteredUsers.length === 0 && <li className="py-3 text-sm text-slate-600">{t('ไม่พบบัญชีผู้ใช้ที่ตรงกับคำค้นหา')}</li>}
              {filteredUsers.map((user) => <li key={user.id} className="min-w-0 space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0"><h4 className="text-base font-bold text-slate-900">{user.displayName}</h4><p dir="ltr" className="text-left text-sm text-slate-600">@{user.username}</p></div>
                  {accountTier(user)}
                </div>
                <dl className="grid grid-cols-2 gap-x-2 gap-y-2 text-sm">
                  <div className="col-span-2 min-w-0"><dt className="text-slate-600">{t('อีเมล & เบอร์โทร')}</dt><dd dir="ltr" className="text-left"><span className="block">{user.email}</span><span className="block">{user.phone}</span></dd></div>
                  <div className="min-w-0"><dt className="text-slate-600">{t('เครดิตแอดคงเหลือ')}</dt><dd className="font-bold text-brand-800 tabular-nums">{user.adsCredits.toLocaleString()}</dd></div>
                  <div className="min-w-0"><dt className="text-slate-600">{t('ยืนยันตัวตน (KYC)')}</dt><dd>{accountVerification(user)}</dd></div>
                  <div className="col-span-2 min-w-0"><dt className="text-slate-600">{t('อัปเดตรหัสล่าสุด')}</dt><dd>{accountPasswordStatus(user)}</dd></div>
                </dl>
                {accountActions(user)}
              </li>)}
            </ul>
            <div className="mt-4 hidden overflow-x-auto xl:block">
              <table className="w-full min-w-[63rem] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 pr-4">{t("ผู้ใช้ / Username")}</th>
                    <th className="py-2.5 pr-4">{t("อีเมล & เบอร์โทร")}</th>
                    <th className="py-2.5 pr-4">{t("แพ็กเกจ")}</th>
                    <th className="py-2.5 pr-4">{t("เครดิตแอดคงเหลือ")}</th>
                    <th className="py-2.5 pr-4">{t("ยืนยันตัวตน (KYC)")}</th>
                    <th className="py-2.5 pr-4">{t("อัปเดตรหัสล่าสุด")}</th>
                    <th className="py-2.5 text-right">{t("จัดการบัญชี")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-500">
                        {t("ไม่พบบัญชีผู้ใช้ที่ตรงกับคำค้นหา")}
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50/70">
                        <td className="py-3 pr-4">
                          <p className="font-bold text-slate-900">{u.displayName}</p>
                          <p className="text-[11px] text-slate-500">@{u.username}</p>
                        </td>
                        <td className="py-3 pr-4">
                          <p className="text-slate-700">{u.email}</p>
                          <p className="text-[11px] text-slate-500">{u.phone}</p>
                        </td>
                        <td className="py-3 pr-4">{accountTier(u)}</td>
                        <td className="py-3 pr-4 font-bold text-brand-800 tabular-nums">{u.adsCredits.toLocaleString()}</td>
                        <td className="py-3 pr-4">{accountVerification(u)}</td>
                        <td className="py-3 pr-4 text-xs text-slate-600">{accountPasswordStatus(u)}</td>
                        <td className="py-3">{accountActions(u)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Password Reset Modal */}
      {resetTargetUser && (
        <SellerDialog title={t("เปลี่ยนรหัสผ่านให้ผู้ใช้")} onClose={() => setResetTargetUser(null)}>
          <form onSubmit={handleConfirmResetPassword} className="min-h-0 space-y-4 overflow-y-auto p-4 sm:p-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
              <p className="font-bold text-slate-900">{resetTargetUser.displayName}</p>
              <p className="text-slate-500">
                @{resetTargetUser.username} · {resetTargetUser.email} · {resetTargetUser.phone}
              </p>
            </div>

            <div>
              <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="admin-new-password" className="text-xs font-semibold text-slate-600">
                  {t("รหัสผ่านใหม่")}
                </label>
                <button
                  type="button"
                  onClick={handleGenerateTempPassword}
                  className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                >
                  {t("สุ่มรหัสชั่วคราว")}
                </button>
              </div>
              <input
                id="admin-new-password"
                type="text"
                value={newUserPassword}
                onChange={(e) => setNewUserPassword(e.target.value)}
                placeholder={t("อย่างน้อย 6 ตัวอักษร")}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label htmlFor="admin-confirm-password" className="mb-1 block text-xs font-semibold text-slate-600">
                {t("ยืนยันรหัสผ่านใหม่")}
              </label>
              <input
                id="admin-confirm-password"
                type="text"
                value={confirmUserPassword}
                onChange={(e) => setConfirmUserPassword(e.target.value)}
                placeholder={t("พิมพ์รหัสผ่านใหม่อีกครั้ง")}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                required
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={forceChangeNextLogin}
                onChange={(e) => setForceChangeNextLogin(e.target.checked)}
                className="h-4 w-4 rounded text-indigo-600"
              />
              {t("บังคับให้ผู้ใช้เปลี่ยนรหัสผ่านเองเมื่อเข้าสู่ระบบครั้งถัดไป")}
            </label>

            {passwordError && (
              <p className="text-xs font-semibold text-rose-600">{passwordError}</p>
            )}

            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setResetTargetUser(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                {t("ยกเลิก")}
              </button>
              <button
                type="submit"
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 cursor-pointer"
              >
                {t("บันทึกรหัสผ่านใหม่")}
              </button>
            </div>
          </form>
        </SellerDialog>
      )}

      {/* Edit User Ads Credits Modal */}
      {editCreditUser && (
        <SellerDialog title={t("แก้ไขเครดิตแอดของผู้ใช้")} onClose={() => setEditCreditUser(null)}>
          <form onSubmit={handleConfirmEditCredits} className="min-h-0 space-y-4 overflow-y-auto p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
              <div>
                <p className="font-bold text-slate-900">{editCreditUser.displayName}</p>
                <p className="text-slate-500">@{editCreditUser.username}</p>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-slate-500">{t("เครดิตปัจจุบัน")}</p>
                <p className="text-sm font-extrabold text-brand-700">
                  {editCreditUser.adsCredits.toLocaleString()}{t(" เครดิต")}
                </p>
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="admin-new-credits" className="text-xs font-semibold text-slate-600">
                  {t("ยอดเครดิตแอดใหม่")}
                </label>
                <div className="flex gap-1">
                  {[500, 1500, 3000].map((add) => (
                    <button
                      key={add}
                      type="button"
                      onClick={() =>
                        setEditCreditValue(
                          String((Number(editCreditValue) || 0) + add)
                        )
                      }
                      className="rounded-md bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700 hover:bg-brand-100 cursor-pointer"
                    >
                      +{add.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>
              <input
                id="admin-new-credits"
                type="number"
                min={0}
                value={editCreditValue}
                onChange={(e) => setEditCreditValue(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-base font-extrabold text-brand-700 focus:border-brand-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label htmlFor="admin-credit-reason" className="mb-1 block text-xs font-semibold text-slate-600">
                {t("หมายเหตุ / เหตุผลในการแก้ไข")}
              </label>
              <input
                id="admin-credit-reason"
                type="text"
                value={editCreditReason}
                onChange={(e) => setEditCreditReason(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-brand-500 focus:outline-none"
                required
              />
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditCreditUser(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                {t("ยกเลิก")}
              </button>
              <button
                type="submit"
                className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700 cursor-pointer"
              >
                {t("บันทึกเครดิตใหม่")}
              </button>
            </div>
          </form>
        </SellerDialog>
      )}
    </div>
  );
}
