export type ListingType = 'sale' | 'rent';
export type ListingStatus = 'active' | 'closed';

export interface CondoContact {
  name: string;
  phone: string;
  lineId?: string;
}

export interface CondoListing {
  id: string;
  title: string;
  projectName: string;
  type: ListingType;
  status: ListingStatus;
  price: number;
  areaSqm: number;
  bedrooms: number; // 0 = Studio
  bathrooms: number;
  floor: number;
  zone: string;
  nearStation: string;
  address: string;
  description: string;
  amenities: string[];
  images: string[];
  contact: CondoContact;
  createdAt: string;
  updatedAt: string;
  ownerToken?: string;
  // Enriched marketplace fields
  isOwnerPost?: boolean;
  isVerified?: boolean;
  boostTier?: 'spotlight' | 'hot' | null;
  viewsCount?: number;
  transitDistanceMeters?: number;
  marketDiffPercent?: number;
  rentalYield?: number;
  lat?: number;
  lng?: number;
}

export interface CondoFormData {
  title: string;
  projectName: string;
  type: ListingType;
  price: number;
  areaSqm: number;
  bedrooms: number;
  bathrooms: number;
  floor: number;
  zone: string;
  nearStation: string;
  address: string;
  description: string;
  amenities: string[];
  images: string[];
  contact: CondoContact;
}

export const AMENITY_OPTIONS = [
  'สระว่ายน้ำ',
  'ฟิตเนส',
  'ที่จอดรถ',
  'รปภ. 24 ชม.',
  'ใกล้ BTS/MRT',
  'Co-working Space',
  'เครื่องซักผ้า',
  'เฟอร์นิเจอร์ครบ',
  'เครื่องใช้ไฟฟ้าครบ',
  'เลี้ยงสัตว์ได้',
  'EV Charger',
  'ครัวปิด',
  'ซาวน่า / สตีม',
  'สวนลอยฟ้า',
] as const;

export const ZONE_OPTIONS = [
  'สุขุมวิท / อโศก / พร้อมพงษ์',
  'ทองหล่อ / เอกมัย',
  'สาทร / สีลม',
  'พระราม 9 / รัชดา',
  'อารีย์ / พหลโยธิน',
  'อ่อนนุช / พระโขนง',
  'ปทุมวัน / สยาม / ชิดลม',
  'ลาดพร้าว / จตุจักร',
  'ธนบุรี / ริมแม่น้ำเจ้าพระยา',
  'อื่นๆ',
] as const;
