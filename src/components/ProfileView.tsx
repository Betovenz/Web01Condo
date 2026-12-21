import { contentLanguage, useT } from '../i18n/language';
import { ArrowRight, Building2, Crown, LayoutList, ShieldCheck, UserRound } from 'lucide-react';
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
  const [section, setSection] = useState<(typeof groups)[number]['id']>('personal');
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

  const selectSection = (next: typeof section) => {
    setSection(next);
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

  return (
    <div className="listing-typography space-y-5">
      <header className="space-y-3 rounded-2xl border border-brand-200 bg-linear-to-br from-white to-brand-100 p-4 sm:p-6">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-sm font-bold text-brand-900"><UserRound size={16} />{t("ศูนย์จัดการบัญชี")}</p>
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-800 text-white shadow-sm sm:size-14"><Building2 size={25} aria-hidden="true" /></span>
          <div className="min-w-0">
            <h1 lang={contentLanguage(user.displayName)} className="text-2xl leading-snug font-extrabold wrap-anywhere sm:text-3xl">{user.displayName}</h1>
            <p className="listing-copy text-slate-700 wrap-anywhere">@{user.username}</p>
          </div>
        </div>
      </header>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="min-w-0 rounded-2xl border border-slate-300 bg-white p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-700"><LayoutList size={17} className="text-brand-800" />{t("ประกาศที่เปิดอยู่")}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-950">{quota.summary}</p>
          <button type="button" className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-brand-800 hover:underline" onClick={onGoToListings}>{t("ประกาศฉัน")} <ArrowRight size={15} /></button>
        </div>
        <div className="min-w-0 rounded-2xl border border-slate-300 bg-white p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-700"><ShieldCheck size={17} className="text-brand-800" />{t("สถานะบัญชี")}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-950">{verification}</p>
          <button type="button" className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-left text-sm font-bold text-brand-800 hover:underline" onClick={() => selectSection('payout')}>{t("ยืนยันตัวตนและรับเงิน")} <ArrowRight size={15} /></button>
        </div>
        <div className={`min-w-0 rounded-2xl border p-4 ${user.tier === 'premium' ? 'border-amber-400 bg-amber-50' : 'border-slate-300 bg-white'}`}>
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-700"><Crown size={17} className={user.tier === 'premium' ? 'text-amber-800' : 'text-brand-800'} />{t("แพ็กเกจปัจจุบัน")}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-950">{t(quota.plan.name)}</p>
          <button type="button" className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-brand-800 hover:underline" onClick={onGoToPackages}>{t("ดูแพ็กเกจ")} <ArrowRight size={15} /></button>
        </div>
      </div>
      <div role="group" aria-label={t("หมวดข้อมูลโปรไฟล์")} className="flex flex-wrap gap-2">
        {groups.map((group) => <button key={group.id} type="button" aria-pressed={group.id === section} onClick={() => selectSection(group.id)} className={group.id === section ? primary : secondary}>{t(group.label)}</button>)}
      </div>
      {section === 'personal' && (
        <form onSubmit={savePersonal} className="grid min-w-0 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
          <h2 className="listing-copy font-bold sm:col-span-2">{t("ข้อมูลที่แสดงในบัญชี")}</h2>
          <label className="block min-w-0 text-sm font-semibold">{t("ชื่อที่แสดง")}<input className={fieldClass} value={displayName} maxLength={60} required onChange={(event) => setDisplayName(event.target.value)} /></label>
          <label className="block min-w-0 text-sm font-semibold">{t("ชื่อผู้ใช้")}<input className={fieldClass} value={username} maxLength={60} required onChange={(event) => setUsername(event.target.value)} /></label>
          <label className="block min-w-0 text-sm font-semibold">{t("อีเมล (ถ้ามี)")}<input className={fieldClass} type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <div><p className="text-sm font-semibold">{t("เบอร์โทรศัพท์")}</p><p className="listing-copy mt-1 rounded-xl bg-slate-100 px-3 py-2">{user.phone || t("ยังไม่ระบุเบอร์")}</p></div>
          <div className="sm:col-span-2"><button type="submit" className={primary}>{t("บันทึกข้อมูลส่วนตัว")}</button></div>
        </form>
      )}
      {section === 'payout' && (
        <div className="space-y-4">
          <section className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="listing-copy font-bold">{t("ยืนยันตัวตนผู้ขาย")}</h2>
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
      {section === 'security' && (
        <section className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="listing-copy font-bold">{t("สถานะการเข้าใช้งาน")}</h2>
          <p className="listing-secondary font-semibold">{user.isVerified ? t("เบอร์โทรศัพท์ผ่านการยืนยันในเดโมแล้ว") : t("ยังไม่ยืนยันเบอร์โทรศัพท์")}</p>
          <p className="listing-secondary text-slate-700">{t("เปลี่ยนแพ็กเกจที่ใช้ทดลองได้จากเมนูบัญชีด้านบน")}</p>
        </section>
      )}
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
