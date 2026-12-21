import type { CondoListing, ListingType } from '../types/condo';
import { getUiLang, translate } from '../i18n/language';

export function formatPrice(price: number, type: ListingType): string {
  const formatted = new Intl.NumberFormat('th-TH').format(price);
  return type === 'rent' ? `฿${formatted} ${translate(getUiLang(), '/ เดือน')}` : `฿${formatted}`;
}

export function formatBaht(amount: number): string {
  return `฿${new Intl.NumberFormat('th-TH').format(Math.round(amount))}`;
}

export function formatBedrooms(bedrooms: number): string {
  if (getUiLang() === 'en') {
    if (bedrooms === 0) return 'Studio';
    return `${bedrooms} ${bedrooms === 1 ? 'bedroom' : 'bedrooms'}`;
  }
  if (bedrooms === 0) return 'สตูดิโอ';
  return `${bedrooms} ห้องนอน`;
}

export function formatThaiDate(isoString: string): string {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat(getUiLang() === 'en' ? 'en-GB' : 'th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatRelativeTime(isoString: string): string {
  const diffMs = Date.now() - new Date(isoString).getTime();
  const diffHours = Math.max(1, Math.floor(diffMs / (1000 * 60 * 60)));
  if (getUiLang() === 'en') {
    const time = new Intl.RelativeTimeFormat('en', { style: 'short' });
    return diffHours < 24 ? time.format(-diffHours, 'hour') : time.format(-Math.floor(diffHours / 24), 'day');
  }
  if (diffHours < 24) return `${diffHours} ชม. ที่แล้ว`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} วันที่แล้ว`;
}

const ZONE_COORDS: Record<string, { lat: number; lng: number }> = {
  'สุขุมวิท / อโศก / พร้อมพงษ์': { lat: 13.7367, lng: 100.5608 },
  'ทองหล่อ / เอกมัย': { lat: 13.7248, lng: 100.5835 },
  'สาทร / สีลม': { lat: 13.7224, lng: 100.5292 },
  'พระราม 9 / รัชดา': { lat: 13.758, lng: 100.5653 },
  'อารีย์ / พหลโยธิน': { lat: 13.7796, lng: 100.5447 },
  'อ่อนนุช / พระโขนง': { lat: 13.7064, lng: 100.6009 },
  'ปทุมวัน / สยาม / ชิดลม': { lat: 13.744, lng: 100.5398 },
  'ลาดพร้าว / จตุจักร': { lat: 13.8161, lng: 100.5612 },
  'ธนบุรี / ริมแม่น้ำเจ้าพระยา': { lat: 13.7209, lng: 100.5023 },
};

export function enrichListingMeta(listing: CondoListing, index = 0): CondoListing {
  const baseCoord = ZONE_COORDS[listing.zone] ?? { lat: 13.745, lng: 100.55 };
  const jitterLat = ((index % 5) - 2) * 0.0045;
  const jitterLng = (((index * 3) % 5) - 2) * 0.0055;
  const isOwner =
    listing.isOwnerPost ??
    (listing.contact.name.includes('เจ้าของ') || index % 2 === 0);

  return {
    ...listing,
    isOwnerPost: isOwner,
    isVerified: listing.isVerified ?? true,
    boostTier:
      listing.boostTier !== undefined
        ? listing.boostTier
        : index === 0
          ? 'spotlight'
          : index === 1
            ? 'hot'
            : null,
    viewsCount: listing.viewsCount ?? 1240 + index * 680,
    transitDistanceMeters: listing.transitDistanceMeters ?? 120 + index * 110,
    marketDiffPercent: listing.marketDiffPercent ?? (index % 2 === 0 ? -8 : -4),
    rentalYield:
      listing.rentalYield ?? (listing.type === 'sale' ? 4.8 + (index % 3) * 0.6 : undefined),
    lat: listing.lat ?? baseCoord.lat + jitterLat,
    lng: listing.lng ?? baseCoord.lng + jitterLng,
  };
}

const OWNER_TOKEN_KEY = 'condohub_owner_token';
const FAVORITES_KEY = 'condohub_favorites';

export function getOwnerToken(): string {
  let token = localStorage.getItem(OWNER_TOKEN_KEY);
  if (!token) {
    token = `owner-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(OWNER_TOKEN_KEY, token);
  }
  return token;
}

export function getSavedFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function saveFavorites(ids: string[]): void {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
}
