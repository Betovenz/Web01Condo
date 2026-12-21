import { useT } from '../i18n/language';
import {
  Coins,
  MapPin,
  Sparkles,
  Train,
  UserCheck,
} from 'lucide-react';
import { useId, useState } from 'react';
import type { ListingFilters } from '../api/condoApi';
import type { LifestyleTag } from './FilterBar';

type SectionTab = 'budget' | 'zone' | 'transit' | 'lifestyle';

const MENU_TABS = [
  { id: 'budget', label: 'งบประมาณ', icon: Coins, iconTone: 'bg-amber-50 text-amber-800' },
  { id: 'zone', label: 'ทำเล', icon: MapPin, iconTone: 'bg-rose-50 text-rose-800' },
  { id: 'transit', label: 'รถไฟฟ้า', icon: Train, iconTone: 'bg-sky-50 text-sky-800' },
  { id: 'lifestyle', label: 'ขนาดห้องและสิ่งอำนวยความสะดวก', icon: Sparkles, iconTone: 'bg-brand-50 text-brand-800' },
] as const;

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
    dot: 'bg-brand-600',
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
  { tag: 'pet', label: 'เลี้ยงสัตว์ได้', desc: 'รองรับสุนัขและแมว' },
  { tag: 'ev', label: 'จุดชาร์จรถไฟฟ้า', desc: 'รองรับรถยนต์ไฟฟ้า' },
  { tag: 'closed_kitchen', label: 'ห้องครัวปิด', desc: 'ทำอาหารได้ กันกลิ่นควัน' },
];

const shortcutClass = 'inline-flex min-h-11 max-w-full items-center gap-2 rounded-full border border-brand-200 bg-white px-3 py-2 text-left text-sm font-semibold text-brand-950 shadow-2xs hover:border-brand-600 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-800 motion-safe:transition-colors';

