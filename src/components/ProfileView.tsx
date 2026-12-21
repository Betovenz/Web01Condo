import { contentLanguage, useT } from '../i18n/language';
import { ChevronRight, Crown, LayoutList, Lock, ShieldCheck, UserRound, Wallet } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { THAI_BANKS } from '../data/platformMock';
import type { UserProfile } from '../types/platform';
import type { CondoListing } from '../types/condo';
import { formatBaht } from '../utils/format';
import { listingQuota } from '../utils/seller';

const groups = [
  { id: 'personal', label: 'ข้อมูลส่วนตัว' },
  { id: 'payout', label: 'ยืนยันตัวตนและรับเงิน' },
  { id: 'security', label: 'ความปลอดภัย' },
] as const;
const fieldClass = 'listing-copy mt-1 min-h-11 w-full min-w-0 rounded-xl border border-slate-400 px-3 py-2 focus-visible:outline-2 focus-visible:outline-brand-800';
const primary = 'min-h-11 rounded-xl bg-brand-800 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-900';
const secondary = 'min-h-11 rounded-xl border border-slate-400 bg-white px-3 py-2 text-sm font-semibold text-brand-900 hover:bg-brand-50';

interface ProfileViewProps {
  user: UserProfile;
  myListingsCount: number;
  listings: CondoListing[];
  onSaveProfile: (updated: UserProfile) => void;
  onGoToPackages: () => void;
  onGoToWallet: () => void;
  onGoToListings: () => void;
}

