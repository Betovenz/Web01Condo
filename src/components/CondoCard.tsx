import { contentLanguage, useT } from '../i18n/language';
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
  Rocket,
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
  onBoostListing?: (listing: CondoListing) => void;
  onEditListing?: (listing: CondoListing) => void;
  onChangeListingStatus?: (listing: CondoListing) => void;
  onSelect?: (listing: CondoListing) => void;
  emphasizeTitle?: boolean;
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
  onBoostListing,
  onEditListing,
  onChangeListingStatus,
  onSelect,
  emphasizeTitle = false,
  isHighlighted = false,
  onHover,
}: CondoCardProps) {
  const t = useT();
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
      onClick={onSelect ? (event) => {
        event.currentTarget.querySelector<HTMLElement>('.condo-card-title button')?.focus({ preventScroll: true });
        onSelect(listing);
      } : undefined}
      onMouseEnter={() => onHover?.(listing.id)}
      onMouseLeave={() => onHover?.(null)}
      className={`group min-w-0 flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm hover:shadow-lg motion-safe:transition-[translate,box-shadow,border-color] motion-safe:duration-200 motion-safe:hover:-translate-y-0.5 ${onSelect ? 'cursor-pointer' : ''} ${
        isSpotlight
          ? 'border-brand-400 ring-2 ring-brand-100'
          : isHighlighted
            ? 'border-brand-500 ring-2 ring-brand-200'
            : 'border-slate-300/90 hover:border-brand-400'
      }`}
    >
      {/* Image */}
      <div className="condo-card-photo relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <img
          src={images[imgIdx]}
          alt={listing.title}
          loading="lazy"
          className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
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
              aria-label={t("รูปก่อนหน้า")}
              className="condo-card-photo-arrow absolute left-2 top-1/2 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-slate-900/65 text-white backdrop-blur-xs transition hover:bg-slate-900/80 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setImgIdx((prev) => (prev + 1) % images.length);
              }}
              aria-label={t("รูปถัดไป")}
              className="condo-card-photo-arrow absolute right-2 top-1/2 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-slate-900/65 text-white backdrop-blur-xs transition hover:bg-slate-900/80 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <span className="absolute bottom-2.5 right-2.5 rounded-md bg-slate-900/70 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
              {imgIdx + 1}/{images.length}
            </span>
          </>
        )}

        {/* Top Overlay Bar: Badges (left) + Action Buttons (right) */}
        <div className="condo-card-photo-topbar absolute inset-x-2.5 top-2.5 z-10 flex items-center justify-between gap-1.5">
          {/* Top Badges */}
          <div className="condo-card-photo-badges flex min-w-0 flex-wrap items-center gap-1.5">
            <span
              className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-bold shadow-sm ${
                isSale ? 'bg-amber-500 text-white' : 'bg-emerald-600 text-white'
              }`}
            >
              {isSale ? t("ขาย") : t("ให้เช่า")}
            </span>

            {isSpotlight && (
              <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-linear-to-r from-brand-700 to-brand-900 px-2.5 py-1 text-xs font-bold text-white shadow-sm">
                <Sparkles aria-hidden="true" className="h-3 w-3 shrink-0" />
                Spotlight
              </span>
            )}

            {isHot && (
              <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-bold text-white shadow-sm">
                <Flame aria-hidden="true" className="h-3 w-3 shrink-0" />
                HOT
              </span>
            )}

            {isClosed && (
              <span className="whitespace-nowrap rounded-lg bg-slate-900/85 px-2.5 py-1 text-xs font-semibold text-white">
                {isSale ? t("ขายแล้ว") : t("ปล่อยเช่าแล้ว")}
              </span>
            )}
          </div>

          {/* Top-Right Floating Watermark Action Buttons (Share, Quick Chat, Compare, Favorite) */}
          <div className="condo-card-photo-actions flex shrink-0 items-center gap-1.5">
          {onShare && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onShare(listing);
              }}
              title={t("แชร์ลิงก์คอนโดนี้")}
              aria-label={t("แชร์ลิงก์")}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/50 text-white backdrop-blur-md transition-all hover:bg-brand-600 cursor-pointer"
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
              title={t("แชทด่วนกับผู้ลงประกาศ")}
              aria-label={t("แชทด่วน")}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/50 text-white backdrop-blur-md transition-all hover:bg-brand-600 cursor-pointer"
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
              title={isCompared ? t("นำออกจากการเปรียบเทียบ") : t("เพิ่มเข้าตารางเปรียบเทียบ (สูงสุด 3)")}
              aria-label={t("เปรียบเทียบ")}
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
            title={isFavorite ? t("ลบออกจากรายการโปรด") : t("บันทึกเป็นรายการโปรด")}
            aria-label={isFavorite ? t("ลบออกจากรายการโปรด") : t("บันทึกเป็นรายการโปรด")}
            className={`flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition-all cursor-pointer ${
              isFavorite
                ? 'bg-rose-500 text-white shadow-md'
                : 'bg-slate-900/50 text-white hover:bg-rose-500'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
          </div>
        </div>

        {/* Bottom station pill */}
        {listing.nearStation && listing.nearStation !== '-' && (
          <div className="condo-card-station absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-lg bg-slate-900/80 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
            <Train className="h-3.5 w-3.5 shrink-0 text-brand-300" />
            <span className="max-w-[210px] truncate">
              {listing.nearStation}
              {listing.transitDistanceMeters ? t(" ({v0} ม.)", { v0: listing.transitDistanceMeters }) : ''}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex min-w-0 flex-1 flex-col p-3 sm:p-4">
        <div className="condo-card-pricing flex items-baseline justify-between gap-2">
          <p className="condo-card-price text-lg font-bold text-brand-700">
            {formatPrice(listing.price, listing.type)}
          </p>
          {isSale && pricePerSqm > 0 && (
            <span className="text-xs font-medium text-slate-600">
              {t("฿")}{new Intl.NumberFormat('th-TH').format(pricePerSqm)}{t("/ตร.ม.")}
            </span>
          )}
        </div>

        <h3 lang={contentLanguage(listing.title)} className={`condo-card-title mt-2 text-base leading-snug text-slate-900 group-hover:text-brand-700 ${emphasizeTitle ? 'font-bold' : 'line-clamp-2 font-medium'}`}>
          {emphasizeTitle && onSelect ? (
            <button
              type="button"
              className="cursor-pointer rounded-sm text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
              onClick={(event) => {
                event.stopPropagation();
                onSelect(listing);
              }}
            >
              {listing.title}
            </button>
          ) : listing.title}
        </h3>

        {/* Market / Yield & Owner badges */}
        <div className="condo-card-badges mt-2 flex flex-wrap items-center gap-1.5">
          {listing.isOwnerPost && (
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              <UserCheck className="h-3 w-3" />
              {t("เจ้าของปล่อยเอง")}
            </span>
          )}
          {listing.isVerified && (
            <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
              <BadgeCheck className="h-3 w-3" />
              {t("ยืนยันตัวตน")}
            </span>
          )}
          {listing.marketDiffPercent && listing.marketDiffPercent < 0 && (
            <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
              <TrendingDown className="h-3 w-3" />
              {t("ต่ำกว่าตลาด ")}{Math.abs(listing.marketDiffPercent)}%
            </span>
          )}
          {listing.rentalYield && (
            <span className="rounded-md bg-purple-50 px-2 py-0.5 text-[11px] font-semibold text-purple-700">
              Yield {listing.rentalYield.toFixed(1)}%
            </span>
          )}
        </div>

        <div className="condo-card-project mt-1.5 flex items-center justify-between gap-2 text-xs font-medium text-slate-500">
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
          <div className="condo-card-specs grid grid-cols-4 gap-2 border-t border-slate-100 pt-2.5 text-xs text-slate-600">
            <div className="flex items-center gap-1" title={t("ห้องนอน")}>
              <BedDouble className="h-3.5 w-3.5 text-slate-400" />
              <span className="truncate">{formatBedrooms(listing.bedrooms)}</span>
            </div>
            <div className="flex items-center gap-1" title={t("ห้องน้ำ")}>
              <Bath className="h-3.5 w-3.5 text-slate-400" />
              <span>{listing.bathrooms}{t(" น้ำ")}</span>
            </div>
            <div className="flex items-center gap-1" title={t("พื้นที่ใช้สอย")}>
              <Maximize2 className="h-3.5 w-3.5 text-slate-400" />
              <span>{listing.areaSqm}{t(" ตร.ม.")}</span>
            </div>
            <div className="flex items-center gap-1" title={t("ชั้น")}>
              <Layers className="h-3.5 w-3.5 text-slate-400" />
              <span>{t("ชั้น ")}{listing.floor}</span>
            </div>
          </div>

          <div className="condo-card-meta mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {t("อัปเดต ")}{formatRelativeTime(listing.updatedAt)}
            </span>
            <span className="font-medium text-brand-600">{t("รองรับชำระผ่านตัวกลาง")}</span>
          </div>

          {onEditListing && (
            <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-2.5">
              <button type="button" className="min-h-10 rounded-lg border border-brand-300 px-3 text-sm font-semibold text-brand-900 hover:bg-brand-50" onClick={(event) => {
                event.stopPropagation();
                onEditListing(listing);
              }}>{t("แก้ไขประกาศ")}</button>
              {onChangeListingStatus && <button type="button" className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50" onClick={(event) => {
                event.stopPropagation();
                onChangeListingStatus(listing);
              }}>{isClosed ? t("เปิดประกาศอีกครั้ง") : t("ปิดประกาศ")}</button>}
            </div>
          )}

          {onBoostListing && (
            <div className="mt-3 border-t border-slate-100 pt-2.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onBoostListing(listing);
                }}
                className={`flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition cursor-pointer ${
                  listing.boostTier
                    ? 'border border-brand-300 bg-brand-50 text-brand-800 hover:bg-brand-100'
                    : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm hover:from-amber-600 hover:to-orange-600'
                }`}
              >
                {listing.boostTier ? (
                  <>
                    <Sparkles className="h-3.5 w-3.5 text-brand-600" />
                    {t("กำลังยิงแอด ")}{listing.boostTier.toUpperCase()}{t(" · ดูสถิติ / ต่ออายุ")}
                  </>
                ) : (
                  <>
                    <Rocket className="h-3.5 w-3.5" />
                    {t("ยิงแอดดันประกาศ (Boost Ads)")}
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
