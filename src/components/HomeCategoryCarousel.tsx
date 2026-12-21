import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ListingFilters } from '../api/condoApi';
import { QUICK_SHORTCUTS } from '../data/homeCategories';
import { railCopies, useLoopingRail } from '../hooks/useLoopingRail';
import { useT } from '../i18n/language';
import { CategoryShortcut } from './CategoryShortcut';
import type { LifestyleTag } from './FilterBar';

const arrowClass = 'ui-motion-action grid size-11 shrink-0 place-items-center rounded-full border border-slate-300 bg-white text-brand-800 shadow-2xs hover:border-brand-700 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-800';

export function HomeCategoryCarousel({ onSelect }: {
  onSelect: (patch?: Partial<ListingFilters>, tag?: LifestyleTag) => void;
}) {
  const t = useT();
  const { trackRef, groupRef, move } = useLoopingRail<HTMLDivElement>(QUICK_SHORTCUTS.length);

  return (
    <section aria-labelledby="home-category-title">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 id="home-category-title" className="min-w-0 text-base font-extrabold text-brand-800 sm:text-lg">
          {t('เลือกดูคอนโดตามสไตล์ที่คุณต้องการ')}
        </h2>
        <div className="flex shrink-0 gap-1.5 sm:gap-2">
          <button type="button" aria-label={t('หมวดก่อนหน้า')} aria-controls="home-condo-categories" onClick={() => move(-1)} className={arrowClass}>
            <ChevronLeft aria-hidden="true" size={18} />
          </button>
          <button type="button" aria-label={t('หมวดถัดไป')} aria-controls="home-condo-categories" onClick={() => move(1)} className={arrowClass}>
            <ChevronRight aria-hidden="true" size={18} />
          </button>
        </div>
      </div>
      <div className="rounded-[1.25rem] border border-slate-200 bg-white">
        <div id="home-condo-categories" ref={trackRef} className="home-category-track">
          {railCopies.map((copy) => (
            <div
              key={copy}
              ref={copy === 'main' ? groupRef : undefined}
              aria-hidden={copy === 'main' ? undefined : true}
              className="home-category-cycle"
            >
              {QUICK_SHORTCUTS.map((item) => (
                <CategoryShortcut
                  key={item.id}
                  category={item}
                  label={t(item.label)}
                  detail={item.sub ? t(item.sub) : undefined}
                  duplicate={copy !== 'main'}
                  onClick={() => onSelect(item.patch, item.tag)}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
