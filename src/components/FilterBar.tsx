import { useT } from '../i18n/language';
import {
  BellPlus,
  Check,
  ChevronDown,
  LayoutGrid,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { ListingFilters } from '../api/condoApi';
import { ZONE_OPTIONS } from '../types/condo';

export type LifestyleTag =
  | 'all'
  | 'transit'
  | 'owner'
  | 'verified'
  | 'pet'
  | 'ev'
  | 'closed_kitchen'
  | 'pool'
  | 'fitness'
  | 'parking'
  | 'coworking'
  | 'furnished'
  | 'washer'
  | 'sky_garden';
export type ViewMode = 'grid' | 'map';

export interface ExtraFilters {
  bathrooms: string;
  minArea: string;
  floorRange: string;
}

interface FilterBarProps {
  filters: ListingFilters;
  onChange: (next: ListingFilters) => void;
  extraFilters: ExtraFilters;
  onChangeExtraFilters: (next: ExtraFilters) => void;
  onReset: () => void;
  resultCount: number;
  isLoading: boolean;
  hasError: boolean;
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
  selectedTags: LifestyleTag[];
  onToggleTag: (tag: LifestyleTag) => void;
  onClearTags: () => void;
  onSaveAlert: () => void;
}

const LIFESTYLE_CHIPS: { id: Exclude<LifestyleTag, 'all'>; label: string }[] = [
  { id: 'transit', label: 'ใกล้ BTS/MRT' },
  { id: 'owner', label: 'เจ้าของปล่อยเอง' },
  { id: 'verified', label: 'ยืนยันตัวตนแล้ว' },
  { id: 'pet', label: 'เลี้ยงสัตว์ได้' },
  { id: 'ev', label: 'จุดชาร์จรถไฟฟ้า' },
  { id: 'closed_kitchen', label: 'ครัวปิด' },
  { id: 'pool', label: 'สระว่ายน้ำ' },
  { id: 'fitness', label: 'ฟิตเนส' },
  { id: 'parking', label: 'ที่จอดรถ' },
  { id: 'coworking', label: 'พื้นที่ทำงานร่วมกัน' },
  { id: 'furnished', label: 'เฟอร์นิเจอร์ครบ' },
  { id: 'washer', label: 'เครื่องซักผ้า' },
  { id: 'sky_garden', label: 'สวนลอยฟ้า' },
];

const SPEC_FILTERS = [
  { id: 'bedrooms', label: 'แบบห้องนอน', options: [['all', 'ทุกแบบห้องนอน'], ['0', 'สตูดิโอ'], ['1', '1 ห้องนอน'], ['2', '2 ห้องนอน'], ['3', '3+ ห้องนอน']] },
  { id: 'bathrooms', label: 'จำนวนห้องน้ำ', options: [['all', 'ทุกห้องน้ำ'], ['1', '1+ ห้องน้ำ'], ['2', '2+ ห้องน้ำ']] },
  { id: 'minArea', label: 'พื้นที่ขั้นต่ำ', options: [['all', 'ทุกขนาดพื้นที่'], ['25', '25+ ตร.ม.'], ['35', '35+ ตร.ม.'], ['50', '50+ ตร.ม.'], ['70', '70+ ตร.ม.']] },
  { id: 'floorRange', label: 'ระดับชั้น', options: [['all', 'ทุกระดับชั้น'], ['low', 'ชั้น 1–10'], ['mid', 'ชั้น 11–20'], ['high', 'ชั้นสูง 21+']] },
] as const;

const PRICE_FILTERS = [
  { id: 'minPrice', label: 'ราคาต่ำสุด' },
  { id: 'maxPrice', label: 'ราคาสูงสุด' },
] as const;

const TYPES = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'sale', label: 'ขาย' },
  { id: 'rent', label: 'เช่า' },
] as const;

const controlClass = 'min-h-11 max-w-full min-w-0 rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-700';

