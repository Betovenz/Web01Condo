import {
  Building2,
  CheckCircle2,
  ChevronRight,
  Crown,
  KeyRound,
  LayoutList,
  Lock,
  Monitor,
  ShieldCheck,
  Smartphone,
  UserRound,
  Wallet,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { INITIAL_USER, THAI_BANKS } from '../data/platformMock';
import { useT } from '../i18n/language';

type ProfileVariant = 1 | 2 | 3 | 4;

const designs = [
  { id: 1, name: 'เมนูข้าง 2 คอลัมน์ (Account Sidebar)', desc: 'ซ้ายเป็นเมนูหมวดหมู่ ขวาเป็นฟอร์มแก้ไขข้อมูล กว้าง อ่านง่ายบน PC และย่อเป็นแท็บในมือถือ' },
  { id: 2, name: 'ศูนย์ผู้ขาย + แถบสถิติ + 3 แท็บ (Seller Hub)', desc: 'แบนเนอร์โปรไฟล์ด้านบน การ์ดสรุปสถานะ 3 ใบ และสลับ 3 แท็บด้านล่าง' },
  { id: 3, name: 'รายการตั้งค่าแบบแอป (App Settings List)', desc: 'หน้าตาเหมือนหน้าตั้งค่าแอปมือถือ แตะแต่ละหมวดเพื่อแก้ไขเฉพาะจุด ไม่รกจอ' },
  { id: 4, name: 'แถบความสมบูรณ์บัญชี + การ์ดเรียง (Checklist)', desc: 'แสดง % ความสมบูรณ์บัญชีด้านบน พร้อมการ์ดข้อมูลส่วนตัวและบัญชีธนาคารในหน้าเดียว' },
] as const;

function readVariant(): ProfileVariant {
  const id = Number(new URLSearchParams(location.search).get('variant'));
  return designs.find((d) => d.id === id)?.id ?? 1;
}

export function ProfileDesignPreview() {
  const t = useT();
  const [variant, setVariant] = useState<ProfileVariant>(readVariant);
  const [viewport, setViewport] = useState<'pc' | 'mobile'>('pc');
  const [displayName, setDisplayName] = useState(INITIAL_USER.displayName);
  const [username, setUsername] = useState(INITIAL_USER.username);
  const [email, setEmail] = useState(INITIAL_USER.email);
  const [bankName, setBankName] = useState(INITIAL_USER.bankAccount?.bankName ?? THAI_BANKS[0]);
  const [accountNo, setAccountNo] = useState(INITIAL_USER.bankAccount?.accountNo ?? '089-2-34567-8');
  const [accountName, setAccountName] = useState(INITIAL_USER.bankAccount?.accountName ?? 'นภัสสร วงศ์สุวรรณ');
  const [kycStatus, setKycStatus] = useState<'unverified' | 'pending' | 'verified'>(INITIAL_USER.sellerKyc?.status ?? 'verified');
  const [section, setSection] = useState<'personal' | 'payout' | 'security'>('personal');
  const [v3Open, setV3Open] = useState<'personal' | 'payout' | 'kyc' | 'security' | null>('personal');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    document.title = t('พรีวิวหน้าข้อมูลส่วนตัว (4 แบบ)') + ' | CondoHub';
    const onPopState = () => setVariant(readVariant());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [t]);

  const isMobile = viewport === 'mobile';
  const activeDesign = designs.find((d) => d.id === variant) ?? designs[0];

  const handleSave = (e: React.FormEvent, msg: string) => {
    e.preventDefault();
    setNotice(msg);
  };

  const renderPersonalForm = () => (
    <form onSubmit={(e) => handleSave(e, t('บันทึกข้อมูลส่วนตัวเรียบร้อย (ตัวอย่าง)'))} className="space-y-3">
      <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">{t('ชื่อที่แสดง')}</label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">{t('ชื่อผู้ใช้ (Username)')}</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900"
          />
        </div>
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-600">{t('อีเมลติดต่อ')}</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900"
        />
      </div>
      <button type="submit" className="h-10 rounded-xl bg-brand-700 px-4 text-xs font-bold text-white hover:bg-brand-800 cursor-pointer">
        {t('บันทึกข้อมูลส่วนตัว')}
      </button>
    </form>
  );

  const renderPayoutForm = () => (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-emerald-700" />
          <div>
            <p className="text-xs font-bold text-emerald-950">
              {kycStatus === 'verified' ? t('ยืนยันตัวตนผู้ขายแล้ว (KYC Verified)') : kycStatus === 'pending' ? t('รอตรวจสอบเอกสาร') : t('ยังไม่ได้ยืนยันตัวตน')}
            </p>
            <p className="text-[11px] text-emerald-800">{t('เพิ่มความน่าเชื่อถือให้ประกาศและรับเงินผ่าน Escrow ได้ทันที')}</p>
          </div>
        </div>
        {kycStatus !== 'verified' && (
          <button
            type="button"
            onClick={() => {
              setKycStatus('verified');
              setNotice(t('ยืนยันตัวตนตัวอย่างสำเร็จ'));
            }}
            className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
          >
            {t('ส่งยืนยันเดโม')}
          </button>
        )}
      </div>

      <form onSubmit={(e) => handleSave(e, t('บันทึกบัญชีรับเงินเรียบร้อย (ตัวอย่าง)'))} className="space-y-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">{t('ธนาคารรับเงิน')}</label>
          <select
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900"
          >
            {THAI_BANKS.map((bank) => (
              <option key={bank} value={bank}>{bank}</option>
            ))}
          </select>
        </div>
        <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">{t('เลขที่บัญชี')}</label>
            <input
              type="text"
              value={accountNo}
              onChange={(e) => setAccountNo(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">{t('ชื่อบัญชี')}</label>
            <input
              type="text"
              value={accountName}
              onChange={(e) => setAccountName(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900"
            />
          </div>
        </div>
        <button type="submit" className="h-10 rounded-xl bg-brand-700 px-4 text-xs font-bold text-white hover:bg-brand-800 cursor-pointer">
          {t('บันทึกบัญชีรับเงิน')}
        </button>
      </form>
    </div>
  );

  const renderSecurityCard = () => (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3">
        <div className="flex items-center gap-2.5">
          <KeyRound className="h-4 w-4 text-brand-700" />
          <div>
            <p className="text-xs font-bold text-slate-900">{t('รหัสผ่านบัญชี')}</p>
            <p className="text-[11px] text-slate-500">{t('อัปเดตล่าสุด 30 วันที่แล้ว')}</p>
          </div>
        </div>
        <button type="button" onClick={() => setNotice(t('ส่งลิงก์เปลี่ยนรหัสผ่านตัวอย่างแล้ว'))} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 cursor-pointer">
          {t('เปลี่ยนรหัสผ่าน')}
        </button>
      </div>
      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3">
        <div className="flex items-center gap-2.5">
          <Lock className="h-4 w-4 text-emerald-700" />
          <div>
            <p className="text-xs font-bold text-slate-900">{t('การเข้าสู่ระบบ 2 ขั้นตอน (2FA)')}</p>
            <p className="text-[11px] text-slate-500">{t('เปิดใช้งานอยู่เพื่อความปลอดภัยในการถอนเงิน')}</p>
          </div>
        </div>
        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">{t('เปิดอยู่')}</span>
      </div>
    </div>
  );

  return (
    <main className="listing-typography min-h-screen bg-slate-100 pb-10">
      <header className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-base font-bold text-slate-900">{t('พรีวิวหน้าข้อมูลส่วนตัว (4 แบบ · PC & มือถือ)')}</p>
            <p className="text-xs text-slate-600">{t(activeDesign.desc)}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="inline-flex rounded-xl border border-slate-300 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setViewport('pc')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${viewport === 'pc' ? 'bg-brand-700 text-white' : 'text-slate-600'}`}
              >
                <Monitor className="h-3.5 w-3.5" /> PC
              </button>
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${viewport === 'mobile' ? 'bg-brand-700 text-white' : 'text-slate-600'}`}
              >
                <Smartphone className="h-3.5 w-3.5" /> {t('มือถือ')}
              </button>
            </div>
            <a href="/" className="inline-flex min-h-11 items-center text-sm font-bold text-brand-800 hover:underline">
              {t('กลับหน้าเว็บหลัก')}
            </a>
          </div>
        </div>

        <nav aria-label={t('เลือกแบบหน้าข้อมูลส่วนตัว')} className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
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
              <span className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold ${variant === design.id ? 'bg-white text-brand-900' : 'bg-brand-100 text-brand-900'}`}>
                {design.id}
              </span>
              <span className="leading-snug">{t(design.name)}</span>
            </a>
          ))}
        </nav>
      </header>

      <section className={`mx-auto transition-all ${isMobile ? 'max-w-[390px] px-2' : 'max-w-7xl px-4 sm:px-6 lg:px-8'}`}>
        <div className={isMobile ? 'h-[690px] overflow-y-auto rounded-[2rem] border-4 border-slate-800 bg-slate-50 p-3 shadow-2xl space-y-3' : 'space-y-5'}>
          {notice && (
            <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-900">
              <span>{notice}</span>
              <button type="button" onClick={() => setNotice('')} className="hover:underline cursor-pointer">{t('ปิด')}</button>
            </div>
          )}

          {/* VARIANT 1: Account Sidebar + Card */}
          {variant === 1 && (
            <div className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'grid-cols-12'}`}>
              <aside className={`space-y-3 rounded-2xl border border-slate-200 bg-white p-4 ${isMobile ? '' : 'col-span-4'}`}>
                <div className="flex items-center gap-3">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-800 text-white">
                    <Building2 className="h-6 w-6" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">{displayName}</p>
                    <p className="truncate text-xs text-slate-500">@{username} · <span className="font-bold text-purple-700">PREMIUM</span></p>
                  </div>
                </div>
                <div className={`grid gap-1.5 ${isMobile ? 'grid-cols-3' : 'grid-cols-1'}`}>
                  {[
                    { id: 'personal' as const, label: t('ข้อมูลส่วนตัว'), icon: UserRound },
                    { id: 'payout' as const, label: t('รับเงิน & KYC'), icon: Wallet },
                    { id: 'security' as const, label: t('ความปลอดภัย'), icon: Lock },
                  ].map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSection(id)}
                      className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition cursor-pointer ${
                        section === id ? 'bg-brand-700 text-white' : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{label}</span>
                    </button>
                  ))}
                </div>
              </aside>

              <div className={`rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 ${isMobile ? '' : 'col-span-8'}`}>
                <h2 className="mb-3 text-sm font-bold text-slate-900">
                  {section === 'personal' ? t('ข้อมูลส่วนตัว') : section === 'payout' ? t('ยืนยันตัวตนและบัญชีรับเงิน') : t('ความปลอดภัยของบัญชี')}
                </h2>
                {section === 'personal' && renderPersonalForm()}
                {section === 'payout' && renderPayoutForm()}
                {section === 'security' && renderSecurityCard()}
              </div>
            </div>
          )}

          {/* VARIANT 2: Seller Hub */}
          {variant === 2 && (
            <>
              <div className="rounded-2xl bg-linear-to-r from-brand-800 to-brand-950 p-4 text-white sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15">
                      <UserRound className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-base font-extrabold">{displayName}</p>
                      <p className="text-xs text-brand-200">@{username} · {email}</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-xs font-extrabold text-slate-950">
                    <Crown className="h-3.5 w-3.5" /> Premium
                  </span>
                </div>
              </div>

              <div className={`grid gap-2.5 ${isMobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
                <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-3.5">
                  <div>
                    <p className="text-[11px] text-slate-500">{t('ประกาศที่เปิดอยู่')}</p>
                    <p className="text-base font-extrabold text-slate-900">2 {t('ประกาศ (ไม่จำกัด)')}</p>
                  </div>
                  <LayoutList className="h-5 w-5 text-brand-700" />
                </div>
                <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-3.5">
                  <div>
                    <p className="text-[11px] text-slate-500">{t('สถานะยืนยันตัวตน')}</p>
                    <p className="text-base font-extrabold text-emerald-700">{t('ยืนยันตัวตนแล้ว')}</p>
                  </div>
                  <ShieldCheck className="h-5 w-5 text-emerald-600" />
                </div>
                <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-3.5">
                  <div>
                    <p className="text-[11px] text-slate-500">{t('บัญชีรับเงินหลัก')}</p>
                    <p className="text-base font-extrabold text-slate-900">{bankName.split(' ')[0]}</p>
                  </div>
                  <Wallet className="h-5 w-5 text-brand-700" />
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="mb-4 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
                  {[
                    { id: 'personal' as const, label: t('ข้อมูลทั่วไป') },
                    { id: 'payout' as const, label: t('รับเงิน & KYC') },
                    { id: 'security' as const, label: t('ความปลอดภัย') },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSection(tab.id)}
                      className={`rounded-lg py-2 text-xs font-bold cursor-pointer ${section === tab.id ? 'bg-white text-brand-800 shadow-2xs' : 'text-slate-600'}`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                {section === 'personal' && renderPersonalForm()}
                {section === 'payout' && renderPayoutForm()}
                {section === 'security' && renderSecurityCard()}
              </div>
            </>
          )}

          {/* VARIANT 3: App Settings List */}
          {variant === 3 && (
            <div className="space-y-3">
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand-700 text-base font-extrabold text-white">
                  {Array.from(displayName)[0]}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-900">{displayName}</p>
                  <p className="truncate text-xs text-slate-500">@{username} · Premium</p>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">KYC ✓</span>
              </div>

              <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                {[
                  { id: 'personal' as const, title: t('ข้อมูลส่วนตัวและอีเมล'), subtitle: email, icon: UserRound },
                  { id: 'payout' as const, title: t('บัญชีธนาคารรับเงิน & KYC'), subtitle: `${bankName} · ${accountNo}`, icon: Wallet },
                  { id: 'security' as const, title: t('รหัสผ่านและความปลอดภัย'), subtitle: t('2FA เปิดใช้งานอยู่'), icon: Lock },
                ].map(({ id, title, subtitle, icon: Icon }) => {
                  const open = v3Open === id;
                  return (
                    <div key={id}>
                      <button
                        type="button"
                        onClick={() => setV3Open(open ? null : id)}
                        className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-slate-50 cursor-pointer"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <Icon className="h-5 w-5 shrink-0 text-brand-700" />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900">{title}</p>
                            <p className="truncate text-[11px] text-slate-500">{subtitle}</p>
                          </div>
                        </div>
                        <ChevronRight className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-90' : ''}`} />
                      </button>
                      {open && (
                        <div className="border-t border-slate-100 bg-slate-50/70 p-4">
                          {id === 'personal' && renderPersonalForm()}
                          {id === 'payout' && renderPayoutForm()}
                          {id === 'security' && renderSecurityCard()}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* VARIANT 4: Completion Checklist + Single Page */}
          {variant === 4 && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-brand-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-slate-900">{t('ความสมบูรณ์ของบัญชีผู้ขาย')}</p>
                  <span className="text-sm font-extrabold text-brand-700">100%</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-full rounded-full bg-emerald-500" />
                </div>
                <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold text-emerald-800">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5"><CheckCircle2 className="h-3 w-3" /> {t('ข้อมูลติดต่อ')}</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5"><CheckCircle2 className="h-3 w-3" /> {t('ยืนยันตัวตน KYC')}</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5"><CheckCircle2 className="h-3 w-3" /> {t('บัญชีรับเงิน')}</span>
                </div>
              </div>

              <div className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <h2 className="mb-3 text-sm font-bold text-slate-900">{t('1. ข้อมูลส่วนตัว')}</h2>
                  {renderPersonalForm()}
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <h2 className="mb-3 text-sm font-bold text-slate-900">{t('2. ยืนยันตัวตนและรับเงิน')}</h2>
                  {renderPayoutForm()}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <h2 className="mb-3 text-sm font-bold text-slate-900">{t('3. ความปลอดภัย')}</h2>
                {renderSecurityCard()}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
