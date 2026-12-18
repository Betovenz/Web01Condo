import {
  ChevronRight,
  Coins,
  Compass,
  Flame,
  MapPin,
  Sparkles,
  Train,
  UserCheck,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ListingFilters } from '../api/condoApi';
import type { LifestyleTag } from './FilterBar';

interface QuickSearchModalProps {
  onClose: () => void;
  onApplyFilter: (patch: Partial<ListingFilters>, lifestyle?: LifestyleTag) => void;
}

type SectionTab = 'budget' | 'zone' | 'transit' | 'lifestyle';

const MENU_TABS: { id: SectionTab; label: string; sub: string; icon: typeof Coins }[] = [
  { id: 'budget', label: 'งบประมาณ (เช่า / ซื้อ)', sub: 'เรทราคาตั้งแต่ <10k ถึง 12M+', icon: Coins },
  { id: 'zone', label: 'ทำเลยอดนิยม (9 โซน)', sub: 'CBD สุขุมวิท สาทร พระราม 9', icon: MapPin },
  { id: 'transit', label: 'แนวรถไฟฟ้า BTS / MRT', sub: 'สายสีเขียว สีลม น้ำเงิน ARL', icon: Train },
  { id: 'lifestyle', label: 'ขนาดห้อง & ไลฟ์สไตล์', sub: 'สตูดิโอ เลี้ยงสัตว์ได้ ครัวปิด EV', icon: Sparkles },
];

const RENT_TIERS = [
  { label: 'ต่ำกว่า 10,000 บ./ด.', minPrice: '', maxPrice: '10000', desc: 'ห้องประหยัด ใกล้มหาลัย/ออฟฟิศ' },
  { label: '10,000 – 15,000 บ./ด.', minPrice: '10000', maxPrice: '15000', desc: 'สตูดิโอ / 1 นอน ติดรถไฟฟ้า' },
  { label: '15,000 – 25,000 บ./ด.', minPrice: '15000', maxPrice: '25000', desc: '1–2 นอน ย่าน CBD ใจกลางเมือง' },
  { label: '25,000 – 40,000 บ./ด.', minPrice: '25000', maxPrice: '40000', desc: 'คอนโดหรู ทองหล่อ / เอกมัย / อโศก' },
  { label: '40,000+ บ./ด.', minPrice: '40000', maxPrice: '', desc: 'Luxury / Penthouse / ครอบครัว' },
];

const SALE_TIERS = [
  { label: 'ต่ำกว่า 2.5 ล้านบาท', minPrice: '', maxPrice: '2500000', desc: 'เริ่มต้นเป็นเจ้าของ ผ่อนเบาๆ' },
  { label: '2.5 – 4.5 ล้านบาท', minPrice: '2500000', maxPrice: '4500000', desc: 'ทำเลรถไฟฟ้า 1 ห้องนอนยอดนิยม' },
  { label: '4.5 – 7 ล้านบาท', minPrice: '4500000', maxPrice: '7000000', desc: 'ย่านอารีย์ / พระราม 9 / สุขุมวิท' },
  { label: '7 – 12 ล้านบาท', minPrice: '7000000', maxPrice: '12000000', desc: 'High-End อโศก / สาทร / ทองหล่อ' },
  { label: '12+ ล้านบาท', minPrice: '12000000', maxPrice: '', desc: 'Super Luxury / ยูนิตพิเศษ' },
];

const ALL_ZONES = [
  { zone: 'สุขุมวิท / อโศก / พร้อมพงษ์', sub: 'Terminal 21 · EmQuartier' },
  { zone: 'ทองหล่อ / เอกมัย', sub: 'คาเฟ่ · รร.นานาชาติ' },
  { zone: 'สาทร / สีลม', sub: 'CBD · ออฟฟิศชั้นนำ' },
  { zone: 'พระราม 9 / รัชดา', sub: 'New CBD · เซ็นทรัลพระราม 9' },
  { zone: 'อารีย์ / พหลโยธิน', sub: 'ย่านน่าอยู่ · ทางด่วน' },
  { zone: 'อ่อนนุช / พระโขนง', sub: 'คุ้มค่าราคา · เข้าเมืองง่าย' },
  { zone: 'ปทุมวัน / สยาม / ชิดลม', sub: 'ใจกลางเมือง · สยามพารากอน' },
  { zone: 'ลาดพร้าว / จตุจักร', sub: 'จุดเชื่อม BTS + MRT' },
  { zone: 'ธนบุรี / ริมแม่น้ำเจ้าพระยา', sub: 'วิวแม่น้ำ · ICONSIAM' },
];

