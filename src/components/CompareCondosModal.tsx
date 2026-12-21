import { SellerDialog } from './SellerDialog';
import { useT } from '../i18n/language';
import { BadgeCheck, MessageSquare, ShieldAlert, Trash2 } from 'lucide-react';
import type { CondoListing } from '../types/condo';
import { formatBedrooms, formatPrice } from '../utils/format';

interface CompareCondosModalProps {
  items: CondoListing[];
  onClose: () => void;
  onRemoveItem: (id: string) => void;
  onSelectCondo: (listing: CondoListing) => void;
  onQuickChat: (listing: CondoListing) => void;
}

export function CompareCondosModal({
  items,
  onClose,
  onRemoveItem,
  onSelectCondo,
  onQuickChat,
}: CompareCondosModalProps) {
  const t = useT();
  return (
    <SellerDialog title={t("เปรียบเทียบคอนโด ({count} / 3 รายการ)", { count: items.length })} subtitle={t("เทียบราคา ทำเล ขนาดห้อง และสิ่งอำนวยความสะดวกแบบเคียงข้างกัน")} onClose={onClose} wide>
      {/* Comparison Table */}
      <div className="flex-1 overflow-auto p-4 sm:p-6">
        <div className="min-w-[640px]">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr>
                <th className="w-36 border-b border-slate-200 pb-4 pr-3 align-bottom text-xs font-bold text-slate-500">
                  {t("หัวข้อเปรียบเทียบ")}
                </th>
                {items.map((item) => (
                  <th
                    key={item.id}
                    className="w-1/3 border-b border-slate-200 px-3 pb-4 align-top"
                  >
                    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                      <img
                        src={item.images[0]}
                        alt=""
                        className="h-28 w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        title={t("นำออกจากตารางเปรียบเทียบ")}
                        className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-slate-950/70 text-white hover:bg-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                      <div className="p-3">
                        <p className="truncate text-xs font-bold text-slate-900">
                          {item.projectName}
                        </p>
                        <p className="mt-0.5 text-sm font-extrabold text-brand-700">
                          {formatPrice(item.price, item.type)}
                        </p>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              <tr>
                <th scope="row" className="py-3 pr-3 font-semibold text-slate-500">{t("ประเภท")}</th>
                {items.map((item) => (
                  <td key={item.id} className="px-3 py-3 font-bold">
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs ${
                        item.type === 'sale'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {item.type === 'sale' ? t("ขาย") : t("ให้เช่า")}
                    </span>
                  </td>
                ))}
              </tr>

              <tr>
                <th scope="row" className="py-3 pr-3 font-semibold text-slate-500">{t("ราคาต่อ ตร.ม.")}</th>
                {items.map((item) => (
                  <td key={item.id} className="px-3 py-3 font-bold text-slate-900">
                    {t("฿")}
                    {item.areaSqm > 0
                      ? new Intl.NumberFormat('th-TH').format(
                          Math.round(item.price / item.areaSqm)
                        )
                      : '-'}
                    {t("/ตร.ม.")}
                  </td>
                ))}
              </tr>

              <tr>
                <th scope="row" className="py-3 pr-3 font-semibold text-slate-500">{t("ขนาดห้อง / ชั้น")}</th>
                {items.map((item) => (
                  <td key={item.id} className="px-3 py-3 text-slate-800">
                    {formatBedrooms(item.bedrooms)} · {item.bathrooms}{t(" น้ำ ·")}{' '}
                    <strong>{item.areaSqm}{t(" ตร.ม.")}</strong>{t(" · ชั้น ")}{item.floor}
                  </td>
                ))}
              </tr>

              <tr>
                <th scope="row" className="py-3 pr-3 font-semibold text-slate-500">{t("ทำเล / รถไฟฟ้า")}</th>
                {items.map((item) => (
                  <td key={item.id} className="px-3 py-3 text-slate-700">
                    <p className="font-semibold text-brand-700">
                      {item.nearStation}
                      {item.transitDistanceMeters
                        ? t(" ({v0} ม.)", { v0: item.transitDistanceMeters })
                        : ''}
                    </p>
                    <p className="text-xs text-slate-500">{item.zone}</p>
                  </td>
                ))}
              </tr>

              <tr>
                <th scope="row" className="py-3 pr-3 font-semibold text-slate-500">{t("ยืนยันตัวตน")}</th>
                {items.map((item) => (
                  <td key={item.id} className="px-3 py-3">
                    {item.isVerified ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-bold text-blue-800">
                        <BadgeCheck className="h-3.5 w-3.5 text-blue-600" />
                        {t("ยืนยันแล้ว")}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                        <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                        {t("รอตรวจ")}
                      </span>
                    )}
                  </td>
                ))}
              </tr>

              <tr>
                <th scope="row" className="py-3 pr-3 font-semibold text-slate-500">{t("จุดเด่น")}</th>
                {items.map((item) => (
                  <td key={item.id} className="px-3 py-3">
                    <div className="flex flex-wrap gap-1">
                      {item.amenities.slice(0, 5).map((am) => (
                        <span
                          key={am}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                        >
                          {am}
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>

              <tr>
                <th scope="row" className="py-3 pr-3 font-semibold text-slate-500">{t("จัดการ")}</th>
                {items.map((item) => (
                  <td key={item.id} className="px-3 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectCondo(item);
                        }}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        {t("ดูห้อง")}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onQuickChat(item);
                        }}
                        className="inline-flex items-center gap-1 rounded-xl bg-brand-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-700 cursor-pointer"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        {t("แชท")}
                      </button>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </SellerDialog>
  );
}
