import {
  BellPlus,
  Check,
  ChevronDown,
  LayoutGrid,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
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
  { id: 'ev', label: 'EV Charger' },
  { id: 'closed_kitchen', label: 'ครัวปิด' },
  { id: 'pool', label: 'สระว่ายน้ำ' },
  { id: 'fitness', label: 'ฟิตเนส' },
  { id: 'parking', label: 'ที่จอดรถ' },
  { id: 'coworking', label: 'Co-working Space' },
  { id: 'furnished', label: 'เฟอร์นิเจอร์ครบ' },
  { id: 'washer', label: 'เครื่องซักผ้า' },
  { id: 'sky_garden', label: 'สวนลอยฟ้า' },
];

export function FilterBar({
  filters,
  onChange,
  extraFilters,
  onChangeExtraFilters,
  onReset,
  resultCount,
  viewMode,
  onChangeViewMode,
  selectedTags,
  onToggleTag,
  onClearTags,
  onSaveAlert,
}: FilterBarProps) {
  const [showMore, setShowMore] = useState(false);

  const extraActiveCount =
    (filters.bedrooms && filters.bedrooms !== 'all' ? 1 : 0) +
    (filters.minPrice ? 1 : 0) +
    (filters.maxPrice ? 1 : 0) +
    (extraFilters.bathrooms !== 'all' ? 1 : 0) +
    (extraFilters.minArea !== 'all' ? 1 : 0) +
    (extraFilters.floorRange !== 'all' ? 1 : 0) +
    selectedTags.length;

  const hasActiveFilters =
    (filters.type && filters.type !== 'all') ||
    Boolean(filters.q) ||
    (filters.zone && filters.zone !== 'all') ||
    extraActiveCount > 0;

  return (
    <section className="rounded-2xl border border-slate-300/90 bg-white p-3.5 shadow-sm">
      {/* Main Compact Single-Row Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Segmented Type */}
        <div className="inline-flex rounded-xl border border-slate-300 bg-slate-100 p-1">
          {(
            [
              { id: 'all', label: 'ทั้งหมด' },
              { id: 'sale', label: 'ขาย' },
              { id: 'rent', label: 'เช่า' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange({ ...filters, type: opt.id })}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                (filters.type || 'all') === opt.id
                  ? 'bg-white text-teal-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-full border border-slate-300 bg-white px-3.5 py-2 transition focus-within:border-teal-600">
          <Search className="h-4 w-4 shrink-0 text-slate-500" />
          <input
            type="text"
            value={filters.q || ''}
            onChange={(e) => onChange({ ...filters, q: e.target.value })}
            placeholder="ค้นหาชื่อโครงการ, BTS/MRT..."
            className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        {/* Zone */}
        <select
          value={filters.zone || 'all'}
          onChange={(e) => onChange({ ...filters, zone: e.target.value })}
          className="rounded-full border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:border-slate-400 focus:border-teal-600 focus:outline-none"
        >
          <option value="all">ทุกทำเล</option>
          {ZONE_OPTIONS.map((z) => (
            <option key={z} value={z}>
              {z}
            </option>
          ))}
        </select>

        {/* Expand More Filters */}
        <button
          type="button"
          onClick={() => setShowMore((v) => !v)}
          className={`inline-flex items-center gap-1 rounded-full border px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
            showMore || extraActiveCount > 0
              ? 'border-teal-500 bg-teal-50 text-teal-800'
              : 'border-slate-300 bg-white text-slate-800 hover:border-slate-400 hover:bg-slate-50'
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>ตัวกรองเพิ่ม</span>
          {extraActiveCount > 0 && (
            <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-teal-600 px-1 text-[10px] font-bold text-white">
              {extraActiveCount}
            </span>
          )}
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${
              showMore ? 'rotate-180' : ''
            }`}
          />
        </button>

        {/* Sort */}
        <select
          value={filters.sort || 'newest'}
          onChange={(e) =>
            onChange({ ...filters, sort: e.target.value as ListingFilters['sort'] })
          }
          aria-label="เรียงลำดับ"
          className="rounded-full border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:border-slate-400 focus:border-teal-600 focus:outline-none"
        >
          <option value="newest">ล่าสุด</option>
          <option value="price_asc">ราคา: ต่ำ→สูง</option>
          <option value="price_desc">ราคา: สูง→ต่ำ</option>
        </select>

        {/* View Toggle (List / Map) */}
        <div className="inline-flex rounded-xl border border-slate-300 bg-slate-100 p-0.5">
          <button
            type="button"
            onClick={() => onChangeViewMode('grid')}
            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
              viewMode === 'grid'
                ? 'bg-teal-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>รายการ</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeViewMode('map')}
            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
              viewMode === 'map'
                ? 'bg-teal-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MapPin className="h-3.5 w-3.5" />
            <span>แผนที่</span>
          </button>
        </div>
      </div>

      {/* Compact Expandable Drawer */}
      {showMore && (
        <div className="mt-3 space-y-2.5 border-t border-slate-100 pt-3">
          {/* Row 1: Compact Spec & Price Inputs + Alert / Reset */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={filters.bedrooms || 'all'}
                onChange={(e) => onChange({ ...filters, bedrooms: e.target.value })}
                aria-label="แบบห้องนอน"
                className="w-32 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:border-slate-400 focus:border-teal-600 focus:outline-none"
              >
                <option value="all">ทุกแบบห้องนอน</option>
                <option value="0">สตูดิโอ</option>
                <option value="1">1 ห้องนอน</option>
                <option value="2">2 ห้องนอน</option>
                <option value="3">3+ ห้องนอน</option>
              </select>

              <select
                value={extraFilters.bathrooms}
                onChange={(e) =>
                  onChangeExtraFilters({ ...extraFilters, bathrooms: e.target.value })
                }
                aria-label="จำนวนห้องน้ำ"
                className="w-28 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:border-slate-400 focus:border-teal-600 focus:outline-none"
              >
                <option value="all">ทุกห้องน้ำ</option>
                <option value="1">1+ ห้องน้ำ</option>
                <option value="2">2+ ห้องน้ำ</option>
              </select>

              <input
                type="number"
                min={0}
                value={filters.minPrice || ''}
                onChange={(e) => onChange({ ...filters, minPrice: e.target.value })}
                placeholder="ราคาต่ำสุด (บ.)"
                className="w-28 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 transition hover:border-slate-400 focus:border-teal-600 focus:outline-none"
              />
              <span className="text-xs text-slate-400">–</span>
              <input
                type="number"
                min={0}
                value={filters.maxPrice || ''}
                onChange={(e) => onChange({ ...filters, maxPrice: e.target.value })}
                placeholder="ราคาสูงสุด (บ.)"
                className="w-28 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 transition hover:border-slate-400 focus:border-teal-600 focus:outline-none"
              />

              <select
                value={extraFilters.minArea}
                onChange={(e) =>
                  onChangeExtraFilters({ ...extraFilters, minArea: e.target.value })
                }
                aria-label="ขนาดพื้นที่ขั้นต่ำ"
                className="w-32 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:border-slate-400 focus:border-teal-600 focus:outline-none"
              >
                <option value="all">ทุกขนาดพื้นที่</option>
                <option value="25">25+ ตร.ม.</option>
                <option value="35">35+ ตร.ม.</option>
                <option value="50">50+ ตร.ม.</option>
                <option value="70">70+ ตร.ม.</option>
              </select>

              <select
                value={extraFilters.floorRange}
                onChange={(e) =>
                  onChangeExtraFilters({ ...extraFilters, floorRange: e.target.value })
                }
                aria-label="ระดับชั้น"
                className="w-28 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:border-slate-400 focus:border-teal-600 focus:outline-none"
              >
                <option value="all">ทุกระดับชั้น</option>
                <option value="low">ชั้น 1–10</option>
                <option value="mid">ชั้น 11–20</option>
                <option value="high">ชั้นสูง 21+</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onSaveAlert}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-teal-200 px-3 py-1.5 text-xs font-bold text-teal-700 hover:bg-teal-50 cursor-pointer"
              >
                <BellPlus className="h-3.5 w-3.5" />
                แจ้งเตือน
              </button>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={onReset}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  ล้าง
                </button>
              )}

              <span className="ml-1 text-xs font-semibold text-slate-400">
                ({resultCount})
              </span>
            </div>
          </div>

          {/* Row 2: Separate Bottom Row for Multi-Select Criteria Chips */}
          <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2.5">
            <span className="mr-1 text-[11px] font-bold text-slate-500">
              เกณฑ์เพิ่มเติม (เลือกได้มากกว่า 1):
            </span>

            <button
              type="button"
              onClick={onClearTags}
              className={`min-h-[36px] rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                selectedTags.length === 0
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-slate-300 bg-white text-slate-800 hover:border-slate-400 hover:bg-slate-50'
              }`}
            >
              ทั้งหมด
            </button>

            {LIFESTYLE_CHIPS.map((chip) => {
              const isSelected = selectedTags.includes(chip.id);
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => onToggleTag(chip.id)}
                  className={`inline-flex min-h-[36px] items-center gap-1 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    isSelected
                      ? 'border-teal-600 bg-teal-600 text-white shadow-xs'
                      : 'border-slate-300 bg-white text-slate-800 hover:border-slate-400 hover:bg-slate-50'
                  }`}
                >
                  {isSelected && <Check className="h-3 w-3" />}
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
