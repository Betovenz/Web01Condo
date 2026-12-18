import { CheckCircle2, Lock, Mail, Phone, ShieldCheck, User, X } from 'lucide-react';
import { useState } from 'react';
import type { UserProfile } from '../types/platform';

interface AuthModalProps {
  currentUser: UserProfile | null;
  onClose: () => void;
  onLoginSuccess: (user: UserProfile) => void;
  onLogout: () => void;
  onNavigateRoute?: (path: string) => void;
}

export function AuthModal({
  currentUser,
  onClose,
  onLoginSuccess,
  onLogout,
  onNavigateRoute,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [username, setUsername] = useState('condo_seller99');
  const [email, setEmail] = useState('seller@condohub.th');
  const [phone, setPhone] = useState('089-123-4567');
  const [password, setPassword] = useState('••••••••');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('482910');
  const [otpVerified, setOtpVerified] = useState(false);

  const handleSendOtp = () => {
    setOtpSent(true);
  };

  const handleVerifyOtp = () => {
    if (otpCode.trim().length >= 4) {
      setOtpVerified(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLoginSuccess({
      id: `user-${Date.now()}`,
      username: username.trim() || 'condo_member',
      displayName: username.trim() || 'สมาชิก CondoHub',
      email: email.trim() || 'member@condohub.th',
      phone: phone.trim() || '081-000-0000',
      role: 'seller',
      tier: currentUser?.tier ?? 'free',
      isVerified: otpVerified || mode === 'login',
      bankAccount: currentUser?.bankAccount ?? {
        bankName: 'ธนาคารกสิกรไทย (KBANK)',
        accountNo: '045-2-88912-3',
        accountName: username.trim() || 'สมาชิก CondoHub',
      },
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-2 backdrop-blur-sm sm:p-3"
      onClick={onClose}
    >
      <div
        className="flex max-h-[95vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-teal-600" />
            <h2 className="text-sm font-bold text-slate-900 sm:text-base">
              บัญชีสมาชิก (เบอร์ OTP + Email + Username)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {/* Quick Route / Tier Switcher */}
          <div className="mb-4 rounded-2xl border border-teal-100 bg-teal-50/60 p-3">
            <p className="text-xs font-bold text-teal-900">
              สลับหน้าตามระดับผู้ใช้ (Route Switcher)
            </p>
            <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-5">
              <button
                type="button"
                onClick={() => {
                  onNavigateRoute?.('/');
                  onClose();
                }}
                className={`rounded-xl px-2 py-2 text-[11px] font-semibold transition cursor-pointer ${
                  !currentUser
                    ? 'bg-teal-600 text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                คนเข้าชม (/)
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigateRoute?.('/Common');
                  onClose();
                }}
                className={`rounded-xl px-2 py-2 text-[11px] font-semibold transition cursor-pointer ${
                  currentUser?.tier === 'free' && currentUser?.role !== 'admin'
                    ? 'bg-teal-600 text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                ธรรมดา (/Common)
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigateRoute?.('/Pro');
                  onClose();
                }}
                className={`rounded-xl px-2 py-2 text-[11px] font-semibold transition cursor-pointer ${
                  currentUser?.tier === 'pro' && currentUser?.role !== 'admin'
                    ? 'bg-amber-500 text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                Pro (/Pro)
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigateRoute?.('/Premium');
                  onClose();
                }}
                className={`rounded-xl px-2 py-2 text-[11px] font-semibold transition cursor-pointer ${
                  currentUser?.tier === 'premium' && currentUser?.role !== 'admin'
                    ? 'bg-purple-600 text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                Premium (/Premium)
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigateRoute?.('/admin');
                  onClose();
                }}
                className="rounded-xl border border-slate-200 bg-white px-2 py-2 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-900 hover:text-white cursor-pointer"
              >
                Admin (/admin)
              </button>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="mb-4 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
                mode === 'register' ? 'bg-white text-teal-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              สมัครสมาชิกใหม่ (OTP)
            </button>
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
                mode === 'login' ? 'bg-white text-teal-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              เข้าสู่ระบบ
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className={`grid grid-cols-1 gap-3 ${mode === 'register' ? 'sm:grid-cols-2' : ''}`}>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Username
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
                  <User className="h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full text-sm text-slate-900 focus:outline-none"
                    required
                  />
                </div>
              </div>

              {mode === 'register' && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Email
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
                    <Mail className="h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full text-sm text-slate-900 focus:outline-none"
                      required
                    />
                  </div>
                </div>
              )}
            </div>

            {mode === 'register' && (
              <>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    เบอร์โทรศัพท์ (ล็อก 1 เบอร์ = 1 บัญชี)
                  </label>
                  <div className="flex gap-2">
                    <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
                      <Phone className="h-4 w-4 text-slate-400" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full text-sm text-slate-900 focus:outline-none"
                        required
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      className="shrink-0 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                    >
                      {otpSent ? 'ส่งอีกครั้ง' : 'ขอ OTP'}
                    </button>
                  </div>
                </div>

                {otpSent && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                    <label className="block text-xs font-semibold text-emerald-900">
                      กรอกรหัส OTP 6 หลัก (จำลอง: 482910)
                    </label>
                    <div className="mt-1.5 flex gap-2">
                      <input
                        type="text"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-sm font-bold tracking-widest text-slate-900 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleVerifyOtp}
                        className="shrink-0 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        ยืนยัน OTP
                      </button>
                    </div>
                    {otpVerified && (
                      <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        ยืนยันเบอร์โทรศัพท์เรียบร้อยแล้ว
                      </p>
                    )}
                  </div>
                )}
              </>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Password
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
                <Lock className="h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full text-sm text-slate-900 focus:outline-none"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-2 w-full rounded-xl bg-teal-600 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-teal-700 cursor-pointer"
            >
              {mode === 'register' ? 'สมัครสมาชิกและเข้าใช้งาน' : 'เข้าสู่ระบบ'}
            </button>
          </form>

          {currentUser && (
            <button
              type="button"
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="mt-3 w-full rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 cursor-pointer"
            >
              ออกจากระบบ ({currentUser.username})
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
