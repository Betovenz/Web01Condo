import type { ReactNode } from 'react';
import type { ListingFilters } from '../api/condoApi';
import type { LifestyleTag } from '../components/FilterBar';

export const QUICK_SHORTCUTS: {
  id: string;
  label: string;
  sub: string;
  svg: ReactNode;
  patch?: Partial<ListingFilters>;
  tag?: LifestyleTag;
}[] = [
  {
    id: 'transit',
    label: 'ใกล้ BTS / MRT',
    sub: '< 350 ม.',
    tag: 'transit',
    svg: (
      <svg viewBox="0 0 48 48" className="h-9 w-9">
        <rect x="11" y="8" width="26" height="24" rx="6" fill="#0D9488" />
        <rect x="15" y="13" width="18" height="9" rx="2" fill="#CCFBF1" />
        <circle cx="17" cy="27" r="2" fill="#FDE047" />
        <circle cx="31" cy="27" r="2" fill="#FDE047" />
        <path d="M16 32L12 40M32 32L36 40M14 37H34" stroke="#0F766E" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'rent',
    label: 'เช่าไม่เกิน 15,000',
    sub: 'พร้อมอยู่',
    patch: { type: 'rent', maxPrice: '15000' },
    svg: (
      <svg viewBox="0 0 48 48" className="h-9 w-9">
        <circle cx="18" cy="22" r="9" fill="#10B981" />
        <circle cx="18" cy="22" r="4" fill="#ECFDF5" />
        <path d="M26 22H40V28H35V25H31V28H26" fill="#F59E0B" />
      </svg>
    ),
  },
  {
    id: 'buy',
    label: 'ซื้อไม่เกิน 3.5 ล้าน',
    sub: 'คุ้มค่า',
    patch: { type: 'sale', maxPrice: '3500000' },
    svg: (
      <svg viewBox="0 0 48 48" className="h-9 w-9">
        <rect x="10" y="12" width="16" height="28" rx="2" fill="#0284C7" />
        <rect x="26" y="18" width="12" height="22" rx="2" fill="#F59E0B" />
        <rect x="14" y="16" width="3" height="3" fill="#E0F2FE" />
        <rect x="19" y="16" width="3" height="3" fill="#E0F2FE" />
        <rect x="14" y="22" width="3" height="3" fill="#E0F2FE" />
        <rect x="19" y="22" width="3" height="3" fill="#E0F2FE" />
        <rect x="14" y="28" width="3" height="3" fill="#E0F2FE" />
        <rect x="19" y="28" width="3" height="3" fill="#E0F2FE" />
        <rect x="30" y="22" width="4" height="4" fill="#FEF3C7" />
        <rect x="30" y="29" width="4" height="4" fill="#FEF3C7" />
      </svg>
    ),
  },
  {
    id: 'owner',
    label: 'เจ้าของปล่อยเอง',
    sub: '',
    tag: 'owner',
    svg: (
      <svg viewBox="0 0 48 48" className="h-9 w-9">
        <circle cx="21" cy="17" r="7" fill="#0EA5E9" />
        <path d="M9 38C9 31 14 27 21 27C28 27 33 31 33 38" fill="#38BDF8" />
        <circle cx="35" cy="31" r="7" fill="#10B981" />
        <path d="M32 31L34.2 33.2L38.5 29" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    ),
  },
  {
    id: 'pet',
    label: 'เลี้ยงสัตว์ได้',
    sub: '',
    tag: 'pet',
    svg: (
      <svg viewBox="0 0 48 48" className="h-9 w-9">
        <ellipse cx="24" cy="30" rx="9" ry="7" fill="#F43F5E" />
        <circle cx="14" cy="19" r="3.5" fill="#FB7185" />
        <circle cx="21" cy="15" r="3.5" fill="#FB7185" />
        <circle cx="27" cy="15" r="3.5" fill="#FB7185" />
        <circle cx="34" cy="19" r="3.5" fill="#FB7185" />
      </svg>
    ),
  },
  {
    id: 'ev',
    label: 'จุดชาร์จรถไฟฟ้า',
    sub: 'จุดชาร์จรถ',
    tag: 'ev',
    svg: (
      <svg viewBox="0 0 48 48" className="h-9 w-9">
        <rect x="12" y="10" width="18" height="28" rx="3" fill="#16A34A" />
        <path d="M22 16L17 24H21L19 31L26 22H22L24 16Z" fill="#FACC15" />
        <path d="M30 18H34C36 18 37 19.5 37 21.5V30C37 32 35 33 33 33" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </svg>
    ),
  },
  {
    id: 'kitchen',
    label: 'ครัวปิด',
    sub: 'ทำอาหารได้',
    tag: 'closed_kitchen',
    svg: (
      <svg viewBox="0 0 48 48" className="h-9 w-9">
        <path d="M10 30H38L34 38H14L10 30Z" fill="#EA580C" />
        <rect x="15" y="18" width="18" height="10" rx="3" fill="#FDBA74" />
        <path d="M19 14C19 12 21 11 21 9M24 14C24 12 26 11 26 9M29 14C29 12 31 11 31 9" stroke="#F97316" strokeWidth="2" strokeLinecap="round" fill="none" />
      </svg>
    ),
  },
  {
    id: 'luxury',
    label: 'คอนโดหรู',
    sub: 'ย่านธุรกิจ',
    patch: { minPrice: '25000' },
    svg: (
      <svg viewBox="0 0 48 48" className="h-9 w-9">
        <path d="M9 34L12 16L20 23L24 13L28 23L36 16L39 34H9Z" fill="#8B5CF6" />
        <rect x="10" y="34" width="28" height="4" rx="2" fill="#F59E0B" />
        <circle cx="24" cy="12" r="2.5" fill="#FACC15" />
      </svg>
    ),
  },
  {
    id: 'river',
    label: 'วิวแม่น้ำ',
    sub: '',
    patch: { zone: 'ธนบุรี / ริมแม่น้ำเจ้าพระยา' },
    svg: (
      <svg viewBox="0 0 48 48" className="h-9 w-9">
        <rect x="16" y="10" width="16" height="22" rx="3" fill="#0891B2" />
        <rect x="20" y="14" width="8" height="4" rx="1" fill="#CFFAFE" />
        <rect x="20" y="21" width="8" height="4" rx="1" fill="#CFFAFE" />
        <path d="M8 35C12 32 16 38 20 35C24 32 28 38 32 35C36 32 38 35 40 35" stroke="#06B6D4" strokeWidth="3" strokeLinecap="round" fill="none" />
      </svg>
    ),
  },
  {
    id: 'yield',
    label: 'ผลตอบแทนเช่าสูง',
    sub: '4.8% - 6.2%',
    patch: { zone: 'พระราม 9 / รัชดา' },
    svg: (
      <svg viewBox="0 0 48 48" className="h-9 w-9">
        <rect x="11" y="26" width="6" height="12" rx="1.5" fill="#10B981" />
        <rect x="21" y="20" width="6" height="18" rx="1.5" fill="#0D9488" />
        <rect x="31" y="12" width="6" height="26" rx="1.5" fill="#F59E0B" />
        <path d="M12 18L22 13L34 8" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </svg>
    ),
  },
  {
    id: 'studio',
    label: 'ห้องสตูดิโอ',
    sub: '22 - 28 ตร.ม.',
    patch: { bedrooms: '0' },
    svg: (
      <svg viewBox="0 0 48 48" className="h-9 w-9">
        <rect x="10" y="22" width="28" height="13" rx="3" fill="#6366F1" />
        <rect x="13" y="16" width="10" height="7" rx="2" fill="#C7D2FE" />
        <rect x="25" y="16" width="10" height="7" rx="2" fill="#C7D2FE" />
        <path d="M12 35V38M36 35V38" stroke="#4338CA" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'one-bedroom',
    label: '1 ห้องนอน',
    sub: 'อยู่คนเดียว/คู่',
    patch: { bedrooms: '1' },
    svg: (
      <svg viewBox="0 0 48 48" className="h-9 w-9">
        <path d="M9 22L24 11L39 22V38H9V22Z" fill="#3B82F6" />
        <rect x="19" y="25" width="10" height="13" rx="1.5" fill="#DBEAFE" />
        <circle cx="26.5" cy="31.5" r="1.2" fill="#1D4ED8" />
      </svg>
    ),
  },
  {
    id: 'family',
    label: '2+ ห้องนอน',
    sub: 'ห้องครอบครัว',
    patch: { bedrooms: '2' },
    svg: (
      <svg viewBox="0 0 48 48" className="h-9 w-9">
        <rect x="9" y="16" width="14" height="22" rx="2" fill="#0D9488" />
        <rect x="25" y="12" width="14" height="26" rx="2" fill="#14B8A6" />
        <rect x="13" y="21" width="6" height="5" rx="1" fill="#CCFBF1" />
        <rect x="29" y="18" width="6" height="5" rx="1" fill="#CCFBF1" />
        <rect x="29" y="26" width="6" height="5" rx="1" fill="#CCFBF1" />
      </svg>
    ),
  },
  {
    id: 'pool',
    label: 'สระว่ายน้ำ',
    sub: 'วิวสระว่ายน้ำ',
    tag: 'pool',
    svg: (
      <svg viewBox="0 0 48 48" className="h-9 w-9">
        <rect x="10" y="14" width="28" height="15" rx="4" fill="#0EA5E9" />
        <path d="M16 14V11C16 9.5 17.5 8.5 19 8.5M32 14V11C32 9.5 33.5 8.5 35 8.5" stroke="#0284C7" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <path d="M9 34C13 31 17 37 21 34C25 31 29 37 33 34C37 31 39 34 40 34" stroke="#38BDF8" strokeWidth="2.8" strokeLinecap="round" fill="none" />
      </svg>
    ),
  },
  {
    id: 'coworking',
    label: 'พื้นที่ทำงานร่วมกัน',
    sub: 'ทำงานจากคอนโด',
    tag: 'coworking',
    svg: (
      <svg viewBox="0 0 48 48" className="h-9 w-9">
        <rect x="11" y="13" width="26" height="16" rx="2.5" fill="#F59E0B" />
        <rect x="14" y="16" width="20" height="10" rx="1" fill="#FEF3C7" />
        <path d="M8 33H40L37 37H11L8 33Z" fill="#D97706" />
      </svg>
    ),
  },
  {
    id: 'garden',
    label: 'สวนลอยฟ้า',
    sub: 'พื้นที่สีเขียว',
    tag: 'sky_garden',
    svg: (
      <svg viewBox="0 0 48 48" className="h-9 w-9">
        <circle cx="24" cy="18" r="9" fill="#10B981" />
        <circle cx="17" cy="22" r="6" fill="#34D399" />
        <circle cx="31" cy="22" r="6" fill="#059669" />
        <rect x="22.5" y="25" width="3" height="12" rx="1.5" fill="#92400E" />
      </svg>
    ),
  },
];