const TRANSIT_GROUPS = [
  {
    name: 'BTS สายสุขุมวิท',
    dot: 'bg-emerald-500',
    stations: [
      'BTS ห้าแยกลาดพร้าว',
      'BTS อารีย์',
      'BTS สยาม',
      'BTS ชิดลม',
      'BTS อโศก',
      'BTS พร้อมพงษ์',
      'BTS ทองหล่อ',
      'BTS เอกมัย',
      'BTS อ่อนนุช',
    ],
  },
  {
    name: 'BTS สายสีลม',
    dot: 'bg-teal-600',
    stations: ['BTS ศาลาแดง', 'BTS ช่องนนทรี', 'BTS กรุงธนบุรี', 'BTS วงเวียนใหญ่'],
  },
  {
    name: 'MRT & ARL',
    dot: 'bg-blue-600',
    stations: ['MRT พหลโยธิน', 'MRT พระราม 9', 'MRT สุขุมวิท', 'MRT สีลม', 'ARL มักกะสัน'],
  },
];

const BEDROOM_OPTIONS = [
  { label: 'สตูดิโอ', value: '0', desc: '22–28 ตร.ม.' },
  { label: '1 ห้องนอน', value: '1', desc: '30–40 ตร.ม.' },
  { label: '2 ห้องนอน', value: '2', desc: '50–75 ตร.ม.' },
  { label: '3+ ห้องนอน', value: '3', desc: '85+ ตร.ม.' },
];

const LIFESTYLE_LINKS: { tag: LifestyleTag; label: string; desc: string }[] = [
  { tag: 'owner', label: 'เจ้าของปล่อยเอง', desc: 'คุยตรง ไม่ผ่านนายหน้า' },
  { tag: 'verified', label: 'ยืนยันตัวตนแล้ว', desc: 'ผ่านการตรวจสอบเอกสาร' },
  { tag: 'transit', label: 'ใกล้รถไฟฟ้า < 350 ม.', desc: 'เดินถึง BTS/MRT ใน 5 นาที' },
  { tag: 'pet', label: 'เลี้ยงสัตว์ได้', desc: 'Pet-Friendly รองรับน้องหมา-แมว' },
  { tag: 'ev', label: 'มีจุดชาร์จ EV Charger', desc: 'รองรับรถยนต์ไฟฟ้า' },
  { tag: 'closed_kitchen', label: 'ห้องครัวปิด', desc: 'ทำอาหารได้ กันกลิ่นควัน' },
];

