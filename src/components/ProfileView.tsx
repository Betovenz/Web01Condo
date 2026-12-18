import {
  BadgeCheck,
  Building,
  CheckCircle2,
  Clock,
  Crown,
  IdCard,
  KeyRound,
  Landmark,
  Mail,
  Phone,
  Save,
  ShieldAlert,
  ShieldCheck,
  Upload,
  User,
} from 'lucide-react';
import { useState } from 'react';
import { THAI_BANKS, TIER_CONFIGS } from '../data/platformMock';
import type { SellerKycStatus, UserProfile } from '../types/platform';

interface ProfileViewProps {
  user: UserProfile;
  myListingsCount: number;
  onSaveProfile: (updated: UserProfile) => void;
  onGoToPackages: () => void;
  onGoToWallet: () => void;
}

export function ProfileView({
  user,
  myListingsCount,
  onSaveProfile,
  onGoToPackages,
  onGoToWallet,
}: ProfileViewProps) {
  const [displayName, setDisplayName] = useState(user.displayName);
  const [username, setUsername] = useState(user.username);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [bankName, setBankName] = useState(
    user.bankAccount?.bankName ?? THAI_BANKS[0]
  );
  const [accountNo, setAccountNo] = useState(
    user.bankAccount?.accountNo ?? '045-2-88912-3'
  );
  const [accountName, setAccountName] = useState(
    user.bankAccount?.accountName ?? user.displayName
  );
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Seller National ID (KYC) states
  const [kycStatus, setKycStatus] = useState<SellerKycStatus>(
    user.sellerKyc?.status ?? 'unverified'
  );
  const [fullNameOnId, setFullNameOnId] = useState(
    user.sellerKyc?.fullNameOnId ?? user.displayName
  );
  const [nationalId, setNationalId] = useState('1100400987654');
  const [idCardFileName, setIdCardFileName] = useState(
    user.sellerKyc?.idCardFileName ?? ''
  );
  const [selfieFileName, setSelfieFileName] = useState(
    user.sellerKyc?.selfieFileName ?? ''
  );
  const [pdpaAccepted, setPdpaAccepted] = useState(
    user.sellerKyc?.status === 'pending' || user.sellerKyc?.status === 'verified'
  );
  const [kycError, setKycError] = useState('');

  const maskThaiId = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (digits.length !== 13) return raw;
    return `${digits[0]}-${digits.slice(1, 5)}-xxxxx-${digits.slice(10, 12)}-${digits[12]}`;
  };

  const handleSubmitKyc = (targetStatus: SellerKycStatus = 'pending') => {
    const digits = nationalId.replace(/\D/g, '');
    if (digits.length !== 13) {
      setKycError('กรุณากรอกเลขบัตรประชาชนให้ครบ 13 หลัก');
      return;
    }
    if (!fullNameOnId.trim()) {
      setKycError('กรุณากรอกชื่อ-นามสกุลตามบัตรประชาชน');
      return;
    }
    if (!pdpaAccepted) {
      setKycError('กรุณากดยินยอมนโยบายคุ้มครองข้อมูลส่วนบุคคล (PDPA)');
      return;
    }
    setKycError('');
    setKycStatus(targetStatus);
    onSaveProfile({
      ...user,
      sellerKyc: {
        status: targetStatus,
        fullNameOnId: fullNameOnId.trim(),
        nationalIdMasked: maskThaiId(digits),
        idCardFileName: idCardFileName || 'thai-id-front.jpg',
        selfieFileName: selfieFileName || 'selfie-with-id.jpg',
        submittedAt: new Date().toLocaleDateString('th-TH'),
      },
    });
  };

  const tierCfg =
    TIER_CONFIGS.find((t) => t.id === user.tier) ?? TIER_CONFIGS[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      ...user,
      displayName: displayName.trim() || user.displayName,
      username: username.trim() || user.username,
      email: email.trim() || user.email,
      phone: phone.trim() || user.phone,
      bankAccount: {
        bankName,
        accountNo: accountNo.trim(),
        accountName: accountName.trim(),
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Profile Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-teal-950 to-emerald-950 p-6 text-white shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-teal-600 text-2xl font-extrabold text-white shadow-lg">
              {(displayName || username).charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-extrabold sm:text-2xl">
                  {user.displayName}
                </h1>
                <span
                  className={`rounded-lg px-2.5 py-0.5 text-xs font-bold uppercase ${
                    user.tier === 'premium'
                      ? 'bg-purple-600 text-white'
                      : user.tier === 'pro'
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-700 text-slate-200'
                  }`}
                >
                  {user.tier === 'free' ? 'COMMON' : user.tier}
                </span>
                {user.isVerified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    ยืนยัน OTP แล้ว
                  </span>
                )}
                {kycStatus === 'verified' ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/20 px-2.5 py-0.5 text-xs font-bold text-sky-200">
                    <IdCard className="h-3.5 w-3.5" />
                    ยืนยันบัตร ปชช. ผู้ขายแล้ว
                  </span>
                ) : kycStatus === 'pending' ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-bold text-amber-200">
                    <Clock className="h-3.5 w-3.5" />
                    รอตรวจบัตร ปชช.
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-xs text-slate-300">
                @{user.username} · {user.email} · {user.phone}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onGoToPackages}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-400 cursor-pointer"
            >
              <Crown className="h-4 w-4" />
              จัดการแพ็กเกจ ({tierCfg.badgeLabel})
            </button>
            <button
              type="button"
              onClick={onGoToWallet}
              className="inline-flex items-center gap-1.5 rounded-xl border border-teal-400/40 bg-teal-900/50 px-4 py-2 text-xs font-bold text-teal-100 transition hover:bg-teal-800 cursor-pointer"
            >
              <Landmark className="h-4 w-4" />
              ไปหน้ากระเป๋าเงิน
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Personal Info & Bank Account Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-8"
        >
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <User className="h-5 w-5 text-teal-600" />
              ข้อมูลส่วนตัวสมาชิก
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              ข้อมูลนี้จะใช้แสดงบนประกาศคอนโดและติดต่อกับผู้ซื้อ/ผู้เช่า
            </p>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="profile-display-name" className="mb-1 block text-xs font-semibold text-slate-600">
                  ชื่อที่แสดง (Display Name)
                </label>
                <input
                  id="profile-display-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
                  required
                />
              </div>

              <div>
                <label htmlFor="profile-username" className="mb-1 block text-xs font-semibold text-slate-600">
                  Username
                </label>
                <input
                  id="profile-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
                  required
                />
              </div>

              <div>
                <label htmlFor="profile-email" className="mb-1 block text-xs font-semibold text-slate-600">
                  อีเมล (Email)
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 focus-within:border-teal-500 focus-within:bg-white">
                  <Mail className="h-4 w-4 text-slate-400" />
                  <input
                    id="profile-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-transparent text-sm text-slate-900 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="profile-phone" className="mb-1 block text-xs font-semibold text-slate-600">
                  เบอร์โทรศัพท์ (ยืนยัน OTP)
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 focus-within:border-teal-500 focus-within:bg-white">
                  <Phone className="h-4 w-4 text-emerald-600" />
                  <input
                    id="profile-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-transparent text-sm text-slate-900 focus:outline-none"
                    required
                  />
                  <span className="shrink-0 rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    Verified
                  </span>
                </div>
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Seller Thai National ID Verification (KYC) */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <IdCard className="h-5 w-5 text-teal-600" />
                  ยืนยันตัวตนผู้ขายด้วยบัตรประชาชน (Seller KYC)
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  สำหรับผู้ลงประกาศขาย/ปล่อยเช่า เพื่อรับป้าย Verified Seller และเปิดสิทธิ์ถอนเงินค่ามัดจำ
                </p>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                  kycStatus === 'verified'
                    ? 'bg-emerald-100 text-emerald-800'
                    : kycStatus === 'pending'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-slate-200 text-slate-700'
                }`}
              >
                {kycStatus === 'verified' ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    ยืนยันบัตรประชาชนแล้ว
                  </>
                ) : kycStatus === 'pending' ? (
                  <>
                    <Clock className="h-3.5 w-3.5" />
                    รอตรวจสอบ (1–2 ชม.)
                  </>
                ) : (
                  <>
                    <ShieldAlert className="h-3.5 w-3.5" />
                    ยังไม่ยืนยันตัวตนผู้ขาย
                  </>
                )}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  ชื่อ-นามสกุล ตามบัตรประชาชน
                </label>
                <input
                  type="text"
                  value={fullNameOnId}
                  onChange={(e) => setFullNameOnId(e.target.value)}
                  disabled={kycStatus === 'verified'}
                  placeholder="เช่น นายสมชาย ใจดี"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none disabled:bg-slate-100 disabled:text-slate-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  เลขประจำตัวประชาชน 13 หลัก
                </label>
                <input
                  type="text"
                  maxLength={13}
                  value={kycStatus === 'verified' ? maskThaiId(nationalId) : nationalId}
                  onChange={(e) => setNationalId(e.target.value.replace(/\D/g, ''))}
                  disabled={kycStatus === 'verified'}
                  placeholder="1100400xxxxxx"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm tracking-wider text-slate-900 focus:border-teal-500 focus:outline-none disabled:bg-slate-100 disabled:text-slate-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  รูปถ่ายบัตรประชาชนด้านหน้า (ปิดทับเลขหลังบัตรได้)
                </label>
                <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-dashed border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-600 transition hover:border-teal-500 hover:bg-teal-50/40">
                  <span className="truncate font-medium">
                    {idCardFileName || 'เลือกรูปบัตรประชาชน (.jpg, .png)'}
                  </span>
                  <Upload className="h-4 w-4 shrink-0 text-teal-600" />
                  <input
                    type="file"
                    accept="image/*"
                    disabled={kycStatus === 'verified'}
                    onChange={(e) =>
                      setIdCardFileName(e.target.files?.[0]?.name || '')
                    }
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  รูปถ่ายเซลฟี่คู่บัตรประชาชน (Selfie with ID)
                </label>
                <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-dashed border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-600 transition hover:border-teal-500 hover:bg-teal-50/40">
                  <span className="truncate font-medium">
                    {selfieFileName || 'เลือกรูปถ่ายคู่บัตรประชาชน'}
                  </span>
                  <Upload className="h-4 w-4 shrink-0 text-teal-600" />
                  <input
                    type="file"
                    accept="image/*"
                    disabled={kycStatus === 'verified'}
                    onChange={(e) =>
                      setSelfieFileName(e.target.files?.[0]?.name || '')
                    }
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {kycStatus !== 'verified' && (
              <div className="mt-4 space-y-3">
                <label className="flex cursor-pointer items-start gap-2 text-xs text-slate-600">
                  <input
                    type="checkbox"
                    checked={pdpaAccepted}
                    onChange={(e) => setPdpaAccepted(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                  />
                  <span>
                    ยินยอมให้ CondoHub ตรวจสอบข้อมูลบัตรประชาชนตามนโยบาย PDPA เพื่อยืนยันตัวตนผู้ขายและป้องกันการฉ้อโกงเท่านั้น
                  </span>
                </label>

                {kycError && (
                  <p className="text-xs font-semibold text-rose-600">{kycError}</p>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSubmitKyc('pending')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800 cursor-pointer"
                  >
                    <IdCard className="h-4 w-4" />
                    {kycStatus === 'pending'
                      ? 'อัปเดตเอกสารยืนยันตัวตน'
                      : 'ส่งเอกสารยืนยันบัตรประชาชน'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSubmitKyc('verified')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    จำลองอนุมัติทันที (Demo)
                  </button>
                </div>
              </div>
            )}
          </div>

          <hr className="border-slate-100" />

          {/* Bank Account Section */}
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Landmark className="h-5 w-5 text-emerald-600" />
              บัญชีธนาคารสำหรับถอนเงิน (Escrow Payout)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              ใช้สำหรับรับโอนเงินค่ามัดจำ/ค่าเช่า/ค่าขายที่ถอนจากกระเป๋าเงินบนเว็บ
            </p>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  ธนาคาร
                </label>
                <select
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
                >
                  {THAI_BANKS.map((bank) => (
                    <option key={bank} value={bank}>
                      {bank}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="profile-account-no" className="mb-1 block text-xs font-semibold text-slate-600">
                  เลขที่บัญชี
                </label>
                <input
                  id="profile-account-no"
                  type="text"
                  value={accountNo}
                  onChange={(e) => setAccountNo(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
                  required
                />
              </div>

              <div>
                <label htmlFor="profile-account-name" className="mb-1 block text-xs font-semibold text-slate-600">
                  ชื่อบัญชี
                </label>
                <input
                  id="profile-account-name"
                  type="text"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
                  required
                />
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Password Change (Optional) */}
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <KeyRound className="h-5 w-5 text-slate-600" />
              เปลี่ยนรหัสผ่าน (ไม่บังคับ)
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                type="password"
                aria-label="รหัสผ่านใหม่"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="รหัสผ่านใหม่"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
              />
              <input
                type="password"
                aria-label="ยืนยันรหัสผ่านใหม่"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="ยืนยันรหัสผ่านใหม่"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-700 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              บันทึกข้อมูลส่วนตัว
            </button>
          </div>
        </form>

        {/* Right: Tier Quota & Verification Summary */}
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Building className="h-4 w-4 text-teal-600" />
              สิทธิ์การใช้งานแพ็กเกจปัจจุบัน
            </h3>

            <div className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                <span className="text-slate-600">ระดับสมาชิก</span>
                <span className="font-bold text-teal-700">{tierCfg.name}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                <span className="text-slate-600">โควตาลงประกาศ</span>
                <span className="font-bold text-slate-900">
                  {myListingsCount} /{' '}
                  {tierCfg.maxListings >= 999 ? 'ไม่จำกัด' : `${tierCfg.maxListings} ห้อง`}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                <span className="text-slate-600">ค่าธรรมเนียมตัวกลาง</span>
                <span className="font-bold text-emerald-700">
                  {tierCfg.escrowFeePercent}%
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                <span className="text-slate-600">โควตาดันประกาศฟรี/เดือน</span>
                <span className="font-bold text-amber-700">
                  {tierCfg.freeBoostPerMonth} ครั้ง
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-900">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              สถานะความปลอดภัยบัญชี
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-emerald-800">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                ยืนยันเบอร์โทรศัพท์ OTP แล้ว (1 เบอร์ = 1 บัญชี)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                ผูกบัญชีธนาคารสำหรับถอนเงินแล้ว
              </li>
              <li className="flex items-center gap-2">
                {kycStatus === 'verified' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <Clock className="h-4 w-4 shrink-0 text-amber-600" />
                )}
                <span>
                  {kycStatus === 'verified'
                    ? 'ยืนยันบัตรประชาชนผู้ขายแล้ว (Verified Seller)'
                    : kycStatus === 'pending'
                      ? 'รอตรวจสอบบัตรประชาชนผู้ขาย'
                      : 'ยังไม่ยืนยันบัตรประชาชนผู้ขาย'}
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
