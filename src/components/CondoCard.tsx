import {
  BadgeCheck,
  Bath,
  BedDouble,
  Building,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Flame,
  Heart,
  Layers,
  Maximize2,
  MessageCircle,
  Scale,
  Share2,
  Sparkles,
  Train,
  TrendingDown,
  UserCheck,
} from 'lucide-react';
import { useState } from 'react';
import type { CondoListing } from '../types/condo';
import { formatBedrooms, formatPrice, formatRelativeTime } from '../utils/format';

interface CondoCardProps {
  listing: CondoListing;
  isFavorite: boolean;
  isCompared?: boolean;
  onToggleFavorite: (id: string) => void;
  onToggleCompare?: (listing: CondoListing) => void;
  onShare?: (listing: CondoListing) => void;
  onQuickChat?: (listing: CondoListing) => void;
  onSelect: (listing: CondoListing) => void;
  isHighlighted?: boolean;
  onHover?: (id: string | null) => void;
}

export function CondoCard({
  listing,
  isFavorite,
  isCompared = false,
  onToggleFavorite,
  onToggleCompare,
  onShare,
  onQuickChat,
  onSelect,
  isHighlighted = false,
  onHover,
}: CondoCardProps) {
  const [imgIdx, setImgIdx] = useState(0);
  const images = listing.images.length > 0 ? listing.images : [''];
  const isSale = listing.type === 'sale';
  const isClosed = listing.status === 'closed';
  const isSpotlight = listing.boostTier === 'spotlight';
  const isHot = listing.boostTier === 'hot';
  const pricePerSqm =
    listing.areaSqm > 0 ? Math.round(listing.price / listing.areaSqm) : 0;

  return (
    <article
      onClick={() => onSelect(listing)}
      onMouseEnter={() => onHover?.(listing.id)}
      onMouseLeave={() => onHover?.(null)}
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg cursor-pointer ${
        isSpotlight
          ? 'border-teal-400 ring-2 ring-teal-100'
          : isHighlighted
            ? 'border-teal-500 ring-2 ring-teal-200'
            : 'border-slate-300/90 hover:border-teal-400'
      }`}
    >
      {/* Image */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <img
          src={images[imgIdx]}
          alt={listing.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {/* Looping Left / Right Carousel Arrows */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setImgIdx((prev) => (prev - 1 + images.length) % images.length);
              }}
              aria-label="รูปก่อนหน้า"
              className="absolute left-2 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-slate-900/55 text-white backdrop-blur-xs transition hover:bg-slate-900/80 sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setImgIdx((prev) => (prev + 1) % images.length);
              }}
              aria-label="รูปถัดไป"
              className="absolute right-2 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-slate-900/55 text-white backdrop-blur-xs transition hover:bg-slate-900/80 sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <span className="absolute bottom-2.5 right-2.5 rounded-md bg-slate-900/70 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
              {imgIdx + 1}/{images.length}
            </span>
          </>
        )}

        {/* Top Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5 pr-12">
          <span
            className={`rounded-lg px-2.5 py-1 text-xs font-bold shadow-sm ${
              isSale ? 'bg-amber-500 text-white' : 'bg-emerald-600 text-white'
            }`}
          >
            {isSale ? 'ขาย' : 'ให้เช่า'}
          </span>

          {isSpotlight && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-teal-700 to-emerald-700 px-2.5 py-1 text-xs font-bold text-white shadow-sm">
              <Sparkles className="h-3 w-3" />
              Spotlight
            </span>
          )}

          {isHot && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-bold text-white shadow-sm">
              <Flame className="h-3 w-3" />
              HOT
            </span>
          )}

          {isClosed && (
            <span className="rounded-lg bg-slate-900/85 px-2.5 py-1 text-xs font-semibold text-white">
              {isSale ? 'ขายแล้ว' : 'ปล่อยเช่าแล้ว'}
            </span>
          )}
        </div>

        {/* Top-Right Floating Watermark Action Buttons (Share, Quick Chat, Compare, Favorite) */}
        <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5">
          {onShare && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onShare(listing);
              }}
              title="แชร์ลิงก์คอนโดนี้"
              aria-label="แชร์ลิงก์"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/50 text-white backdrop-blur-md transition-all hover:bg-teal-600 cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5" />
            </button>
          )}

          {onQuickChat && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onQuickChat(listing);
              }}
              title="แชทด่วนกับผู้ลงประกาศ"
              aria-label="แชทด่วน"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/50 text-white backdrop-blur-md transition-all hover:bg-teal-600 cursor-pointer"
            >
              <MessageCircle className="h-3.5 w-3.5" />
            </button>
          )}

          {onToggleCompare && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleCompare(listing);
              }}
              title={isCompared ? 'นำออกจากการเปรียบเทียบ' : 'เพิ่มเข้าตารางเปรียบเทียบ (สูงสุด 3)'}
              aria-label="เปรียบเทียบ"
              className={`flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition-all cursor-pointer ${
                isCompared
                  ? 'bg-amber-500 text-white shadow-md'
                  : 'bg-slate-900/50 text-white hover:bg-amber-500'
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(listing.id);
            }}
            title={isFavorite ? 'ลบออกจากรายการโปรด' : 'บันทึกเป็นรายการโปรด'}
            aria-label={isFavorite ? 'ลบออกจากรายการโปรด' : 'บันทึกเป็นรายการโปรด'}
            className={`flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition-all cursor-pointer ${
              isFavorite
                ? 'bg-rose-500 text-white shadow-md'
                : 'bg-slate-900/50 text-white hover:bg-rose-500'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Bottom station pill */}
        {listing.nearStation && listing.nearStation !== '-' && (
          <div className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-lg bg-slate-900/80 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
            <Train className="h-3.5 w-3.5 text-teal-300" />
            <span className="max-w-[210px] truncate">
              {listing.nearStation}
              {listing.transitDistanceMeters ? ` (${listing.transitDistanceMeters} ม.)` : ''}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-lg font-bold text-teal-700">
            {formatPrice(listing.price, listing.type)}
          </p>
          {isSale && pricePerSqm > 0 && (
            <span className="text-xs font-medium text-slate-400">
              ฿{new Intl.NumberFormat('th-TH').format(pricePerSqm)}/ตร.ม.
            </span>
          )}
        </div>

        {/* Market / Yield & Owner badges */}
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          {listing.isOwnerPost && (
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              <UserCheck className="h-3 w-3" />
              เจ้าของปล่อยเอง
            </span>
          )}
          {listing.isVerified && (
            <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
              <BadgeCheck className="h-3 w-3" />
              ยืนยันตัวตน
            </span>
          )}
          {listing.marketDiffPercent && listing.marketDiffPercent < 0 && (
            <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
              <TrendingDown className="h-3 w-3" />
              ต่ำกว่าตลาด {Math.abs(listing.marketDiffPercent)}%
            </span>
          )}
          {listing.rentalYield && (
            <span className="rounded-md bg-purple-50 px-2 py-0.5 text-[11px] font-semibold text-purple-700">
              Yield {listing.rentalYield.toFixed(1)}%
            </span>
          )}
        </div>

        <h3 className="mt-2 line-clamp-2 text-base font-medium leading-snug text-slate-900 group-hover:text-teal-700">
          {listing.title}
        </h3>

        <div className="mt-1.5 flex items-center justify-between gap-2 text-xs font-medium text-slate-500">
          <div className="flex min-w-0 items-center gap-1.5">
            <Building className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">{listing.projectName}</span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-slate-400">
            <Eye className="h-3 w-3" />
            {listing.viewsCount ? listing.viewsCount.toLocaleString() : '1,240'}
          </span>
        </div>

        {/* Specs Row */}
        <div className="mt-auto pt-3">
          <div className="grid grid-cols-4 gap-2 border-t border-slate-100 pt-2.5 text-xs text-slate-600">
            <div className="flex items-center gap-1" title="ห้องนอน">
              <BedDouble className="h-3.5 w-3.5 text-slate-400" />
              <span className="truncate">{formatBedrooms(listing.bedrooms)}</span>
            </div>
            <div className="flex items-center gap-1" title="ห้องน้ำ">
              <Bath className="h-3.5 w-3.5 text-slate-400" />
              <span>{listing.bathrooms} น้ำ</span>
            </div>
            <div className="flex items-center gap-1" title="พื้นที่ใช้สอย">
              <Maximize2 className="h-3.5 w-3.5 text-slate-400" />
              <span>{listing.areaSqm} ตร.ม.</span>
            </div>
            <div className="flex items-center gap-1" title="ชั้น">
              <Layers className="h-3.5 w-3.5 text-slate-400" />
              <span>ชั้น {listing.floor}</span>
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" />
              อัปเดต {formatRelativeTime(listing.updatedAt)}
            </span>
            <span className="font-medium text-teal-600">รองรับชำระผ่านตัวกลาง</span>
          </div>
        </div>
      </div>
    </article>
  );
}
