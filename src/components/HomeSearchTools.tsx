import { ArrowRight, Calculator, Check, ChevronLeft, ChevronRight, MapPin, TrainFront } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { translate, useT, useUiLang, type UiLang } from '../i18n/language';
import { formatBaht } from '../utils/format';
import { TRANSIT_LINES, type TransitLine } from '../data/transit';
import { TransitLogoButton } from './TransitLogoButton';

export function HomeTransitSearch({ onStation }: { onStation: (station: string) => void }) {
  const t = useT();
  return (
    <section aria-labelledby="home-transit-title">
      <h2 id="home-transit-title" className="mb-3 flex items-center gap-2.5 text-base font-extrabold text-brand-800 sm:text-lg">
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-linear-to-br from-brand-100 from-45% to-brand-500 to-55% ring-1 ring-brand-200">
          <span className="grid size-7 place-items-center rounded-full bg-white text-brand-800"><TrainFront size={17} /></span>
        </span>
        {t('หาคอนโดใกล้รถไฟฟ้า')}
      </h2>
      <TransitLinePicker id="home-transit-stations" mobileCarousel onStation={onStation} />
    </section>
  );
}

export function TransitLinePicker({ id, onStation, selectedStation, language, mobileCarousel = false }: {
  id?: string;
  onStation: (station: string) => void;
  selectedStation?: string;
  language?: UiLang;
  mobileCarousel?: boolean;
}) {
  const uiLanguage = useUiLang();
  const t = (source: string) => translate(language ?? uiLanguage, source);
  const uniqueId = useId();
  const stationsId = id ?? uniqueId;
  const [line, setLine] = useState<TransitLine>(TRANSIT_LINES[0]);
  const lineTrack = useRef<HTMLDivElement>(null);
  const stationTrack = useRef<HTMLDivElement>(null);
  const [stationIndex, setStationIndex] = useState(0);
  const lineIndex = TRANSIT_LINES.findIndex(option => option.id === line.id);

  function scrollToItem(track: HTMLDivElement | null, index: number) {
    const item = track?.children[index];
    if (!track || !item || track.scrollWidth <= track.clientWidth) return;
    const left = item.getBoundingClientRect().left - (track.firstElementChild?.getBoundingClientRect().left ?? 0);
    track.scrollTo({ left, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  function selectLine(next: TransitLine) {
    if (line.id === next.id) return;
    setLine(next);
    setStationIndex(0);
    scrollToItem(lineTrack.current, TRANSIT_LINES.indexOf(next));
  }

  function moveStation(direction: number) {
    const next = stationIndex + direction;
    if (next >= 0 && next < line.stations.length) scrollToItem(stationTrack.current, next);
  }

  const switchButton = 'grid size-11 shrink-0 place-items-center rounded-full border border-slate-300 bg-white text-brand-800 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-brand-700 aria-disabled:cursor-default aria-disabled:opacity-45';

  return (
    <div className="min-w-0">
      {mobileCarousel && <div className="mb-1.5 flex items-center justify-between gap-2 sm:hidden">
        <p className="text-sm font-bold text-slate-800">{t('สายรถไฟฟ้า')}</p>
        <div className="flex gap-1">
          <button type="button" aria-label={t('สายก่อนหน้า')} aria-controls={`${stationsId}-lines`} aria-disabled={lineIndex === 0} className={switchButton} onClick={() => { if (lineIndex > 0) selectLine(TRANSIT_LINES[lineIndex - 1]); }}><ChevronLeft size={18} aria-hidden="true" /></button>
          <button type="button" aria-label={t('สายถัดไป')} aria-controls={`${stationsId}-lines`} aria-disabled={lineIndex === TRANSIT_LINES.length - 1} className={switchButton} onClick={() => { if (lineIndex < TRANSIT_LINES.length - 1) selectLine(TRANSIT_LINES[lineIndex + 1]); }}><ChevronRight size={18} aria-hidden="true" /></button>
        </div>
      </div>}
      <div
        id={`${stationsId}-lines`}
        ref={lineTrack}
        role="group"
        aria-label={t('สายรถไฟฟ้า')}
        className={`rail-logo-grid${mobileCarousel ? ' rail-logo-grid--mobile-carousel' : ''}`}
      >
        {TRANSIT_LINES.map((option) => (
          <TransitLogoButton
            key={option.id}
            id={`${stationsId}-${option.id}`}
            controls={stationsId}
            line={option}
            label={t(option.label)}
            selected={line.id === option.id}
            onSelect={selectLine}
          />
        ))}
      </div>

      <div id={stationsId} role="group" aria-labelledby={`${stationsId}-heading ${stationsId}-${line.id}`} className="mt-2 rounded-2xl border border-slate-200 bg-white p-2.5 sm:p-3">
        <div className="mb-1.5 flex items-center justify-between gap-2 px-1 text-sm">
          <div><p id={`${stationsId}-heading`} className="font-bold text-slate-800">{t('เลือกสถานี')}</p>
          {mobileCarousel && <span aria-hidden="true" className="block font-medium text-slate-600 sm:hidden">{t(line.label)}</span>}</div>
          {mobileCarousel && <div className="flex items-center gap-1 sm:hidden">
            <button type="button" aria-label={t('สถานีก่อนหน้า')} aria-controls={`${stationsId}-list`} aria-disabled={stationIndex === 0} className={switchButton} onClick={() => moveStation(-1)}><ChevronLeft size={18} aria-hidden="true" /></button>
            <span className="min-w-8 text-center text-xs font-semibold text-slate-600 tabular-nums" aria-live="polite">{stationIndex + 1}/{line.stations.length}</span>
            <button type="button" aria-label={t('สถานีถัดไป')} aria-controls={`${stationsId}-list`} aria-disabled={stationIndex === line.stations.length - 1} className={switchButton} onClick={() => moveStation(1)}><ChevronRight size={18} aria-hidden="true" /></button>
          </div>}
        </div>
        <div key={line.id} id={`${stationsId}-list`} ref={stationTrack}
          className={`grid grid-cols-2 gap-1.5 sm:grid-cols-3 sm:gap-2 lg:grid-cols-4 ${mobileCarousel ? 'rail-stations--mobile-carousel' : ''}`}
          onScroll={mobileCarousel ? event => {
            const track = event.currentTarget;
            if (track.clientWidth) setStationIndex(Math.min(line.stations.length - 1, Math.max(0, Math.round(track.scrollLeft / track.clientWidth))));
          } : undefined}
        >
        {line.stations.map((station) => (
          <button
            key={station}
            type="button"
            aria-pressed={selectedStation === undefined ? undefined : selectedStation === station}
            onClick={() => onStation(station)}
            className={`ui-motion-action flex min-h-11 min-w-0 items-center gap-1.5 rounded-xl border px-2 py-1.5 text-left text-sm font-semibold leading-snug focus-visible:outline-2 focus-visible:outline-brand-700 sm:gap-2.5 sm:px-3 ${selectedStation === station ? 'border-brand-600 bg-brand-50 text-brand-900' : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-brand-500 hover:bg-brand-50'}`}
          >
            <MapPin aria-hidden="true" className="size-4 shrink-0" style={{ color: line.color }} />
            <span className="min-w-0 flex-1 wrap-anywhere">{t(station)}</span>
            {selectedStation === station ? <Check aria-hidden="true" className="size-3.5 shrink-0 text-brand-800" /> : <ChevronRight aria-hidden="true" className="hidden size-4 shrink-0 text-slate-500 min-[380px]:block" />}
          </button>
        ))}
        </div>
      </div>
    </div>
  );
}

const PRICE_MIN = 1_500_000;
const PRICE_MAX = 15_000_000;
const PRICE_STEP = 250_000;
const INTEREST_RATE = 0.045;
const LOAN_SHARE = 0.9;

export function HomeBudgetCalculator({ onSearch }: { onSearch: (maxPrice: number) => void }) {
  const t = useT();
  const [price, setPrice] = useState(3_500_000);
  const [years, setYears] = useState(30);
  const monthlyRate = INTEREST_RATE / 12;
  const growth = (1 + monthlyRate) ** (years * 12);
  const payment = Math.round(price * LOAN_SHARE * monthlyRate * growth / (growth - 1));
  const income = Math.round(payment * 2.5);

  return (
    <section aria-labelledby="home-budget-title" className="grid min-w-0 overflow-hidden rounded-3xl border border-brand-900/10 bg-white shadow-sm md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div className="min-w-0 p-4 sm:p-6 lg:p-8">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-900">
            <Calculator size={21} aria-hidden="true" />
          </span>
          <h2 id="home-budget-title" className="text-xl font-extrabold text-slate-950 sm:text-2xl">{t('คำนวณผ่อนคอนโดตามงบคุณ')}</h2>
        </div>

        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 sm:p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <label htmlFor="home-budget-price" className="text-sm font-semibold text-slate-700">{t('ราคาคอนโดที่สนใจ')}</label>
            <span className="text-xl font-extrabold tabular-nums text-brand-900">{formatBaht(price)}</span>
          </div>
          <input
            id="home-budget-price"
            type="range"
            min={PRICE_MIN}
            max={PRICE_MAX}
            step={PRICE_STEP}
            value={price}
            aria-valuetext={t('{amount} บาท', { amount: price.toLocaleString('en-US') })}
            onChange={(event) => setPrice(Number(event.target.value))}
            className="block h-11 w-full cursor-pointer rounded-lg accent-brand-700 focus-visible:outline-2 focus-visible:outline-brand-800"
          />
          <div aria-hidden="true" className="flex justify-between gap-2 text-xs font-medium tabular-nums text-slate-600">
            <span>{formatBaht(PRICE_MIN)}</span><span>{formatBaht(PRICE_MAX)}</span>
          </div>
        </div>

        <fieldset className="mt-4 min-w-0">
          <legend className="mb-2 text-sm font-semibold text-slate-700">{t('ระยะเวลากู้')}</legend>
          <div className="grid grid-cols-3 gap-2">
            {[15, 20, 30].map((term) => (
              <button
                key={term}
                type="button"
                aria-pressed={term === years}
                onClick={() => setYears(term)}
                className={`min-h-11 min-w-0 rounded-xl border px-1.5 py-2 text-sm font-bold motion-safe:transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-800 ${term === years ? 'border-brand-800 bg-brand-50 text-brand-950 ring-1 ring-brand-800' : 'border-slate-200 text-slate-700 hover:border-brand-600 hover:bg-brand-50'}`}
              >
                {t('{years} ปี', { years: term })}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="flex min-w-0 flex-col justify-center bg-linear-to-br from-brand-950 via-brand-900 to-brand-800 p-4 text-white sm:p-6 lg:p-8">
        <dl aria-live="polite" aria-atomic="true">
          <div>
            <dt className="text-sm font-semibold text-brand-100">{t('ผ่อนประมาณ / เดือน')}</dt>
            <dd className="mt-1 text-4xl leading-none font-extrabold tabular-nums text-white sm:text-5xl">{formatBaht(payment)}</dd>
          </div>
          <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-white/25 pt-3">
            <dt className="text-sm text-brand-100">{t('รายได้แนะนำขั้นต่ำ')}</dt>
            <dd className="text-base font-bold tabular-nums">{t('{amount} / เดือน', { amount: formatBaht(income) })}</dd>
          </div>
        </dl>
        <p className="mt-2 text-xs leading-relaxed text-brand-100">{t('ประมาณการจากวงเงินกู้ 90% และดอกเบี้ย 4.5% ต่อปี')}</p>
        <button
          type="button"
          onClick={() => onSearch(price)}
          className="ui-motion-action mt-4 inline-flex min-h-11 w-full items-center justify-between gap-2.5 rounded-xl bg-white px-3.5 py-2.5 text-left text-sm font-bold text-brand-950 shadow-sm hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <span className="min-w-0">{t('ดูคอนโดขายไม่เกิน {amount}', { amount: formatBaht(price) })}</span>
          <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
        </button>
      </div>
    </section>
  );
}
