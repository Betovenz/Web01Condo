import { useT } from '../i18n/language';
import { Building2, KeyRound, LayoutGrid, MapPin, Search, X } from 'lucide-react';
import { useId, useState } from 'react';
import type { ListingType } from '../types/condo';
import { HeroLifestyleVideo } from './HeroLifestyleVideo';
import './HeroSearch.css';

export type SearchType = ListingType | 'all';
export type HeroSearchVariant = 0 | 1 | 2 | 3 | 4;

interface HeroSearchProps {
  searchQuery: string;
  listingType: SearchType;
  onSearch: (query: string, type: SearchType) => void;
  variant?: HeroSearchVariant;
}

const searchTypes = [
  { id: 'all', label: 'ทั้งหมด', icon: LayoutGrid },
  { id: 'sale', label: 'ซื้อ', icon: Building2 },
  { id: 'rent', label: 'เช่า', icon: KeyRound },
] as const;

export function HeroSearch({ searchQuery, listingType, onSearch, variant = 0 }: HeroSearchProps) {
  const t = useT();
  const [query, setQuery] = useState(searchQuery);
  const [type, setType] = useState(listingType);
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const searchId = useId();

  return (
    <section className="home-hero listing-typography relative isolate overflow-hidden bg-brand-950 text-white" data-search-variant={variant}>
      <HeroLifestyleVideo />
      <div aria-hidden="true" className="home-hero-overlay absolute inset-0 -z-10" />

      <div className={`hero-search-content mx-auto max-w-7xl px-4 sm:block sm:px-6 sm:pt-14 sm:pb-17 lg:px-8 ${mobileExpanded ? 'pt-7 pb-8' : 'flex min-h-[290px] flex-col justify-between pt-7 pb-5'}`}>
        <div className="hero-search-heading min-w-0">
          <h1 className="text-2xl font-bold sm:text-4xl">{t("ค้นหาคอนโดที่ใช่")}</h1>
          <p className="listing-copy mt-2 text-slate-100">{t("ค้นหาตามชื่อโครงการ สถานีรถไฟฟ้า หรือทำเลที่คุณสนใจ")}</p>
        </div>

        {!mobileExpanded && (
          <button
            type="button"
            onClick={() => setMobileExpanded(true)}
            className="mt-6 flex h-12 w-full items-center gap-2.5 rounded-full bg-white px-4 text-left text-sm font-semibold text-slate-500 shadow-xl sm:hidden cursor-pointer"
          >
            <Search className="h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
            <span className="truncate">{query || t("ค้นหาโครงการ, BTS, ทำเล...")}</span>
          </button>
        )}

        <form
          role="search"
          aria-label={t("ค้นหาคอนโด")}
          onSubmit={(event) => {
            event.preventDefault();
            setMobileExpanded(false);
            onSearch(query.trim(), type);
          }}
          className={`hero-search-form mt-5 max-w-2xl min-w-0 rounded-2xl border border-white/20 bg-white p-3 text-slate-900 shadow-xl sm:block sm:p-4 ${mobileExpanded ? 'block' : 'hidden'}`}
        >
          {mobileExpanded && (
            <div className="mb-2 flex items-center justify-between sm:hidden">
              <span className="text-xs font-bold text-slate-700">{t("ค้นหาคอนโด")}</span>
              <button
                type="button"
                aria-label={t("ปิดช่องค้นหา")}
                onClick={() => setMobileExpanded(false)}
                className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          {variant === 3 && <p className="hero-form-title text-xl font-extrabold">{t('ค้นหาประกาศ')}</p>}
          {variant !== 4 && <div role="group" aria-label={t("ประเภทประกาศ")} className="hero-search-types mb-3 grid grid-cols-3 gap-1 rounded-xl bg-brand-50 p-1">
            {searchTypes.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={type === id}
                onClick={() => setType(id)}
                className={`listing-secondary hero-search-type min-h-11 rounded-lg px-2 py-1.5 font-semibold focus-visible:outline-2 focus-visible:outline-brand-800 ${type === id ? 'bg-white text-brand-800 shadow-sm' : 'text-slate-700'}`}
              >
                {variant !== 0 && <Icon size={15} aria-hidden="true" />}
                {t(label)}
              </button>
            ))}
          </div>}
          <div className="hero-search-entry min-w-0">
            {variant === 4 && <label className="hero-search-field">
              <span>{t('ประเภทประกาศ')}</span>
              <select value={type} onChange={event => setType(event.target.value as SearchType)}>
                {searchTypes.map(option => <option key={option.id} value={option.id}>{t(option.label)}</option>)}
              </select>
            </label>}
            <div className="hero-search-field min-w-0">
              <label htmlFor={searchId} className="listing-secondary block font-medium">{t("โครงการ สถานี หรือทำเล")}</label>
              <div className="hero-search-input relative">
                {variant !== 0 && <MapPin size={18} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-brand-700" />}
                <input
                  id={searchId}
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t("เช่น อโศก")}
                  className={`listing-copy min-h-11 w-full min-w-0 rounded-xl border border-slate-400 bg-white px-3 py-2 text-slate-950 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-brand-700 ${variant !== 0 ? 'pl-10' : ''}`}
                />
              </div>
            </div>
            <button type="submit" className="hero-search-submit ui-motion-action listing-copy inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-700 px-5 py-2 font-bold text-white hover:bg-brand-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-800">
              <Search aria-hidden="true" size={18} />
              {t("ค้นหาประกาศ")}
            </button>
          </div>
          {variant === 3 && <div className="hero-search-shortcuts">
            <p className="text-sm text-slate-700">{t('ทำเลยอดนิยม')}</p>
            <div className="flex flex-wrap gap-2">{['อโศก', 'ทองหล่อ', 'อารีย์'].map(place => <button key={place} type="button" className="min-h-11 rounded-full border border-brand-200 bg-brand-50 px-3 text-sm font-semibold text-brand-900 hover:border-brand-700" onClick={() => setQuery(place)}>{t(place)}</button>)}</div>
          </div>}
        </form>
      </div>
    </section>
  );
}
