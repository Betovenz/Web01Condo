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
  X,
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
import { formatBaht, formatThaiDate } from '../utils/format';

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
  const escrowAvailablePool = escrowTxs
    .filter((t) => t.status === 'available')
    .reduce((s, t) => s + t.netAmount, 0);
  const feeRevenue = escrowTxs.reduce((s, t) => s + t.feeAmount, 0);
  const adsApprovedRevenue = adsTopUps
    .filter((t) => t.status === 'approved' || t.status === 'credited_error')
    .reduce((s, t) => s + t.amountBaht, 0);
  const adsSpentRevenue = campaigns.reduce((s, c) => s + c.costCredits, 0);

  const pendingWithdraws = withdrawRequests.filter((w) => w.status === 'pending');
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-3xl bg-slate-900 p-6 text-white shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 px-3 py-1 text-xs font-bold text-rose-300">
              <ShieldAlert className="h-4 w-4" />
              Admin Financial &amp; Ads Control Center
            </span>
            <h2 className="mt-2 text-2xl font-extrabold">
              ศูนย์จัดการการเงินแยกบัญชี · อนุมัติเติมแอด · บัญชีผู้ใช้
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              แยกบัญชีเงินลูกค้าในระบบกลาง (Escrow Pool) ออกจากรายได้ค่าธรรมเนียมและค่าโฆษณาอย่างชัดเจน
            </p>
          </div>
        </div>
      </div>

      {/* Separated Financial KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-amber-800">
            <span>บัญชีเงินพักลูกค้า (Escrow Pool)</span>
            <ShieldCheck className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {formatBaht(escrowHeldPool)}
          </p>
          <p className="mt-1 text-[11px] text-amber-700">
            เงินรอส่งมอบผู้ขาย: {formatBaht(escrowAvailablePool)} (ห้ามปนกับรายได้เว็บ)
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-emerald-800">
            <span>รายได้แพลตฟอร์มสุทธิ</span>
            <Coins className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700">
            {formatBaht(feeRevenue + adsApprovedRevenue)}
          </p>
          <p className="mt-1 text-[11px] text-emerald-700">
            ค่าธรรมเนียม {formatBaht(feeRevenue)} + เติมแอด {formatBaht(adsApprovedRevenue)} (ใช้แอดแล้ว {adsSpentRevenue.toLocaleString()})
          </p>
        </div>

        <div className="rounded-2xl border border-blue-200 bg-blue-50/40 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-blue-800">
            <span>คิวอนุมัติถอนเงิน / ข้อพิพาท</span>
            <Scale className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-blue-700">
            {pendingWithdraws.length} ถอน · {disputedTxs.length} พิพาท
          </p>
          <p className="mt-1 text-[11px] text-blue-700">
            ตรวจสอบบัญชีผู้ขายก่อนอนุมัติโอน
          </p>
        </div>

        <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-rose-800">
            <span>คิวอนุมัติการเติมแอด</span>
            <CreditCard className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-rose-600">
            {pendingTopUps.length} รายการรอตรวจ
          </p>
          <p className="mt-1 text-[11px] text-rose-700">
            ตรวจสลิปและแก้ไขเครดิตผู้ใช้ได้ที่หน้า Setting
          </p>
        </div>
      </div>

      {/* Admin Sub-Page Tabs */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xs">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
            activeTab === 'overview'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Scale className="h-4 w-4" />
          ภาพรวมการเงิน &amp; ข้อพิพาท
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('payouts')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
            activeTab === 'payouts'
              ? 'bg-emerald-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Wallet className="h-4 w-4" />
          อนุมัติถอนเงินดีล ({pendingWithdraws.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('ads_approval')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
            activeTab === 'ads_approval'
              ? 'bg-teal-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <CreditCard className="h-4 w-4" />
          อนุมัติการเติมแอด ({pendingTopUps.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('listings')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
            activeTab === 'listings'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Building2 className="h-4 w-4" />
          ประกาศทั้งหมด ({listings.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
            activeTab === 'settings'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Settings className="h-4 w-4" />
          Setting · บัญชีผู้ใช้ ({users.length})
        </button>
      </div>

      {/* ==================== TAB 1: OVERVIEW & DISPUTES ==================== */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Dispute Center */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <AlertTriangle className="h-5 w-5 text-rose-600" />
              ศูนย์ไกล่เกลี่ยข้อพิพาท ({disputedTxs.length})
            </h3>
            <div className="mt-4 space-y-3">
              {disputedTxs.length === 0 ? (
                <div className="rounded-2xl bg-slate-50 p-6 text-center text-xs text-slate-500">
                  ไม่มีเคสข้อพิพาทค้างอยู่
                </div>
              ) : (
                disputedTxs.map((tx) => (
                  <div
                    key={tx.id}
                    className="rounded-2xl border border-rose-200 bg-rose-50/40 p-4"
                  >
                    <p className="text-sm font-bold text-slate-900">{tx.listingTitle}</p>
                    <p className="mt-1 text-xs text-slate-600">
                      ผู้ซื้อ: {tx.buyerName} | ผู้ขาย: {tx.sellerName} |{' '}
                      <strong>{formatBaht(tx.amount)}</strong>
                    </p>
                    <p className="mt-1.5 rounded-lg border border-rose-100 bg-white p-2 text-xs text-rose-700">
                      เหตุผล: {tx.note}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onResolveDispute(tx.id, 'refund')}
                        className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700 cursor-pointer"
                      >
                        คืนเงินผู้ซื้อ (Refund)
                      </button>
                      <button
                        type="button"
                        onClick={() => onResolveDispute(tx.id, 'release')}
                        className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        ปล่อยเงินให้ผู้ขาย (Release)
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Escrow Ledger */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <ShieldCheck className="h-5 w-5 text-teal-600" />
              สมุดบัญชีเงินดีลคอนโด (Escrow Ledger)
            </h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3">ดีล / คู่สัญญา</th>
                    <th className="py-2 pr-3">ยอดเต็ม</th>
                    <th className="py-2 pr-3">ค่าธรรมเนียมเว็บ</th>
                    <th className="py-2 pr-3">สุทธิผู้ขาย</th>
                    <th className="py-2">สถานะ</th>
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
                      </td>
                      <td className="py-2.5 pr-3 font-semibold text-slate-900">
                        {formatBaht(tx.amount)}
                      </td>
                      <td className="py-2.5 pr-3 font-semibold text-emerald-700">
                        +{formatBaht(tx.feeAmount)} ({tx.feeRate}%)
                      </td>
                      <td className="py-2.5 pr-3 font-bold text-slate-900">
                        {formatBaht(tx.netAmount)}
                      </td>
                      <td className="py-2.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            tx.status === 'held'
                              ? 'bg-amber-100 text-amber-800'
                              : tx.status === 'available'
                                ? 'bg-emerald-100 text-emerald-800'
                                : tx.status === 'disputed'
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: PAYOUT APPROVAL ==================== */}
      {activeTab === 'payouts' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Wallet className="h-5 w-5 text-emerald-600" />
            คิวอนุมัติคำขอถอนเงินดีลเข้าบัญชีธนาคารผู้ขาย (Payout Approval)
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            ตรวจสอบชื่อบัญชีให้ตรงกับบัตรประชาชนผู้ขาย (KYC) ก่อนกดอนุมัติโอนเงิน
          </p>

          <div className="mt-4 space-y-3">
            {withdrawRequests.map((wd) => (
              <div
                key={wd.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 p-4"
              >
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {wd.sellerName} · {formatBaht(wd.amount)}
                  </p>
                  <p className="text-xs text-slate-500">
                    {wd.bankName} | {wd.accountNo} ({wd.accountName}) ·{' '}
                    {formatThaiDate(wd.createdAt)}
                  </p>
                </div>
                {wd.status === 'pending' ? (
                  <button
                    type="button"
                    onClick={() => onApproveWithdraw(wd.id)}
                    className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                  >
                    อนุมัติโอนเงิน
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    โอนสำเร็จแล้ว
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
                <CreditCard className="h-5 w-5 text-teal-600" />
                หน้าอนุมัติการเติมเครดิตยิงแอด (Ads Top-Up Approval)
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                ตรวจยอดเงินเข้าจากสลิป QR PromptPay / โอนธนาคาร ก่อนปล่อยเครดิตเข้ากระเป๋าโฆษณา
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
                        ? 'อนุมัติ & เข้าเครดิตแล้ว'
                        : req.status === 'pending'
                          ? 'รอตรวจสลิปอนุมัติ'
                          : req.status === 'credited_error'
                            ? 'อนุมัติแล้วแต่เครดิตไม่เข้า!'
                            : 'ปฏิเสธสลิป'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    ยอดโอน: <strong className="text-teal-700">{formatBaht(req.amountBaht)}</strong>{' '}
                    → รับ <strong>{req.credits.toLocaleString()} เครดิต</strong> · ช่องทาง: {req.paymentMethod} · เลขสลิป: <code>{req.slipRef}</code>
                  </p>
                  {req.note && (
                    <p className="text-[11px] text-slate-500">หมายเหตุ: {req.note}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {req.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => onApproveAdsTopUp(req.id)}
                        className="inline-flex items-center gap-1 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-700 cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        อนุมัติเติมเครดิต
                      </button>
                      <button
                        type="button"
                        onClick={() => onRejectAdsTopUp(req.id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        ปฏิเสธ
                      </button>
                    </>
                  )}
                  {req.status === 'credited_error' && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('settings')}
                      className="rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700 cursor-pointer"
                    >
                      ไปแก้เครดิตในหน้าบัญชี →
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
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-base font-bold text-slate-900">
            ประกาศคอนโดในระบบทั้งหมด ({listings.length} รายการ)
          </h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-4">โครงการ / หัวข้อ</th>
                  <th className="py-2 pr-4">ประเภท</th>
                  <th className="py-2 pr-4">ราคา</th>
                  <th className="py-2 pr-4">สถานะแอด</th>
                  <th className="py-2">ยืนยันตัวตน</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {listings.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2.5 pr-4 font-semibold text-slate-800">
                      {item.projectName}
                    </td>
                    <td className="py-2.5 pr-4">
                      {item.type === 'sale' ? 'ขาย' : 'ให้เช่า'}
                    </td>
                    <td className="py-2.5 pr-4 font-bold text-teal-700">
                      {formatBaht(item.price)}
                    </td>
                    <td className="py-2.5 pr-4">
                      {item.boostTier ? (
                        <span className="rounded-md bg-teal-100 px-2 py-0.5 text-[11px] font-bold uppercase text-teal-700">
                          {item.boostTier}
                        </span>
                      ) : (
                        <span className="text-slate-400">ปกติ</span>
                      )}
                    </td>
                    <td className="py-2.5 font-semibold text-emerald-600">
                      {item.isVerified ? 'Verified' : 'รอตรวจ'}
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
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Settings className="h-5 w-5 text-indigo-600" />
              ตั้งค่าระบบและความปลอดภัยแพลตฟอร์ม
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    บังคับยืนยันบัตรประชาชนผู้ขาย (KYC) ก่อนถอนเงินดีล
                  </p>
                  <p className="text-[11px] text-slate-500">
                    ชื่อบัญชีธนาคารต้องตรงกับบัตรประชาชนที่อนุมัติแล้ว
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
                    ล็อก 1 เบอร์โทรศัพท์ OTP = 1 บัญชีผู้ใช้
                  </p>
                  <p className="text-[11px] text-slate-500">
                    ป้องกันการสมัครซ้ำและสแปมประกาศในระบบ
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
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <Users className="h-5 w-5 text-teal-600" />
                  บัญชีผู้ใช้ทั้งหมดในระบบ ({filteredUsers.length} / {users.length} บัญชี)
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  ค้นหาจาก Username, ชื่อ, อีเมล หรือเบอร์โทร เพื่อตรวจสอบและเปลี่ยนรหัสผ่านให้ผู้ใช้
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-indigo-500 focus-within:bg-white">
                  <Search className="h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="ค้นหาชื่อ, @username, อีเมล, เบอร์..."
                    className="w-56 bg-transparent text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>

                <select
                  value={userTierFilter}
                  onChange={(e) => setUserTierFilter(e.target.value as 'all' | UserTier)}
                  aria-label="กรองตามแพ็กเกจ"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700"
                >
                  <option value="all">ทุกแพ็กเกจ</option>
                  <option value="free">Common</option>
                  <option value="pro">Pro</option>
                  <option value="premium">Premium</option>
                </select>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 pr-4">ผู้ใช้ / Username</th>
                    <th className="py-2.5 pr-4">อีเมล &amp; เบอร์โทร</th>
                    <th className="py-2.5 pr-4">แพ็กเกจ</th>
                    <th className="py-2.5 pr-4">เครดิตแอดคงเหลือ</th>
                    <th className="py-2.5 pr-4">ยืนยันตัวตน (KYC)</th>
                    <th className="py-2.5 pr-4">อัปเดตรหัสล่าสุด</th>
                    <th className="py-2.5 text-right">จัดการบัญชี</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-500">
                        ไม่พบบัญชีผู้ใช้ที่ตรงกับคำค้นหา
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
                        <td className="py-3 pr-4">
                          <span
                            className={`rounded-md px-2 py-0.5 text-[11px] font-bold uppercase ${
                              u.tier === 'premium'
                                ? 'bg-purple-100 text-purple-800'
                                : u.tier === 'pro'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {u.tier === 'free' ? 'Common' : u.tier}
                          </span>
                        </td>
                        <td className="py-3 pr-4">
                          <span className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-extrabold text-teal-700">
                            <Coins className="h-3.5 w-3.5 text-teal-600" />
                            {u.adsCredits.toLocaleString()}
                          </span>
                        </td>
                        <td className="py-3 pr-4">
                          {u.sellerKyc?.status === 'verified' ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                              <CheckCircle2 className="h-3 w-3" />
                              ยืนยันบัตร ปชช.
                            </span>
                          ) : u.sellerKyc?.status === 'pending' ? (
                            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                              รอตรวจบัตร ปชช.
                            </span>
                          ) : (
                            <span className="text-slate-400">ยืนยัน OTP แล้ว</span>
                          )}
                        </td>
                        <td className="py-3 pr-4 text-[11px] text-slate-500">
                          {u.passwordUpdatedAt
                            ? `รีเซ็ตเมื่อ ${formatThaiDate(u.passwordUpdatedAt)}`
                            : 'รหัสเดิมตั้งแต่สมัคร'}
                        </td>
                        <td className="py-3 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenEditCreditModal(u)}
                              className="inline-flex min-h-[36px] items-center gap-1 whitespace-nowrap rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-700 transition hover:bg-teal-600 hover:text-white cursor-pointer"
                            >
                              <Coins className="h-3.5 w-3.5 shrink-0" />
                              แก้เครดิต
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenResetModal(u)}
                              className="inline-flex min-h-[36px] items-center gap-1 whitespace-nowrap rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-600 hover:text-white cursor-pointer"
                            >
                              <KeyRound className="h-3.5 w-3.5 shrink-0" />
                              เปลี่ยนรหัสผ่าน
                            </button>
                          </div>
                        </td>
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
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm"
          onClick={() => setResetTargetUser(null)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-900 px-5 py-4 text-white">
              <div className="flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-indigo-400" />
                <h3 className="text-sm font-bold">เปลี่ยนรหัสผ่านให้ผู้ใช้</h3>
              </div>
              <button
                type="button"
                onClick={() => setResetTargetUser(null)}
                className="rounded-lg p-1 text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmResetPassword} className="space-y-4 p-5">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                <p className="font-bold text-slate-900">{resetTargetUser.displayName}</p>
                <p className="text-slate-500">
                  @{resetTargetUser.username} · {resetTargetUser.email} · {resetTargetUser.phone}
                </p>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-600">
                    รหัสผ่านใหม่
                  </label>
                  <button
                    type="button"
                    onClick={handleGenerateTempPassword}
                    className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                  >
                    สุ่มรหัสชั่วคราว
                  </button>
                </div>
                <input
                  type="text"
                  value={newUserPassword}
                  onChange={(e) => setNewUserPassword(e.target.value)}
                  placeholder="อย่างน้อย 6 ตัวอักษร"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  ยืนยันรหัสผ่านใหม่
                </label>
                <input
                  type="text"
                  value={confirmUserPassword}
                  onChange={(e) => setConfirmUserPassword(e.target.value)}
                  placeholder="พิมพ์รหัสผ่านใหม่อีกครั้ง"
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
                บังคับให้ผู้ใช้เปลี่ยนรหัสผ่านเองเมื่อเข้าสู่ระบบครั้งถัดไป
              </label>

              {passwordError && (
                <p className="text-xs font-semibold text-rose-600">{passwordError}</p>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setResetTargetUser(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 cursor-pointer"
                >
                  บันทึกรหัสผ่านใหม่
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Ads Credits Modal */}
      {editCreditUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm"
          onClick={() => setEditCreditUser(null)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-900 px-5 py-4 text-white">
              <div className="flex items-center gap-2">
                <Coins className="h-5 w-5 text-teal-400" />
                <h3 className="text-sm font-bold">แก้ไขเครดิตแอดของผู้ใช้</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditCreditUser(null)}
                className="rounded-lg p-1 text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmEditCredits} className="space-y-4 p-5">
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                <div>
                  <p className="font-bold text-slate-900">{editCreditUser.displayName}</p>
                  <p className="text-slate-500">@{editCreditUser.username}</p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-slate-500">เครดิตปัจจุบัน</p>
                  <p className="text-sm font-extrabold text-teal-700">
                    {editCreditUser.adsCredits.toLocaleString()} เครดิต
                  </p>
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-600">
                    ยอดเครดิตแอดใหม่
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
                        className="rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-teal-700 hover:bg-teal-100 cursor-pointer"
                      >
                        +{add.toLocaleString()}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="number"
                  min={0}
                  value={editCreditValue}
                  onChange={(e) => setEditCreditValue(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-base font-extrabold text-teal-700 focus:border-teal-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  หมายเหตุ / เหตุผลในการแก้ไข
                </label>
                <input
                  type="text"
                  value={editCreditReason}
                  onChange={(e) => setEditCreditReason(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-teal-500 focus:outline-none"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEditCreditUser(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white hover:bg-teal-700 cursor-pointer"
                >
                  บันทึกเครดิตใหม่
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