export function QuickSearchMenu({ onApplyFilter }: {
  onApplyFilter: (patch: Partial<ListingFilters>, lifestyle?: LifestyleTag) => void;
}) {
  const t = useT();
  const [section, setSection] = useState<SectionTab>('budget');
  const optionsId = useId();

  return (
    <div className="@container min-w-0 space-y-4 p-3 sm:px-5 sm:py-4">
      <div role="group" aria-label={t('หมวดค้นหาด่วน')} className="grid grid-cols-2 gap-2 @min-[36rem]:grid-cols-4">
        {MENU_TABS.map(({ id, label, icon: Icon, iconTone }) => (
          <button
            key={id}
            id={`${optionsId}-${id}`}
            type="button"
            onClick={() => setSection(id)}
            aria-pressed={section === id}
            aria-controls={optionsId}
            className={`group flex min-h-11 min-w-0 items-center gap-2 rounded-xl border px-2 py-2 text-left text-sm font-bold leading-snug shadow-2xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-800 motion-safe:transition-[background-color,border-color,box-shadow,transform] motion-safe:active:scale-[.98] ${section === id ? 'border-brand-600 bg-brand-50 text-brand-900' : 'border-slate-200 bg-white text-slate-800 hover:border-slate-400 hover:shadow-sm motion-safe:hover:-translate-y-0.5'}`}
          >
            <span aria-hidden="true" className={`grid size-7 shrink-0 place-items-center rounded-lg @min-[30rem]:size-8 ${iconTone}`}>
              <Icon className="size-4" />
            </span>
            <span className="min-w-0">{t(label)}</span>
          </button>
        ))}
      </div>

      <section id={optionsId} aria-labelledby={`${optionsId}-${section}`} className="min-w-0">
        {section === 'budget' && (
          <div className="grid grid-cols-1 gap-4 @min-[30rem]:grid-cols-2">
            <div>
              <h3 className="mb-2.5 text-sm font-extrabold text-brand-700">
                {t("คอนโดให้เช่าตามราคา")}
              </h3>
              <div className="space-y-1.5">
                {RENT_TIERS.map((tier) => (
                  <button
                    key={tier.label}
                    type="button"
                    onClick={() =>
                      onApplyFilter({
                        type: 'rent',
                        minPrice: tier.minPrice,
                        maxPrice: tier.maxPrice,
                      })
                    }
                    className="w-full rounded-xl px-3 py-2.5 text-left transition hover:bg-brand-50/80 cursor-pointer"
                  >
                    <p className="text-sm font-bold text-slate-800">{t(tier.label)}</p>
                    <p className="text-xs text-slate-500">{t(tier.desc)}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-2.5 text-sm font-extrabold text-amber-700">
                {t("คอนโดขายตามราคา")}
              </h3>
              <div className="space-y-1.5">
                {SALE_TIERS.map((tier) => (
                  <button
                    key={tier.label}
                    type="button"
                    onClick={() =>
                      onApplyFilter({
                        type: 'sale',
                        minPrice: tier.minPrice,
                        maxPrice: tier.maxPrice,
                      })
                    }
                    className="w-full rounded-xl px-3 py-2.5 text-left transition hover:bg-amber-50/80 cursor-pointer"
                  >
                    <p className="text-sm font-bold text-slate-800">{t(tier.label)}</p>
                    <p className="text-xs text-slate-500">{t(tier.desc)}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {section === 'zone' && (
          <div className="grid grid-cols-1 gap-2 @min-[30rem]:grid-cols-2">
            {ALL_ZONES.map((z) => (
              <button
                key={z.zone}
                type="button"
                onClick={() => onApplyFilter({ zone: z.zone })}
                className="rounded-xl px-3 py-2.5 text-left transition hover:bg-brand-50/80 cursor-pointer"
              >
                <p className="text-sm font-bold text-slate-800">{t(z.zone)}</p>
                <p className="text-xs text-slate-500">{t(z.sub)}</p>
              </button>
            ))}
          </div>
        )}

        {section === 'transit' && (
          <div className="grid grid-cols-1 gap-4 @min-[28rem]:grid-cols-2 @min-[39rem]:grid-cols-3">
            {TRANSIT_GROUPS.map((g) => (
              <div key={g.name}>
                <div className="mb-2 flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${g.dot}`} />
                  <h3 className="text-sm font-extrabold text-slate-800">{t(g.name)}</h3>
                </div>
                <div className="space-y-1">
                  {g.stations.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onApplyFilter({ q: st })}
                      className="block w-full rounded-lg px-2.5 py-1.5 text-left text-sm font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-700 cursor-pointer"
                    >
                      {t(st)}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {section === 'lifestyle' && (
          <div className="grid grid-cols-1 gap-4 @min-[30rem]:grid-cols-2">
            <div>
              <h3 className="mb-2.5 text-sm font-extrabold text-slate-800">
                {t("ขนาดห้องนอน")}
              </h3>
              <div className="space-y-1.5">
                {BEDROOM_OPTIONS.map((b) => (
                  <button
                    key={b.value}
                    type="button"
                    onClick={() => onApplyFilter({ bedrooms: b.value })}
                    className="flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl px-3 py-2.5 text-left hover:bg-brand-50/80 cursor-pointer"
                  >
                    <span className="text-sm font-bold text-slate-800">{t(b.label)}</span>
                    <span className="text-xs text-slate-500">{t(b.desc)}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h3 className="mb-2.5 text-sm font-extrabold text-slate-800">
                {t("ไลฟ์สไตล์ & จุดเด่น")}
              </h3>
              <div className="space-y-0.5">
                {LIFESTYLE_LINKS.map((item) => (
                  <button
                    key={item.tag}
                    type="button"
                    onClick={() => onApplyFilter({}, item.tag)}
                    className="min-h-11 w-full rounded-xl px-3 py-1 text-left hover:bg-brand-50/80 cursor-pointer"
                  >
                    <p className="text-sm font-bold text-slate-800">{t(item.label)}</p>
                    <p className="text-xs text-slate-500">{t(item.desc)}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      <section aria-labelledby={`${optionsId}-shortcuts`} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
        <h3 id={`${optionsId}-shortcuts`} className="mb-2 flex items-center gap-1.5 text-sm font-extrabold text-brand-950"><Sparkles aria-hidden="true" className="size-4 text-brand-700" />{t('คีย์ลัดยอดนิยม')}</h3>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => onApplyFilter({}, 'owner')} className={shortcutClass}>
            <UserCheck aria-hidden="true" className="h-4 w-4 shrink-0" />
            {t('เจ้าของปล่อยเอง')}
          </button>
          <button type="button" onClick={() => onApplyFilter({}, 'transit')} className={shortcutClass}>
            <Train aria-hidden="true" className="h-4 w-4 shrink-0" />
            {t('ติดรถไฟฟ้า < 350 ม.')}
          </button>
          <button type="button" onClick={() => onApplyFilter({ type: 'rent', maxPrice: '15000' })} className={shortcutClass}>
            <Coins aria-hidden="true" className="h-4 w-4 shrink-0" />
            {t('เช่าไม่เกิน 15,000 บาท')}
          </button>
        </div>
      </section>
    </div>
  );
}
