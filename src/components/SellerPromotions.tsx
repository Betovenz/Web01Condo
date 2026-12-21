import { ArrowRight, Megaphone, Package } from 'lucide-react';
import { useT } from '../i18n/language';

export function SellerPromotions({ onOpenPackages, onOpenAds, onPostListing }: {
  onOpenPackages: () => void;
  onOpenAds: () => void;
  onPostListing: () => void;
}) {
  const t = useT();
  const options = [
    { title: 'แพ็กเกจสมาชิก', text: 'เปรียบเทียบโควตาลงประกาศและสิทธิ์ของแต่ละแพ็กเกจ', action: 'ดูแพ็กเกจสมาชิก', open: onOpenPackages, icon: Package },
    { title: 'โฆษณาประกาศ', text: 'ดูตัวเลือกโปรโมตประกาศและจัดการเครดิตโฆษณา', action: 'ดูโฆษณาและเครดิต', open: onOpenAds, icon: Megaphone },
  ];
  return (
    <section aria-labelledby="seller-promotions">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 id="seller-promotions" className="text-xl font-bold text-slate-900">{t('เครื่องมือสำหรับผู้ลงประกาศ')}</h2>
        <button type="button" onClick={onPostListing} className="min-h-11 rounded-xl bg-brand-800 px-3 text-sm font-bold text-white hover:bg-brand-900">{t('+ ลงประกาศฟรีทันที')}</button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {options.map(({ title, text, action, open, icon: Icon }) => (
          <article key={title} className="flex min-w-0 flex-col items-start rounded-2xl border border-slate-200 bg-white p-4">
            <h3 className="flex items-center gap-2 font-bold text-slate-900"><Icon size={18} aria-hidden="true" className="shrink-0 text-brand-700" />{t(title)}</h3>
            <p className="mt-1 flex-1 text-sm leading-relaxed text-slate-600">{t(text)}</p>
            <button type="button" onClick={open} className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-md text-left text-sm font-bold text-brand-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700">
              {t(action)}<ArrowRight size={16} aria-hidden="true" className="shrink-0" />
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
