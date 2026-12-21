import { contentLanguage, useT } from '../i18n/language';
import {
  BadgeCheck,
  Bath,
  BedDouble,
  Building2,
  Calculator,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Edit3,
  Expand,
  FileText,
  Flame,
  HandCoins,
  Heart,
  Layers,
  MapPin,
  Maximize2,
  MessageCircle,
  MessageSquare,
  Phone,
  Power,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Train,
  UserCheck,
  X,
} from 'lucide-react';
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { CondoListing } from '../types/condo';
import { formatBaht, formatBedrooms, formatPrice, formatThaiDate } from '../utils/format';

interface CondoDetailModalProps {
  listing: CondoListing;
  isFavorite: boolean;
  isOwner: boolean;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  onEdit: (listing: CondoListing) => void;
  onToggleStatus: (listing: CondoListing) => void;
  onDelete: (id: string) => void;
  onStartChat: (listing: CondoListing, offerAmount?: number) => void;
  onBookEscrow: (listing: CondoListing, depositAmount: number) => void;
  onBoostListing: (listing: CondoListing) => void;
}

function ListingDialog({
  labelledBy,
  label,
  className,
  onDismiss,
  children,
}: {
  labelledBy?: string;
  label?: string;
  className: string;
  onDismiss: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const opener = document.activeElement;
    dialog.showModal();
    dialog.querySelector<HTMLElement>('[data-dialog-heading]')?.focus({ preventScroll: true });
    return () => {
      dialog.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      aria-label={label}
      className={className}
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onDismiss();
      }}
    >
      {children}
    </dialog>
  );
}