export function QuickSearchModal({
  onClose,
  onApplyFilter,
}: QuickSearchModalProps) {
  const [section, setSection] = useState<SectionTab>('budget');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const applyAndClose = (
    patch: Partial<ListingFilters>,
    lifestyle: LifestyleTag = 'all'
  ) => {
    onApplyFilter(
      {
        type: 'all',
        q: '',
        zone: 'all',
        bedrooms: 'all',
        minPrice: '',
        maxPrice: '',
        ...patch,
      },
      lifestyle
    );
    onClose();
  };

  return (
    <>
      {/* Light Subtle Backdrop below Navbar */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-x-0 bottom-0 top-[57px] z-30 bg-slate-900/20 backdrop-blur-[1px]"
      />

      {/* Locked Style 2: Spacious 3-Column Mega-Menu + Quick Picks */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="ค้นหาด่วน"
        className="fixed inset-x-0 top-[70px] z-40 px-3 sm:px-6"
      >
        <div className="mx-auto flex max-h-[82vh] max-w-7xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/80 px-5 py-3 sm:px-6">
            <div className="flex items-center gap-2">
              <Compass className="h-4.5 w-4.5 text-teal-600" />
              <span className="text-sm font-extrabold text-slate-900">
                ค้นหาด่วน
              </span>
              <span className="hidden text-xs text-slate-500 sm:inline">
                · เลือกตามงบประมาณ ทำเล แนวรถไฟฟ้า และไลฟ์สไตล์
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดแถบค้นหาด่วน"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* 3-Column Body */}
          <div className="grid grid-cols-1 gap-5 overflow-y-auto p-5 sm:p-6 lg:grid-cols-12">
            {/* Left Category Rail */}
            <aside className="flex gap-2 overflow-x-auto lg:col-span-3 lg:flex-col lg:border-r lg:border-slate-100 lg:pr-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {MENU_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = section === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onMouseEnter={() => setSection(tab.id)}
                    onClick={() => setSection(tab.id)}
                    className={`flex shrink-0 items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition cursor-pointer ${
                      active
                        ? 'border-teal-200 bg-teal-50/90 text-teal-900 shadow-2xs'
                        : 'border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon
                        className={`h-4.5 w-4.5 shrink-0 ${
                          active ? 'text-teal-600' : 'text-slate-400'
                        }`}
                      />
                      <div>
                        <p className="whitespace-nowrap text-sm font-bold">{tab.label}</p>
                        <p className="hidden text-xs text-slate-500 lg:block">{tab.sub}</p>
                      </div>
                    </div>
                    <ChevronRight
                      className={`hidden h-4 w-4 shrink-0 lg:block ${
                        active ? 'text-teal-600' : 'opacity-25'
                      }`}
                    />
                  </button>
                );
              })}
            </aside>

            {/* Center Content */}
            <div className="lg:col-span-6 lg:px-1">
              {section === 'budget' && (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <h4 className="mb-2.5 text-sm font-extrabold text-teal-700">
                      คอนโดให้เช่าตามราคา
                    </h4>
                    <div className="space-y-1.5">
                      {RENT_TIERS.map((t) => (
                        <button
                          key={t.label}
                          type="button"
                          onClick={() =>
                            applyAndClose({
                              type: 'rent',
                              minPrice: t.minPrice,
                              maxPrice: t.maxPrice,
                            })
                          }
                          className="w-full rounded-xl px-3 py-2.5 text-left transition hover:bg-teal-50/80 cursor-pointer"
                        >
                          <p className="text-sm font-bold text-slate-800">{t.label}</p>
                          <p className="text-xs text-slate-500">{t.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="mb-2.5 text-sm font-extrabold text-amber-700">
                      คอนโดขายตามราคา
                    </h4>
                    <div className="space-y-1.5">
                      {SALE_TIERS.map((t) => (
                        <button
                          key={t.label}
                          type="button"
                          onClick={() =>
                            applyAndClose({
                              type: 'sale',
                              minPrice: t.minPrice,
                              maxPrice: t.maxPrice,
                            })
                          }
                          className="w-full rounded-xl px-3 py-2.5 text-left transition hover:bg-amber-50/80 cursor-pointer"
                        >
                          <p className="text-sm font-bold text-slate-800">{t.label}</p>
                          <p className="text-xs text-slate-500">{t.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {section === 'zone' && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {ALL_ZONES.map((z) => (
                    <button
                      key={z.zone}
                      type="button"
                      onClick={() => applyAndClose({ zone: z.zone })}
                      className="rounded-xl px-3 py-2.5 text-left transition hover:bg-teal-50/80 cursor-pointer"
                    >
                      <p className="text-sm font-bold text-slate-800">{z.zone}</p>
                      <p className="text-xs text-slate-500">{z.sub}</p>
                    </button>
                  ))}
                </div>
              )}

              {section === 'transit' && (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                  {TRANSIT_GROUPS.map((g) => (
                    <div key={g.name}>
                      <div className="mb-2 flex items-center gap-2">
                        <span className={`h-2.5 w-2.5 rounded-full ${g.dot}`} />
                        <h4 className="text-sm font-extrabold text-slate-800">{g.name}</h4>
                      </div>
                      <div className="space-y-1">
                        {g.stations.map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => applyAndClose({ q: st })}
                            className="block w-full rounded-lg px-2.5 py-1.5 text-left text-sm font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-700 cursor-pointer"
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {section === 'lifestyle' && (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <h4 className="mb-2.5 text-sm font-extrabold text-slate-800">
                      ขนาดห้องนอน
                    </h4>
                    <div className="space-y-1.5">
                      {BEDROOM_OPTIONS.map((b) => (
                        <button
                          key={b.value}
                          type="button"
                          onClick={() => applyAndClose({ bedrooms: b.value })}
                          className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left hover:bg-teal-50/80 cursor-pointer"
                        >
                          <span className="text-sm font-bold text-slate-800">{b.label}</span>
                          <span className="text-xs text-slate-500">{b.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="mb-2.5 text-sm font-extrabold text-slate-800">
                      ไลฟ์สไตล์ &amp; จุดเด่น
                    </h4>
                    <div className="space-y-1.5">
                      {LIFESTYLE_LINKS.map((item) => (
                        <button
                          key={item.tag}
                          type="button"
                          onClick={() => applyAndClose({}, item.tag)}
                          className="w-full rounded-xl px-3 py-2 text-left hover:bg-teal-50/80 cursor-pointer"
                        >
                          <p className="text-sm font-bold text-slate-800">{item.label}</p>
                          <p className="text-xs text-slate-500">{item.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Curated Spotlight Panel */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 lg:col-span-3">
              <p className="mb-3 flex items-center gap-2 text-sm font-extrabold text-slate-800">
                <Flame className="h-4 w-4 text-amber-500" />
                คีย์ลัดยอดนิยม
              </p>
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => applyAndClose({}, 'owner')}
                  className="flex w-full items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-left transition hover:border-teal-400 hover:shadow-xs cursor-pointer"
                >
                  <UserCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <div>
                    <p className="text-sm font-bold text-slate-800">เจ้าของปล่อยเอง</p>
                    <p className="text-xs text-slate-500">ไม่ผ่านนายหน้า คุยตรง</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => applyAndClose({}, 'transit')}
                  className="flex w-full items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-left transition hover:border-teal-400 hover:shadow-xs cursor-pointer"
                >
                  <Train className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
                  <div>
                    <p className="text-sm font-bold text-slate-800">ติดรถไฟฟ้า &lt; 350 ม.</p>
                    <p className="text-xs text-slate-500">เดินสบายใกล้ BTS/MRT</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => applyAndClose({ type: 'rent', maxPrice: '15000' })}
                  className="flex w-full items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-left transition hover:border-teal-400 hover:shadow-xs cursor-pointer"
                >
                  <Coins className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                  <div>
                    <p className="text-sm font-bold text-slate-800">งบเช่าไม่เกิน 15,000</p>
                    <p className="text-xs text-slate-500">ห้องพร้อมอยู่ยอดฮิต</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
