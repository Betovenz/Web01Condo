import { ChevronLeft, ChevronRight, Crown, Rocket, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';

interface PromoBannerSliderProps {
  onOpenPackages: () => void;
  onFilterSpotlight: () => void;
  initialIndex?: number;
}

const SLIDES = [
  {
    id: 'escrow',
    badge: 'CondoHub Escrow',
    title: 'จอง-เช่าคอนโดปลอดภัย 100% ผ่านระบบตัวกลาง',
    subtitle:
      'ชำระมัดจำเข้าบัญชีกลาง พักเงินจนกว่าผู้ซื้อ/ผู้เช่าจะตรวจรับห้องจริง หมดปัญหาโดนโกงมัดจำ',
    cta: 'ดูห้องที่รองรับ Escrow',
    bgClass: 'from-indigo-950 via-blue-900 to-sky-800',
    overlayClass: 'from-sky-900/90 via-sky-900/25 to-transparent',
    accentClass: 'bg-sky-400 text-slate-950 hover:bg-sky-300',
    badgeClass: 'bg-sky-400/20 text-sky-200 border border-sky-400/30',
    dotClass: 'bg-blue-600',
    image:
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80',
    icon: ShieldCheck,
    action: 'spotlight' as const,
  },
  {
    id: 'packages',
    badge: 'Pro & Premium Package',
    title: 'อัปเกรด Pro / Premium ลดค่าธรรมเนียมเหลือ 1%',
    subtitle:
      'ลงประกาศได้มากขึ้น รับป้าย Verified เด่นกว่าใคร พร้อมโควตาดันประกาศ Spotlight ฟรีทุกเดือน',
    cta: 'ดูแพ็กเกจสมาชิก',
    bgClass: 'from-amber-950 via-orange-900 to-rose-900',
    overlayClass: 'from-rose-950/90 via-rose-950/25 to-transparent',
    accentClass: 'bg-amber-400 text-slate-950 hover:bg-amber-300',
    badgeClass: 'bg-amber-400/20 text-amber-200 border border-amber-400/30',
    dotClass: 'bg-amber-500',
    image:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',
    icon: Crown,
    action: 'packages' as const,
  },
  {
    id: 'ads',
    badge: 'In-Platform Boost Ads',
    title: 'พื้นที่โฆษณาสปอนเซอร์ & ยิงแอดดันประกาศในเว็บ',
    subtitle:
      'ปักหมุดห้องของคุณให้อยู่บนสุดของการค้นหาและแผนที่ พร้อมรายงานยอดวิว-คลิก-ทักแชทแบบเรียลไทม์',
    cta: 'เริ่มยิงแอด Boost',
    bgClass: 'from-purple-950 via-fuchsia-900 to-violet-800',
    overlayClass: 'from-violet-950/90 via-violet-950/25 to-transparent',
    accentClass: 'bg-white text-purple-950 hover:bg-purple-50',
    badgeClass: 'bg-fuchsia-400/20 text-fuchsia-200 border border-fuchsia-400/30',
    dotClass: 'bg-purple-600',
    image:
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=900&q=80',
    icon: Rocket,
    action: 'packages' as const,
  },
];

export function PromoBannerSlider({
  onOpenPackages,
  onFilterSpotlight,
  initialIndex = 0,
}: PromoBannerSliderProps) {
  const [index, setIndex] = useState(initialIndex % SLIDES.length);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [isPaused]);

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="space-y-2.5"
    >
      <div className="relative overflow-hidden rounded-2xl shadow-md">
        {/* Horizontal Sliding Track */}
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {SLIDES.map((slide) => {
            const Icon = slide.icon;
            return (
              <div
                key={slide.id}
                className={`w-full shrink-0 bg-gradient-to-r ${slide.bgClass} text-white`}
              >
                <div className="grid grid-cols-1 items-center sm:grid-cols-12">
                  {/* Left Content */}
                  <div className="relative z-10 px-11 py-5 sm:col-span-8 sm:px-12 sm:py-6">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${slide.badgeClass}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {slide.badge}
                    </span>

                    <h3 className="mt-2.5 text-base font-extrabold leading-snug sm:text-xl">
                      {slide.title}
                    </h3>
                    <p className="mt-1 max-w-xl text-xs leading-relaxed text-slate-200 sm:text-sm">
                      {slide.subtitle}
                    </p>

                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={() =>
                          slide.action === 'packages'
                            ? onOpenPackages()
                            : onFilterSpotlight()
                        }
                        className={`rounded-xl px-4 py-2 text-xs font-bold shadow-sm transition cursor-pointer sm:text-sm ${slide.accentClass}`}
                      >
                        {slide.cta} →
                      </button>
                    </div>
                  </div>

                  {/* Right Accent Image */}
                  <div className="relative hidden h-full min-h-[185px] sm:col-span-4 sm:block">
                    <img
                      src={slide.image}
                      alt={slide.title}
                      className="h-full w-full object-cover opacity-85"
                    />
                    <div className={`absolute inset-0 bg-gradient-to-r ${slide.overlayClass}`} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Prev / Next Arrows */}
        <button
          type="button"
          onClick={() =>
            setIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)
          }
          aria-label="สไลด์ก่อนหน้า"
          className="absolute left-2.5 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-xs transition hover:bg-black/65 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setIndex((prev) => (prev + 1) % SLIDES.length)}
          aria-label="สไลด์ถัดไป"
          className="absolute right-2.5 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-xs transition hover:bg-black/65 cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Bottom Dots */}
      <div className="flex items-center justify-center gap-1.5">
        {SLIDES.map((slide, i) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`สไลด์ที่ ${i + 1}`}
            className={`h-2 rounded-full transition-all cursor-pointer ${
              i === index
                ? `w-6 ${slide.dotClass}`
                : 'w-2 bg-slate-300 hover:bg-slate-400'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