export function CondoDetailModal({
  listing,
  isFavorite,
  isOwner,
  onClose,
  onToggleFavorite,
  onEdit,
  onToggleStatus,
  onDelete,
  onStartChat,
  onBookEscrow,
  onBoostListing,
}: CondoDetailModalProps) {
  const t = useT();
  const [imageIndex, setImageIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const headingId = useId();
  const [copiedField, setCopiedField] = useState<'phone' | 'line' | null>(null);
  const [downPercent, setDownPercent] = useState(10);
  const [interestRate, setInterestRate] = useState(3.2);
  const [loanYears, setLoanYears] = useState(30);
  const [showContract, setShowContract] = useState(false);

  const images = listing.images.length > 0 ? listing.images : [''];
  const isSale = listing.type === 'sale';
  const isClosed = listing.status === 'closed';
  const suggestedDeposit = isSale ? 50000 : listing.price * 2;

  const principal = listing.price * (1 - downPercent / 100);
  const monthlyRate = interestRate / 100 / 12;
  const totalMonths = loanYears * 12;
  const monthlyInstallment =
    monthlyRate > 0
      ? (principal * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) /
        (Math.pow(1 + monthlyRate, totalMonths) - 1)
      : principal / totalMonths;

  const handleCopy = async (text: string, field: 'phone' | 'line') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <>
      <ListingDialog
        labelledBy={headingId}
        className="listing-detail-dialog listing-typography overflow-hidden rounded-2xl bg-white p-0 shadow-2xl sm:rounded-3xl"
        onDismiss={onClose}
      >
        <div
          className="flex max-h-[92dvh] min-w-0 flex-col overflow-hidden"
        >
          {/* Top Bar */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-100 px-4 py-3 sm:px-5">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span
                className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                  isSale ? 'bg-amber-500 text-white' : 'bg-emerald-600 text-white'
                }`}
              >
                {isSale ? t("ประกาศขาย") : t("ประกาศให้เช่า")}
              </span>
              {isClosed && (
                <span className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-semibold text-white">
                  {isSale ? t("ปิดการขายแล้ว") : t("ปล่อยเช่าแล้ว")}
                </span>
              )}
              <span className="hidden items-center gap-1 text-xs text-slate-400 sm:inline-flex">
                <Calendar className="h-3.5 w-3.5" />
                {t("ลงประกาศ ")}{formatThaiDate(listing.createdAt)}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleFavorite(listing.id)}
                aria-label={isFavorite ? t("นำออกจากรายการโปรด") : t("บันทึกเป็นรายการโปรด")}
                className={`flex min-h-[36px] items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  isFavorite
                    ? 'border-rose-200 bg-rose-50 text-rose-600'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
                <span className="hidden sm:inline">{isFavorite ? t("บันทึกแล้ว") : t("บันทึก")}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label={t("ปิดหน้าต่าง")}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition-colors hover:bg-slate-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-brand-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Scrollable Body (Style 3: Mosaic + Right Action Box) */}
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
            {/* Top Row: Compact Mosaic Gallery + Title & Quick Escrow CTA */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              {/* Right: Title + Verified Status + Primary CTAs */}
              <div className="flex min-w-0 flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 lg:col-span-5 lg:col-start-8 lg:row-start-1">
                <div>
                  <h2 id={headingId} tabIndex={-1} lang={contentLanguage(listing.title)} data-dialog-heading className="listing-copy font-bold text-slate-950 focus:outline-none">
                    {listing.title}
                  </h2>
                  <p className="listing-price mt-1 font-bold text-brand-800">
                    {formatPrice(listing.price, listing.type)}
                  </p>
                  {/* Verification & Owner Badges */}
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {listing.isVerified ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-800">
                        <BadgeCheck className="h-3.5 w-3.5 text-blue-600" />
                        {t("ร้าน/ผู้ลงประกาศยืนยันตัวตนแล้ว")}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                        <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                        {t("ยังไม่ยืนยันตัวตน")}
                      </span>
                    )}

                    {listing.isOwnerPost && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                        <UserCheck className="h-3 w-3" />
                        {t("เจ้าของปล่อยเอง")}
                      </span>
                    )}
                  </div>

                  <div className="listing-secondary mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-600 [&>span]:min-w-0 [&>span]:max-w-full [&_svg]:shrink-0">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                      <Building2 className="h-3.5 w-3.5 text-brand-600" />
                      {listing.projectName}
                    </span>
                    {listing.nearStation && listing.nearStation !== '-' && (
                      <span className="inline-flex items-center gap-1 text-brand-700">
                        <Train className="h-3.5 w-3.5" />
                        <span>{listing.nearStation}</span>
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {listing.zone}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onStartChat(listing)}
                    className="listing-secondary flex w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-3 py-2.5 font-bold text-white shadow-xs transition hover:bg-brand-800 cursor-pointer [&_svg]:shrink-0"
                  >
                    <MessageSquare className="h-4 w-4" />
                    {t("ทักแชทผู้ลงประกาศ")}
                  </button>
                  <button
                    type="button"
                    onClick={() => onBookEscrow(listing, suggestedDeposit)}
                    className="listing-secondary flex w-full items-center justify-center gap-2 rounded-xl border border-brand-700 bg-white px-3 py-2.5 font-semibold text-brand-800 transition hover:bg-brand-50 cursor-pointer [&_svg]:shrink-0"
                  >
                    <HandCoins className="h-4 w-4" />
                    {t("จองผ่านตัวกลาง (")}{formatBaht(suggestedDeposit)})
                  </button>
                </div>
              </div>

              {/* Left: Compact Mosaic (click any photo to expand) */}
              <div className="grid min-w-0 grid-cols-3 gap-2 lg:col-span-7 lg:col-start-1 lg:row-start-1">
                <button
                  type="button"
                  aria-label={t("ดูรูปทั้งหมด ({v0})", { v0: images.length })}
                  onClick={() => {
                    setImageIndex(0);
                    setIsLightboxOpen(true);
                  }}
                  className="relative col-span-2 h-48 overflow-hidden rounded-2xl bg-slate-100 cursor-pointer sm:h-60"
                >
                  <img
                    src={images[0]}
                    alt={listing.title}
                    className="h-full w-full object-cover transition duration-300 hover:scale-105"
                  />
                  <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-lg bg-slate-950/75 px-2.5 py-1 text-[11px] font-bold text-white">
                    <Expand className="h-3 w-3" />
                    {t("ดูรูปทั้งหมด (")}{images.length})
                  </span>
                </button>
                <div className="grid h-48 grid-rows-2 gap-2 sm:h-60">
                  {[1, 2].map((idx) => (
                    <button
                      type="button"
                      key={idx}
                      aria-label={images[idx] ? t("ขยายรูปที่ {v0}", { v0: idx + 1 }) : t("ดูรูปทั้งหมด")}
                      onClick={() => {
                        setImageIndex(images[idx] ? idx : 0);
                        setIsLightboxOpen(true);
                      }}
                      className="relative overflow-hidden rounded-xl bg-slate-100 cursor-pointer"
                    >
                      {images[idx] ? (
                        <>
                          <img
                            src={images[idx]}
                            alt=""
                            className="h-full w-full object-cover transition duration-300 hover:scale-105"
                          />
                          {idx === 2 && images.length > 3 && (
                            <div className="absolute inset-0 flex items-center justify-center bg-slate-950/50 text-xs font-bold text-white">
                              +{images.length - 3}{t(" รูป")}
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs font-medium text-slate-400">
                          {t("ดูรูปทั้งหมด (")}{images.length})
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Specs Grid */}
            <div className="listing-detail-specs grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                <div className="flex items-center gap-1 text-xs text-slate-500">
                  <BedDouble className="h-4 w-4 text-brand-600" />
                  <span>{t("ห้องนอน")}</span>
                </div>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  {formatBedrooms(listing.bedrooms)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                <div className="flex items-center gap-1 text-xs text-slate-500">
                  <Bath className="h-4 w-4 text-brand-600" />
                  <span>{t("ห้องน้ำ")}</span>
                </div>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  {listing.bathrooms}{t(" ห้อง")}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                <div className="flex items-center gap-1 text-xs text-slate-500">
                  <Maximize2 className="h-4 w-4 text-brand-600" />
                  <span>{t("พื้นที่ใช้สอย")}</span>
                </div>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  {listing.areaSqm}{t(" ตร.ม.")}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                <div className="flex items-center gap-1 text-xs text-slate-500">
                  <Layers className="h-4 w-4 text-brand-600" />
                  <span>{t("ชั้นที่")}</span>
                </div>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  {t("ชั้น ")}{listing.floor}
                </p>
              </div>
            </div>

            {/* Bottom 2-Column Details + Contact & Verify */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-7">
                <div>
                  <h3 className="listing-copy font-bold text-slate-900">{t("รายละเอียดเพิ่มเติม")}</h3>
                  <p lang={contentLanguage(listing.description ?? '')} className="listing-copy mt-1.5 whitespace-pre-line text-slate-600">
                    {listing.description || t("ไม่มีรายละเอียดเพิ่มเติม")}
                  </p>
                </div>

                {listing.amenities.length > 0 && (
                  <div>
                    <h3 className="listing-copy font-bold text-slate-900">{t("สิ่งอำนวยความสะดวก")}</h3>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {listing.amenities.map((amenity) => (
                        <span
                          key={amenity}
                          className="listing-secondary inline-flex items-center gap-1 rounded-lg border border-brand-100 bg-brand-50/70 px-2.5 py-1 font-medium text-brand-800 [&_svg]:shrink-0"
                        >
                          <Check className="h-3.5 w-3.5 text-brand-600" />
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Calculator */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                  <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                    <Calculator className="h-4 w-4 text-brand-600" />
                    {isSale ? t("คำนวณค่างวดผ่อนคอนโดเบื้องต้น") : t("สรุปค่าใช้จ่ายแรกเข้า (ระบบตัวกลาง)")}
                  </h3>

                  {isSale ? (
                    <div className="mt-3 space-y-3">
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500">
                            {t("ดาวน์ (")}{downPercent}%)
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={80}
                            value={downPercent}
                            onChange={(e) => setDownPercent(Number(e.target.value) || 0)}
                            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500">
                            {t("ดอกเบี้ย (%/ปี)")}
                          </label>
                          <input
                            type="number"
                            step="0.1"
                            min={1}
                            max={15}
                            value={interestRate}
                            onChange={(e) => setInterestRate(Number(e.target.value) || 3)}
                            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500">
                            {t("ผ่อน (ปี)")}
                          </label>
                          <input
                            type="number"
                            min={5}
                            max={40}
                            value={loanYears}
                            onChange={(e) => setLoanYears(Number(e.target.value) || 30)}
                            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                          />
                        </div>
                      </div>
                      <div className="flex items-center justify-between rounded-xl border border-brand-100 bg-white p-3">
                        <span className="text-xs font-medium text-slate-600">
                          {t("ยอดผ่อนประมาณ/เดือน")}
                        </span>
                        <span className="text-base font-bold text-brand-700">
                          {formatBaht(monthlyInstallment)}{t(" / เดือน")}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 grid gap-2 text-center min-[380px]:grid-cols-3">
                      <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                        <p className="text-[11px] text-slate-500">{t("มัดจำ (2 เดือน)")}</p>
                        <p className="mt-0.5 text-xs font-bold text-slate-900">
                          {formatBaht(listing.price * 2)}
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                        <p className="text-[11px] text-slate-500">{t("ล่วงหน้า (1 เดือน)")}</p>
                        <p className="mt-0.5 text-xs font-bold text-slate-900">
                          {formatBaht(listing.price)}
                        </p>
                      </div>
                      <div className="rounded-xl border border-brand-100 bg-brand-50 p-2.5">
                        <p className="text-[11px] text-brand-700">{t("รวมวันทำสัญญา")}</p>
                        <p className="mt-0.5 text-xs font-bold text-brand-800">
                          {formatBaht(listing.price * 3)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Standard Contract Preview */}
                <div>
                  <button
                    type="button"
                    onClick={() => setShowContract((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:text-brand-900 cursor-pointer"
                  >
                    <FileText className="h-4 w-4" />
                    {showContract
                      ? t("ซ่อนตัวอย่างสัญญามาตรฐาน")
                      : t("ดูตัวอย่างสัญญามาตรฐาน (E-Contract คุ้มครองคู่สัญญา)")}
                  </button>
                  {showContract && (
                    <div className="mt-2 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600">
                      <p className="font-bold text-slate-900">
                        {isSale
                          ? t("สัญญาจะซื้อจะขายห้องชุด (ฉบับร่าง CondoHub)")
                          : t("สัญญาเช่าห้องชุดมาตรฐาน (ฉบับร่าง CondoHub)")}
                      </p>
                      <p className="mt-1">
                        {t("ทรัพย์สิน: ")}{listing.projectName}{t(" ชั้น ")}{listing.floor}{t(" พื้นที่ ")}{listing.areaSqm}{t(" ตร.ม.")}
                      </p>
                      <p>
                        {t("เงินจอง/มัดจำ ")}{formatBaht(suggestedDeposit)}{t(" พักในบัญชีกลาง CondoHub Escrow และปล่อยเมื่อผู้ซื้อ/ผู้เช่ายืนยันรับห้องแล้ว")}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Contact & Shop Verification Card + Owner Actions */}
              <div className="space-y-4 lg:col-span-5">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-slate-500">{t("ข้อมูลผู้ลงประกาศ / ร้านค้า")}</p>
                      <p className="mt-0.5 text-sm font-bold text-slate-900">
                        {listing.contact.name}
                      </p>
                    </div>

                    {listing.isVerified ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-blue-100 px-2.5 py-1 text-[11px] font-bold text-blue-800">
                        <BadgeCheck className="h-3.5 w-3.5 text-blue-600" />
                        {t("ยืนยันตัวตนแล้ว")}
                      </span>
                    ) : (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-800">
                        <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                        {t("ยังไม่ยืนยันตัวตน")}
                      </span>
                    )}
                  </div>

                  {/* Verification Trust Strip */}
                  <div
                    className={`mt-3 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium ${
                      listing.isVerified
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                    <span>
                      {listing.isVerified
                        ? t("ร้านค้านี้ผ่านการยืนยันตัวตน OTP และผูกบัญชีกับระบบแล้ว")
                        : t("ร้านค้านี้ยังไม่ได้ยืนยันตัวตน แนะนำให้ชำระผ่านระบบกลาง CondoHub Escrow")}
                    </span>
                  </div>

                  <div className="mt-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
                      <span className="flex items-center gap-2 text-xs font-medium text-slate-800">
                        <Phone className="h-3.5 w-3.5 text-emerald-600" />
                        {listing.contact.phone}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(listing.contact.phone, 'phone')}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-200 cursor-pointer"
                      >
                        {copiedField === 'phone' ? (
                          <Check className="h-3 w-3 text-emerald-600" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        {copiedField === 'phone' ? t("คัดลอกแล้ว") : t("คัดลอก")}
                      </button>
                    </div>

                    {listing.contact.lineId && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
                        <span className="flex items-center gap-2 text-xs font-medium text-slate-800">
                          <MessageCircle className="h-3.5 w-3.5 text-emerald-500" />
                          Line: {listing.contact.lineId}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(listing.contact.lineId || '', 'line')}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-200 cursor-pointer"
                        >
                          {copiedField === 'line' ? (
                            <Check className="h-3 w-3 text-emerald-600" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                          {copiedField === 'line' ? t("คัดลอกแล้ว") : t("คัดลอก")}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {isOwner && (
                  <div className="rounded-2xl border border-brand-200 bg-brand-50/60 p-4">
                    <p className="mb-2.5 text-xs font-bold text-brand-900">{t("จัดการประกาศของคุณ")}</p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onBoostListing(listing)}
                        className="col-span-2 flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2 text-xs font-bold text-white hover:bg-amber-600 cursor-pointer"
                      >
                        <Flame className="h-3.5 w-3.5" />
                        {t("ยิงแอด / ดันประกาศ")}
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit(listing)}
                        className="flex items-center justify-center gap-1 rounded-xl border border-brand-200 bg-white px-2 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-50 cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        {t("แก้ไข")}
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleStatus(listing)}
                        className="flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-2 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <Power className="h-3.5 w-3.5" />
                        {isClosed ? t("เปิดขาย") : t("ปิดดีล")}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(listing.id)}
                        className="col-span-2 flex items-center justify-center gap-1 rounded-xl border border-rose-200 bg-white px-2 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {t("ลบประกาศนี้")}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </ListingDialog>

      {/* Fullscreen Photo Lightbox */}
      {isLightboxOpen && (
        <ListingDialog
          label={t("รูปประกาศคอนโด")}
          className="listing-photo-dialog listing-typography overflow-visible bg-transparent p-0"
          onDismiss={() => setIsLightboxOpen(false)}
        >
          <div className="relative flex flex-col items-center rounded-2xl bg-slate-950 p-3 pt-14 sm:p-4 sm:pt-14">
          <button
            type="button"
            onClick={() => setIsLightboxOpen(false)}
            aria-label={t("ปิดรูปขยาย")}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
          >
            <X className="h-6 w-6" />
          </button>

          <div
            className="relative max-h-[88vh] max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={images[imageIndex]}
              alt={listing.title}
              className="max-h-[72dvh] max-w-full rounded-2xl object-contain"
            />
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setImageIndex((prev) => (prev - 1 + images.length) % images.length)
                  }
                  aria-label={t("รูปก่อนหน้า")}
                  className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 cursor-pointer"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={() => setImageIndex((prev) => (prev + 1) % images.length)}
                  aria-label={t("รูปถัดไป")}
                  className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 cursor-pointer"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
                <div className="mt-2 text-center text-xs font-semibold text-slate-300">
                  {t("รูปที่ ")}{imageIndex + 1} / {images.length}
                </div>
              </>
            )}
          </div>
          </div>
        </ListingDialog>
      )}
    </>
  );
}
