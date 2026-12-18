import { ArrowUp, Building2, Mail, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type { ListingFilters } from '../api/condoApi';
import type { LifestyleTag } from './FilterBar';
import type { NavTab } from './Navbar';

interface SiteFooterProps {
  onApplyFilter: (patch: Partial<ListingFilters>, lifestyle?: LifestyleTag) => void;
  onChangeTab: (tab: NavTab) => void;
  onSubscribeNewsletter: (email: string) => void;
}

const TYPE_LINKS: {
  label: string;
  patch: Partial<ListingFilters>;
  lifestyle?: LifestyleTag;
}[] = [
  { label: 'ขายคอนโด สตูดิโอ', patch: { type: 'sale', bedrooms: '0' } },
  { label: 'ขายคอนโด 1 ห้องนอน', patch: { type: 'sale', bedrooms: '1' } },
  { label: 'ขายคอนโด 2 ห้องนอน', patch: { type: 'sale', bedrooms: '2' } },
  { label: 'เช่าคอนโด สตูดิโอ', patch: { type: 'rent', bedrooms: '0' } },
  { label: 'เช่าคอนโด 1 ห้องนอน', patch: { type: 'rent', bedrooms: '1' } },
  { label: 'เช่าคอนโดไม่เกิน 15,000 บ.', patch: { type: 'rent', maxPrice: '15000' } },
  { label: 'คอนโดเลี้ยงสัตว์ได้', patch: {}, lifestyle: 'pet' },
  { label: 'คอนโดมี EV Charger', patch: {}, lifestyle: 'ev' },
  { label: 'คอนโดครัวปิด', patch: {}, lifestyle: 'closed_kitchen' },
  { label: 'เจ้าของปล่อยเอง (No Agent)', patch: {}, lifestyle: 'owner' },
];

const ZONE_LINKS = [
  'สุขุมวิท / อโศก / พร้อมพงษ์',
  'ทองหล่อ / เอกมัย',
  'สาทร / สีลม',
  'พระราม 9 / รัชดา',
  'อารีย์ / พหลโยธิน',
  'อ่อนนุช / พระโขนง',
  'ปทุมวัน / สยาม / ชิดลม',
  'ลาดพร้าว / จตุจักร',
  'ธนบุรี / ริมแม่น้ำเจ้าพระยา',
];

const TRANSIT_LINKS = [
  'BTS อโศก',
  'BTS เอกมัย',
  'BTS ทองหล่อ',
  'BTS อารีย์',
  'BTS ชิดลม',
  'BTS ห้าแยกลาดพร้าว',
  'BTS กรุงธนบุรี',
  'MRT พระราม 9',
  'MRT สุขุมวิท',
  'ARL มักกะสัน',
];

export function SiteFooter({
  onApplyFilter,
  onChangeTab,
  onSubscribeNewsletter,
}: SiteFooterProps) {
  const [email, setEmail] = useState('');

  const handleFilterClick = (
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
    window.scrollTo({ top: 340, behavior: 'smooth' });
  };

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    onSubscribeNewsletter(email.trim());
    setEmail('');
  };

  return (
    <footer className="border-t border-slate-800 bg-slate-950 pb-20 text-slate-300 lg:pb-8">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Top Brand + Back to Top */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-emerald-600 text-white">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-extrabold text-white">
                Condo<span className="text-teal-400">Hub</span>
              </p>
              <p className="text-xs text-slate-400">
                มาร์เก็ตเพลสซื้อ-ขาย-เช่าคอนโด พร้อมแชทปิดดีลและระบบกลาง Escrow
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-teal-500 hover:text-white cursor-pointer"
          >
            <ArrowUp className="h-3.5 w-3.5 text-teal-400" />
            กลับขึ้นด้านบน
          </button>
        </div>

        {/* 4-Column Sitemap Directory */}
        <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Col 1: Property Types */}
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-teal-400">
              ค้นหาตามประเภท &amp; จุดเด่น
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              {TYPE_LINKS.map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() =>
                      handleFilterClick(item.patch, item.lifestyle ?? 'all')
                    }
                    className="text-left text-slate-300 transition hover:text-teal-300 hover:underline cursor-pointer"
                  >
                    • {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 2: Bangkok Zones */}
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-teal-400">
              คอนโดทำเลยอดนิยม (กรุงเทพฯ)
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              {ZONE_LINKS.map((zone) => (
                <li key={zone}>
                  <button
                    type="button"
                    onClick={() => handleFilterClick({ zone })}
                    className="text-left text-slate-300 transition hover:text-teal-300 hover:underline cursor-pointer"
                  >
                    • คอนโด{zone}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Transit Stations */}
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-teal-400">
              คอนโดติดรถไฟฟ้า BTS / MRT
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              {TRANSIT_LINKS.map((station) => (
                <li key={station}>
                  <button
                    type="button"
                    onClick={() => handleFilterClick({ q: station })}
                    className="text-left text-slate-300 transition hover:text-teal-300 hover:underline cursor-pointer"
                  >
                    • คอนโดใกล้ {station}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Platform Menu & Newsletter */}
          <div className="space-y-5">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-teal-400">
                เมนูหลัก CondoHub
              </h3>
              <ul className="mt-3 grid grid-cols-2 gap-2 text-xs">
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      onChangeTab('browse');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-slate-300 hover:text-teal-300 cursor-pointer"
                  >
                    หน้าแรกค้นหา
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onChangeTab('packages')}
                    className="text-slate-300 hover:text-teal-300 cursor-pointer"
                  >
                    แพ็กเกจ Pro/Premium
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onChangeTab('favorites')}
                    className="text-slate-300 hover:text-teal-300 cursor-pointer"
                  >
                    รายการโปรด
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onChangeTab('packages')}
                    className="text-slate-300 hover:text-teal-300 cursor-pointer"
                  >
                    ยิงแอดโปรโมทห้อง
                  </button>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold text-white">
                <Mail className="h-3.5 w-3.5 text-amber-400" />
                รับแจ้งเตือนคอนโดใหม่ราคาดี
              </p>
              <form onSubmit={handleNewsletter} className="mt-2.5 flex gap-1.5">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="อีเมลของคุณ..."
                  className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-teal-500 focus:outline-none"
                  required
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-xl bg-teal-600 px-3 py-2 text-xs font-bold text-white hover:bg-teal-500 cursor-pointer"
                >
                  ส่ง
                </button>
              </form>
              <p className="mt-2 flex items-center gap-1 text-[10px] text-slate-400">
                <ShieldCheck className="h-3 w-3 text-emerald-400" />
                คุ้มครองข้อมูลส่วนบุคคลตาม PDPA
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-8 border-t border-slate-800 pt-5 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} CondoHub — แพลตฟอร์มลงประกาศขายและปล่อยเช่าคอนโด พร้อมระบบกลาง Escrow, แชทในเว็บ, แพ็กเกจ และยิงแอด
        </div>
      </div>
    </footer>
  );
}
