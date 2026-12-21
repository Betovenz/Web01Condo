import { ArrowUp, Building2, ChevronDown } from 'lucide-react';
import { useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import type { ListingFilters } from '../api/condoApi';
import { useT } from '../i18n/language';
import type { LifestyleTag } from './FilterBar';
import type { NavTab } from './Navbar';

interface SiteFooterProps {
  onApplyFilter: (patch: Partial<ListingFilters>, lifestyle?: LifestyleTag) => void;
  onChangeTab: (tab: NavTab) => void;
}

const AREA_LINKS = [
  { label: 'อโศกและพร้อมพงษ์', zone: 'สุขุมวิท / อโศก / พร้อมพงษ์' },
  { label: 'ทองหล่อและเอกมัย', zone: 'ทองหล่อ / เอกมัย' },
  { label: 'พระราม 9 และรัชดา', zone: 'พระราม 9 / รัชดา' },
  { label: 'สาทรและสีลม', zone: 'สาทร / สีลม' },
];

const linkClass = 'inline-flex min-h-10 items-center rounded-md text-left text-sm text-slate-200 underline-offset-4 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-300';

export function SiteFooter({ onApplyFilter, onChangeTab }: SiteFooterProps) {
  const t = useT();
  const [copyrightYear] = useState(() => new Date().getFullYear());
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'saved' | 'error' | 'invalid' | null>(null);
  const emailInput = useRef<HTMLInputElement>(null);
  const error = status === 'invalid' ? 'กรอกอีเมลให้ถูกต้อง' : status === 'error' ? 'บันทึกไม่ได้ ลองอีกครั้ง' : '';

  useLayoutEffect(() => {
    if (status === 'invalid') emailInput.current?.focus();
  }, [status]);

  const saveEmail = (event: FormEvent) => {
    event.preventDefault();
    if (!emailInput.current?.validity.valid) {
      if (status === 'invalid') emailInput.current?.focus();
      setStatus('invalid');
      return;
    }
    try {
      localStorage.setItem('condohub_demo_newsletter', email.trim());
      setStatus('saved');
      setEmail('');
    } catch { setStatus('error'); }
  };

  return (
    <footer className="listing-typography border-t border-brand-900 bg-brand-950 pb-20 text-slate-200 lg:pb-4">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-300/20 pb-4">
          <div className="flex min-w-0 items-center gap-3">
            <Building2 aria-hidden="true" size={22} className="shrink-0 text-brand-300" />
            <div>
              <p className="listing-copy font-bold text-white">CondoHub</p>
              <p className="listing-secondary text-slate-300">{t('ซื้อ-ขาย-เช่า คอนโด')}</p>
            </div>
          </div>
          <a href="#site-top" className={`${linkClass} gap-1.5`}><ArrowUp aria-hidden="true" size={16} />{t('กลับขึ้นด้านบน')}</a>
        </div>

        <div className="grid gap-x-8 gap-y-5 py-5 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <nav aria-label={t('เมนูท้ายเว็บ')} className="grid gap-4 sm:grid-cols-3">
            <section>
              <h2 className="listing-secondary font-bold text-brand-300">{t('ซื้อและเช่า')}</h2>
              <ul className="mt-1">
                <li><button type="button" className={linkClass} onClick={() => onApplyFilter({ type: 'sale' })}>{t('ขายคอนโด')}</button></li>
                <li><button type="button" className={linkClass} onClick={() => onApplyFilter({ type: 'rent' })}>{t('เช่าคอนโด')}</button></li>
                <li><button type="button" className={linkClass} onClick={() => onApplyFilter({ type: 'rent', maxPrice: '15000' })}>{t('เช่าไม่เกิน 15,000 บาท')}</button></li>
                <li><button type="button" className={linkClass} onClick={() => onApplyFilter({}, 'pet')}>{t('คอนโดเลี้ยงสัตว์ได้')}</button></li>
              </ul>
            </section>
            <section>
              <h2 className="listing-secondary font-bold text-brand-300">{t('ทำเลและสถานี')}</h2>
              <ul className="mt-1">
                <li><button type="button" className={linkClass} onClick={() => onApplyFilter({}, 'transit')}>{t('โครงการใกล้รถไฟฟ้า')}</button></li>
              </ul>
              <details>
                <summary className={`${linkClass} cursor-pointer gap-1`}><ChevronDown aria-hidden="true" size={15}/>{t('ทำเลยอดนิยม')}</summary>
                <ul className="pl-3">
                  {AREA_LINKS.map(({ label, zone }) => <li key={zone}><button type="button" className={linkClass} onClick={() => onApplyFilter({ zone })}>{t(label)}</button></li>)}
                </ul>
              </details>
            </section>
            <section>
              <h2 className="listing-secondary font-bold text-brand-300">{t('บริการ CondoHub')}</h2>
              <ul className="mt-1">
                <li><button type="button" className={linkClass} onClick={() => onChangeTab('favorites')}>{t('รายการโปรด')}</button></li>
                <li><button type="button" className={linkClass} onClick={() => onChangeTab('packages')}>{t('แพ็กเกจสมาชิก')}</button></li>
                <li><button type="button" className={linkClass} onClick={() => onChangeTab('ads')}>{t('ดูโฆษณาและเครดิต')}</button></li>
              </ul>
            </section>
          </nav>

          <form noValidate onSubmit={saveEmail} aria-labelledby="newsletter-title" className="min-w-0 space-y-2 rounded-xl border border-brand-300/25 bg-brand-900/45 p-3 sm:p-4">
            <h2 id="newsletter-title" className="listing-copy font-bold text-white">{t('ติดตามประกาศใหม่')}</h2>
            <p id="newsletter-demo-note" className="text-sm leading-relaxed text-slate-300">{t('บันทึกอีเมลไว้บนอุปกรณ์นี้เพื่อทดลองฟอร์ม ระบบยังไม่ส่งอีเมล')}</p>
            <label className="block text-sm font-semibold" htmlFor="footer-email">{t('อีเมลสำหรับรับข่าว')}</label>
            <div className="flex flex-wrap gap-2">
              <input id="footer-email" ref={emailInput} type="email" required autoComplete="email" aria-invalid={status === 'invalid'} aria-describedby={status === 'invalid' ? 'newsletter-error newsletter-demo-note' : 'newsletter-demo-note'} value={email} onChange={(event) => { setEmail(event.target.value); setStatus(null); }} className="listing-copy min-h-11 min-w-0 flex-1 basis-32 rounded-lg border border-slate-500 bg-slate-950 px-2.5 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-300" />
              <button type="submit" className="ui-motion-action min-h-11 rounded-lg bg-brand-800 px-3 text-sm font-semibold text-white hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-300">{t('บันทึกอีเมล')}</button>
            </div>
            <p id="newsletter-error" role="alert" className={error ? 'text-sm text-slate-100' : 'sr-only'}>{error && t(error)}</p>
            <p role="status" className={status === 'saved' ? 'text-sm text-slate-100' : 'sr-only'}>{status === 'saved' && t('บันทึกอีเมลบนอุปกรณ์นี้แล้ว')}</p>
          </form>
        </div>
        <p className="border-t border-brand-300/20 pt-4 text-sm text-brand-200">© {copyrightYear} CondoHub</p>
      </div>
    </footer>
  );
}