export function ProfileView({ user, myListingsCount, listings, onSaveProfile, onGoToPackages, onGoToWallet, onGoToListings }: ProfileViewProps) {
  const t = useT();
  const [section, setSection] = useState<(typeof groups)[number]['id'] | null>(null);
  const [displayName, setDisplayName] = useState(user.displayName);
  const [username, setUsername] = useState(user.username);
  const [email, setEmail] = useState(user.email);
  const [bankName, setBankName] = useState(user.bankAccount?.bankName ?? THAI_BANKS[0]);
  const [accountNo, setAccountNo] = useState(user.bankAccount?.accountNo ?? '');
  const [accountName, setAccountName] = useState(user.bankAccount?.accountName ?? '');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const quota = listingQuota(user.tier, myListingsCount);
  const kycStatus = user.sellerKyc?.status ?? 'unverified';
  const verification = kycStatus === 'verified' ? t("ยืนยันตัวตนแล้ว") : kycStatus === 'pending' ? t("รอตรวจคำขอ") : t("ยังไม่ได้ยืนยันตัวตน");

  const toggleSection = (next: (typeof groups)[number]['id']) => {
    setSection((prev) => (prev === next ? null : next));
    setFeedback('');
    setError('');
  };

  const savePersonal = (event: FormEvent) => {
    event.preventDefault();
    if (!displayName.trim() || !username.trim()) { setError('กรอกชื่อที่แสดงและชื่อผู้ใช้'); return; }
    onSaveProfile({ ...user, displayName: displayName.trim(), username: username.trim(), email: email.trim() });
    setError('');
    setFeedback('บันทึกข้อมูลส่วนตัวแล้ว');
  };

  const saveBank = (event: FormEvent) => {
    event.preventDefault();
    if (!/^\d{6,20}$/.test(accountNo.replace(/[\s-]/g, '')) || !accountName.trim()) { setError('ตรวจเลขบัญชีและกรอกชื่อเจ้าของบัญชี'); return; }
    onSaveProfile({ ...user, bankAccount: { bankName, accountNo: accountNo.trim(), accountName: accountName.trim() } });
    setError('');
    setFeedback('บันทึกบัญชีรับเงินแล้ว');
  };

  const startDemoVerification = () => {
    onSaveProfile({ ...user, sellerKyc: { status: 'pending', fullNameOnId: user.displayName, nationalIdMasked: '', submittedAt: new Date().toISOString() } });
    setFeedback('บันทึกคำขอเดโมแล้ว · รอตรวจ');
    setError('');
  };

  const avatarInitial = Array.from(displayName.trim().replace(/^คุณ\s*/, ''))[0] || '?';

  return (
    <div className="listing-typography mx-auto max-w-4xl space-y-4">
      {/* Top App-Style Profile Summary Card */}
      <header className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-700 text-base font-extrabold text-white sm:size-14 sm:text-lg">
            {avatarInitial}
          </div>
          <div className="min-w-0 flex-1">
            <h1 lang={contentLanguage(user.displayName)} className="truncate text-lg font-extrabold text-slate-900 sm:text-xl">
              {user.displayName}
            </h1>
            <p className="truncate text-xs text-slate-500 sm:text-sm">
              @{user.username} · <span className="font-semibold text-brand-700">{t(quota.plan.name)}</span>
            </p>
          </div>
          <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
            kycStatus === 'verified'
              ? 'bg-emerald-100 text-emerald-800'
              : kycStatus === 'pending'
                ? 'bg-amber-100 text-amber-800'
                : 'bg-slate-100 text-slate-700'
          }`}>
            {verification}
          </span>
        </div>

        <div className="mt-3.5 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={onGoToListings}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-200 cursor-pointer"
          >
            <LayoutList size={14} className="text-brand-700" />
            {t("ประกาศฉัน")} · {quota.summary}
          </button>
          <button
            type="button"
            onClick={onGoToPackages}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100 cursor-pointer"
          >
            <Crown size={14} className="text-amber-600" />
            {t("ดูแพ็กเกจ")}
          </button>
          <button
            type="button"
            onClick={onGoToWallet}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-900 hover:bg-brand-100 cursor-pointer"
          >
            <Wallet size={14} className="text-brand-700" />
            {t("กระเป๋าเงิน")}
          </button>
        </div>
      </header>

      {/* App Settings List */}
      <div role="region" aria-label={t("หมวดข้อมูลโปรไฟล์")} className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        {/* 1. Personal Info */}
        <div>
          <button
            type="button"
            aria-expanded={section === 'personal'}
            onClick={() => toggleSection('personal')}
            className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-slate-50 cursor-pointer"
          >
            <div className="flex min-w-0 items-center gap-3">
              <UserRound className="h-5 w-5 shrink-0 text-brand-700" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900">{t("ข้อมูลส่วนตัว")}</p>
                <p className="truncate text-xs text-slate-500">{email || `@${username}`}</p>
              </div>
            </div>
            <ChevronRight className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${section === 'personal' ? 'rotate-90' : ''}`} />
          </button>
          {section === 'personal' && (
            <form onSubmit={savePersonal} className="grid min-w-0 gap-3 border-t border-slate-100 bg-slate-50/70 p-4 sm:grid-cols-2">
              <h2 className="listing-copy font-bold sm:col-span-2">{t("ข้อมูลที่แสดงในบัญชี")}</h2>
              <label className="block min-w-0 text-sm font-semibold">{t("ชื่อที่แสดง")}<input className={fieldClass} value={displayName} maxLength={60} required onChange={(event) => setDisplayName(event.target.value)} /></label>
              <label className="block min-w-0 text-sm font-semibold">{t("ชื่อผู้ใช้")}<input className={fieldClass} value={username} maxLength={60} required onChange={(event) => setUsername(event.target.value)} /></label>
              <label className="block min-w-0 text-sm font-semibold">{t("อีเมล (ถ้ามี)")}<input className={fieldClass} type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
              <div><p className="text-sm font-semibold">{t("เบอร์โทรศัพท์")}</p><p className="listing-copy mt-1 rounded-xl bg-white px-3 py-2 border border-slate-200">{user.phone || t("ยังไม่ระบุเบอร์")}</p></div>
              <div className="sm:col-span-2"><button type="submit" className={primary}>{t("บันทึกข้อมูลส่วนตัว")}</button></div>
            </form>
          )}
        </div>

        {/* 2. Payout & KYC */}
        <div>
          <button
            type="button"
            aria-expanded={section === 'payout'}
            onClick={() => toggleSection('payout')}
            className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-slate-50 cursor-pointer"
          >
            <div className="flex min-w-0 items-center gap-3">
              <Wallet className="h-5 w-5 shrink-0 text-brand-700" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900">{t("ยืนยันตัวตนและรับเงิน")}</p>
                <p className="truncate text-xs text-slate-500">
                  {accountNo ? `${bankName} · ${accountNo}` : verification}
                </p>
              </div>
            </div>
            <ChevronRight className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${section === 'payout' ? 'rotate-90' : ''}`} />
          </button>
          {section === 'payout' && (
            <div className="space-y-4 border-t border-slate-100 bg-slate-50/70 p-4">
              <section className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
                <h2 className="listing-copy flex items-center gap-1.5 font-bold"><ShieldCheck size={17} className="text-brand-700" />{t("ยืนยันตัวตนผู้ขาย")}</h2>
                <p className="listing-secondary font-semibold text-brand-900">{verification}</p>
                <p className="listing-secondary text-slate-700">{t("ทดลองสถานะการตรวจในเดโมได้โดยไม่ต้องกรอกเลขบัตรหรือส่งเอกสารจริง")}</p>
                {kycStatus === 'unverified' && <button type="button" className={secondary} onClick={startDemoVerification}>{t("สร้างคำขอยืนยันเดโม")}</button>}
              </section>
              <form onSubmit={saveBank} className="grid min-w-0 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
                <h2 className="listing-copy font-bold sm:col-span-3">{t("บัญชีรับเงิน")}</h2>
                <label className="block min-w-0 text-sm font-semibold">{t("ธนาคาร")}<select value={bankName} onChange={(event) => setBankName(event.target.value)} className={fieldClass}>
                  {!THAI_BANKS.some((bank) => bank === bankName) && <option value={bankName}>{bankName}</option>}
                  {THAI_BANKS.map((bank) => <option key={bank} value={bank}>{bank}</option>)}
                </select></label>
                <label className="block min-w-0 text-sm font-semibold">{t("เลขบัญชี")}<input value={accountNo} onChange={(event) => setAccountNo(event.target.value)} inputMode="numeric" required className={fieldClass} /></label>
                <label className="block min-w-0 text-sm font-semibold">{t("ชื่อบัญชี")}<input value={accountName} onChange={(event) => setAccountName(event.target.value)} required className={fieldClass} /></label>
                <div className="flex flex-wrap gap-2 sm:col-span-3"><button type="submit" className={primary}>{t("บันทึกบัญชีรับเงิน")}</button><button type="button" className={secondary} onClick={onGoToWallet}>{t("ไปที่กระเป๋าเงิน")}</button></div>
              </form>
            </div>
          )}
        </div>

        {/* 3. Security */}
        <div>
          <button
            type="button"
            aria-expanded={section === 'security'}
            onClick={() => toggleSection('security')}
            className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-slate-50 cursor-pointer"
          >
            <div className="flex min-w-0 items-center gap-3">
              <Lock className="h-5 w-5 shrink-0 text-brand-700" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900">{t("ความปลอดภัย")}</p>
                <p className="truncate text-xs text-slate-500">
                  {user.isVerified ? t("เบอร์โทรศัพท์ผ่านการยืนยันในเดโมแล้ว") : t("ยังไม่ยืนยันเบอร์โทรศัพท์")}
                </p>
              </div>
            </div>
            <ChevronRight className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${section === 'security' ? 'rotate-90' : ''}`} />
          </button>
          {section === 'security' && (
            <section className="space-y-2 border-t border-slate-100 bg-slate-50/70 p-4">
              <h2 className="listing-copy font-bold">{t("สถานะการเข้าใช้งาน")}</h2>
              <p className="listing-secondary font-semibold">{user.isVerified ? t("เบอร์โทรศัพท์ผ่านการยืนยันในเดโมแล้ว") : t("ยังไม่ยืนยันเบอร์โทรศัพท์")}</p>
              <p className="listing-secondary text-slate-700">{t("เปลี่ยนแพ็กเกจที่ใช้ทดลองได้จากเมนูบัญชีด้านบน")}</p>
            </section>
          )}
        </div>
      </div>
      <p role="alert" className={error ? 'listing-secondary font-semibold text-rose-800' : 'sr-only'}>{error && t(error)}</p>
      <p role="status" className={feedback ? 'listing-secondary rounded-xl bg-brand-50 p-3 text-brand-900' : 'sr-only'}>{feedback && t(feedback)}</p>
      {listings.length > 0 && <section className="space-y-3">
        <h2 className="text-lg font-bold">{t("ประกาศของฉัน")}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {listings.slice(0, 2).map((listing) => <article key={listing.id} className="min-w-0 overflow-hidden rounded-xl border border-slate-300 bg-white">
            {listing.images[0] && <img src={listing.images[0]} alt="" loading="lazy" className="aspect-[3/1] w-full bg-brand-50 object-cover" />}
            <div className="space-y-1 p-3"><h3 lang={contentLanguage(listing.title)} className="listing-copy font-bold wrap-anywhere">{listing.title}</h3><p className="font-semibold text-brand-800">{formatBaht(listing.price)}{listing.type === 'rent' ? t(" / เดือน") : ''}</p></div>
          </article>)}
        </div>
      </section>}
    </div>
  );
}
