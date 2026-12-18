import { MapPin, Search, Sparkles } from 'lucide-react';

interface HeroSearchProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  listingType: 'all' | 'sale' | 'rent';
  onTypeChange: (type: 'all' | 'sale' | 'rent') => void;
  totalCount: number;
}

export function HeroSearch({
  searchQuery,
  onSearchChange,
  listingType,
  onTypeChange,
  totalCount,
}: HeroSearchProps) {
  return (
    <section className="relative overflow-hidden bg-slate-950 py-12 text-white sm:py-16">
      {/* Lifestyle + Condo Background Video */}
      <video
        autoPlay
        muted
        loop
        playsInline
        poster="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1600&q=80"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      >
        <source
          src="https://assets.mixkit.co/videos/25945/25945-720.mp4"
          type="video/mp4"
        />
        <source
          src="https://assets.mixkit.co/videos/15853/15853-720.mp4"
          type="video/mp4"
        />
      </video>

      {/* Deep Teal Gradient Overlay (lighter so lifestyle video stands out clearly) */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-950/40 via-teal-950/35 to-emerald-950/45" />
      <div className="pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-teal-500/15 blur-3xl" />

      <div className="relative mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-300/40 bg-slate-950/45 px-3.5 py-1 text-xs font-medium text-teal-100 backdrop-blur-xs">
          <Sparkles className="h-3.5 w-3.5 text-teal-300" />
          <span>รวมประกาศคอนโดคุณภาพ ทำเลติดรถไฟฟ้า ({totalCount} ประกาศพร้อมอยู่)</span>
        </div>

        <h1 className="text-xl font-semibold tracking-tight text-white drop-shadow-md sm:text-2xl lg:text-[26px] lg:leading-[1.4]">
          ค้นหาและลงประกาศ{' '}
          <span className="text-amber-400">ขาย-เช่าคอนโด</span>
        </h1>
        <p className="mx-auto mt-2.5 max-w-2xl text-xs text-slate-100 drop-shadow-sm sm:text-sm">
          เชื่อมต่อผู้ซื้อ ผู้เช่า และเจ้าของห้องโดยตรง ค้นหาง่ายตามสถานี BTS/MRT ย่านดัง และงบประมาณที่คุณต้องการ
        </p>

        {/* Search Box */}
        <div className="mx-auto mt-8 max-w-3xl rounded-2xl bg-white p-2 shadow-2xl shadow-slate-950/50">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            {/* Quick Type Tabs */}
            <div className="flex rounded-xl bg-slate-100 p-1">
              {(
                [
                  { id: 'all', label: 'ทั้งหมด' },
                  { id: 'sale', label: 'ซื้อ-ขาย' },
                  { id: 'rent', label: 'เช่า' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTypeChange(tab.id)}
                  className={`flex-1 rounded-lg px-3.5 py-2 text-sm font-semibold transition-all cursor-pointer sm:flex-none ${
                    listingType === tab.id
                      ? 'bg-white text-teal-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative flex-1">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="ค้นหาชื่อโครงการ, สถานี BTS/MRT, ย่าน (เช่น อโศก, เอกมัย)..."
                className="w-full rounded-xl bg-transparent py-2.5 pl-9 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-teal-600" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