export function FilterBar({
  filters,
  onChange,
  extraFilters,
  onChangeExtraFilters,
  onReset,
  resultCount,
  isLoading,
  hasError,
  viewMode,
  onChangeViewMode,
  selectedTags,
  onToggleTag,
  onClearTags,
  onSaveAlert,
}: FilterBarProps) {
  const t = useT();
  const [showMore, setShowMore] = useState(false);
  const readSpec = (id: (typeof SPEC_FILTERS)[number]['id']) => id === 'bedrooms' ? filters.bedrooms || 'all' : extraFilters[id];
  const writeSpec = (id: (typeof SPEC_FILTERS)[number]['id'], value: string) => {
    if (id === 'bedrooms') onChange({ ...filters, bedrooms: value });
    else onChangeExtraFilters({ ...extraFilters, [id]: value });
  };

  const applied: { id: string; label: string; remove: () => void }[] = [];
  if (filters.q) applied.push({ id: 'q', label: t("ค้นหา: {query}", { query: t(filters.q) }), remove: () => onChange({ ...filters, q: '' }) });
  if (filters.type && filters.type !== 'all') applied.push({ id: 'type', label: filters.type === 'sale' ? 'ขาย' : 'เช่า', remove: () => onChange({ ...filters, type: 'all' }) });
  if (filters.zone && filters.zone !== 'all') applied.push({ id: 'zone', label: filters.zone, remove: () => onChange({ ...filters, zone: 'all' }) });
  for (const spec of SPEC_FILTERS) {
    const label = spec.options.find(([value]) => value === readSpec(spec.id))?.[1];
    if (label && readSpec(spec.id) !== 'all') applied.push({ id: spec.id, label, remove: () => writeSpec(spec.id, 'all') });
  }
  for (const price of PRICE_FILTERS) {
    const value = filters[price.id];
    if (value) applied.push({ id: price.id, label: `${t(price.label)} ฿${Number(value).toLocaleString('th-TH')}`, remove: () => onChange({ ...filters, [price.id]: '' }) });
  }
  for (const tag of LIFESTYLE_CHIPS) {
    if (selectedTags.includes(tag.id)) applied.push({ id: tag.id, label: tag.label, remove: () => onToggleTag(tag.id) });
  }
  const advancedCount = applied.filter((item) => item.id !== 'q' && item.id !== 'type').length;

  return (
    <section aria-label={t("ค้นหาและกรองประกาศ")} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex min-w-0 basis-full items-center gap-2 rounded-xl border border-slate-400 px-3 focus-within:outline-2 focus-within:outline-brand-700 sm:min-w-48 sm:flex-1">
          <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-500" />
          <input
            type="search"
            value={filters.q || ''}
            onChange={(event) => onChange({ ...filters, q: event.target.value })}
            aria-label={t("ค้นหาชื่อโครงการ สถานี หรือทำเล")}
            placeholder={t("โครงการ สถานี หรือทำเล")}
            className="listing-copy min-h-11 w-full min-w-0 bg-transparent placeholder:text-slate-500 focus:outline-none"
          />
        </div>
        <div role="group" aria-label={t("ประเภทประกาศ")} className="inline-flex gap-1 rounded-xl bg-slate-100 p-1">
          {TYPES.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={(filters.type || 'all') === id} onClick={() => onChange({ ...filters, type: id })}
              className={`min-h-9 rounded-lg px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-brand-800 ${(filters.type || 'all') === id ? 'bg-white text-brand-800 shadow-xs' : 'text-slate-700'}`}>
              {t(label)}
            </button>
          ))}
        </div>
        <button type="button" aria-expanded={showMore} onClick={() => setShowMore(!showMore)}
          className={`${controlClass} inline-flex flex-wrap items-center gap-1.5 font-semibold ${showMore ? 'border-brand-700 text-brand-800' : ''}`}>
          <SlidersHorizontal aria-hidden="true" size={16} />
          <span>{t("ตัวกรองเพิ่ม")}</span>
          {advancedCount > 0 && <span className="rounded-full bg-brand-800 px-1.5 text-xs text-white">{advancedCount}</span>}
          <ChevronDown aria-hidden="true" size={14} className={showMore ? 'rotate-180' : undefined} />
        </button>
      </div>

      {showMore && (
        <div className="space-y-3 border-y border-slate-200 py-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            <label className="col-span-2 grid min-w-0 gap-1 text-sm font-medium sm:col-span-1">
              {t("ทำเล")}
              <select value={filters.zone || 'all'} onChange={(event) => onChange({ ...filters, zone: event.target.value })} className={controlClass}>
                <option value="all">{t("ทุกทำเล")}</option>
                {ZONE_OPTIONS.map((zone) => <option key={zone} value={zone}>{t(zone)}</option>)}
              </select>
            </label>
            {SPEC_FILTERS.map(({ id, label, options }) => (
              <label key={id} className="grid min-w-0 gap-1 text-sm font-medium">
                {t(label)}
                <select value={readSpec(id)} onChange={(event) => writeSpec(id, event.target.value)} className={controlClass}>
                  {options.map(([value, text]) => <option key={value} value={value}>{t(text)}</option>)}
                </select>
              </label>
            ))}
            {PRICE_FILTERS.map(({ id, label }) => (
              <label key={id} className="grid min-w-0 gap-1 text-sm font-medium">
                {t(label)}{t(" (บาท)")}
                <input type="number" min={0} inputMode="numeric" value={filters[id] || ''} onChange={(event) => onChange({ ...filters, [id]: event.target.value })} className={controlClass} />
              </label>
            ))}
          </div>
          <div role="group" aria-label={t("จุดเด่นเพิ่มเติม")} className="flex flex-wrap items-center gap-1.5">
            {LIFESTYLE_CHIPS.map(({ id, label }) => (
              <button key={id} type="button" aria-pressed={selectedTags.includes(id)} onClick={() => onToggleTag(id)}
                className={`inline-flex min-h-9 items-center gap-1 rounded-full border px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-800 ${selectedTags.includes(id) ? 'border-brand-800 bg-brand-800 text-white' : 'border-slate-300 text-slate-700 hover:bg-slate-50'}`}>
                {selectedTags.includes(id) && <Check aria-hidden="true" size={14} />}{t(label)}
              </button>
            ))}
            {selectedTags.length > 0 && <button type="button" onClick={onClearTags} className="min-h-9 px-2 text-sm font-semibold text-brand-800 underline">{t("ล้างจุดเด่น")}</button>}
          </div>
          <button type="button" onClick={onSaveAlert} className="inline-flex min-h-9 items-center gap-1.5 px-2 text-sm font-semibold text-brand-800 hover:underline">
            <BellPlus aria-hidden="true" size={16} />{t(" แจ้งเตือน")}
          </button>
        </div>
      )}

      {applied.length > 0 && (
        <div aria-label={t("ตัวกรองที่ใช้อยู่")} className="flex flex-wrap items-center gap-1.5">
          {applied.map(({ id, label, remove }) => (
            <button key={id} type="button" aria-label={t("นำตัวกรอง {v0} ออก", { v0: label })} onClick={remove}
              className="inline-flex min-h-9 min-w-0 max-w-full items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-left text-xs font-semibold text-brand-900 hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-brand-800">
              <span className="min-w-0">{t(label)}</span><X aria-hidden="true" size={14} className="shrink-0" />
            </button>
          ))}
          <button type="button" onClick={onReset} className="min-h-9 px-2 text-xs font-semibold text-brand-800 underline">{t("ล้างทั้งหมด")}</button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2.5">
        <p role="status" className="listing-secondary font-bold text-slate-900">
          {isLoading ? t("กำลังค้นหา…") : hasError ? t("โหลดผลการค้นหาไม่ได้") : t("พบ {v0} ประกาศ", { v0: resultCount.toLocaleString('th-TH') })}
        </p>
        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
          <select aria-label={t("เรียงลำดับ")} value={filters.sort || 'newest'} onChange={(event) => onChange({ ...filters, sort: event.target.value as ListingFilters['sort'] })} className={controlClass}>
            <option value="newest">{t("ล่าสุด")}</option>
            <option value="price_asc">{t("ราคา: ต่ำ→สูง")}</option>
            <option value="price_desc">{t("ราคา: สูง→ต่ำ")}</option>
          </select>
          <div role="group" aria-label={t("รูปแบบผลการค้นหา")} className="inline-flex gap-1 rounded-xl bg-slate-100 p-1">
            {([{ id: 'grid', label: 'รายการ', icon: LayoutGrid }, { id: 'map', label: 'แผนที่', icon: MapPin }] as const).map(({ id, label, icon: Icon }) => (
              <button key={id} type="button" aria-pressed={viewMode === id} onClick={() => onChangeViewMode(id)}
                className={`inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-brand-800 ${viewMode === id ? 'bg-brand-800 text-white' : 'text-slate-700'}`}>
                <Icon aria-hidden="true" size={14} />{t(label)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
