import { ChevronRight, MapPin, Search, TrainFront } from 'lucide-react';
import { useEffect, useState } from 'react';
import { TRANSIT_LINES, type TransitLine } from '../data/transit';
import { useT } from '../i18n/language';

type MobileTransitVariant = 1 | 2 | 3 | 4;

const designs = [
  { id: 1, name: 'แถบสายสี + ปุ่มสถานี 2 คอลัมน์ (Color Pills)', desc: 'เลือกสายจากแถบสีด้านบน แล้วจิ้มสถานีจากตาราง 2 คอลัมน์ได้ทันที ไม่ต้องกดเลื่อนทีละ 1/8' },
  { id: 2, name: 'การ์ดสายกะทัดรัด + รายการสถานี (Route List)', desc: 'แถบสายเลื่อนข้างด้านบน และรายการสถานีเรียงแนวตั้งกดง่ายเหมือนแอปเดินทาง' },
  { id: 3, name: 'เส้นทางรถไฟฟ้าแนวตั้ง (Metro Timeline)', desc: 'แสดงจุดสถานีเรียงตามเส้นสีของสายรถไฟฟ้า ดูสวยและเข้าใจง่าย' },
  { id: 4, name: 'Dropdown เลือกสาย + ชิปสถานี (Compact Card)', desc: 'ประหยัดพื้นที่ที่สุด เลือกสายจาก Dropdown แล้วกดเลือกสถานีจากชิปด้านล่าง' },
] as const;

function readVariant(): MobileTransitVariant {
  const id = Number(new URLSearchParams(location.search).get('variant'));
  return designs.find((d) => d.id === id)?.id ?? 1;
}

export function MobileTransitDesignPreview() {
  const t = useT();
  const [variant, setVariant] = useState<MobileTransitVariant>(readVariant);
  const [line, setLine] = useState<TransitLine>(TRANSIT_LINES[0]);
  const [selectedStation, setSelectedStation] = useState<string>('');
  const [stationQuery, setStationQuery] = useState('');

  useEffect(() => {
    document.title = t('พรีวิวสายรถไฟฟ้ามือถือ (4 แบบ)') + ' | CondoHub';
    const onPopState = () => setVariant(readVariant());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [t]);

  const activeDesign = designs.find((d) => d.id === variant) ?? designs[0];
  const filteredStations = line.stations.filter((st) =>
    !stationQuery.trim() || st.toLowerCase().includes(stationQuery.trim().toLowerCase())
  );

  return (
    <main className="listing-typography min-h-screen bg-slate-100 pb-10">
      <header className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-base font-bold text-slate-900">{t('พรีวิวสายรถไฟฟ้ามือถือ (4 แบบให้เลือก)')}</p>
            <p className="text-xs text-slate-600">{t(activeDesign.desc)}</p>
          </div>
          <a href="/" className="inline-flex min-h-11 items-center text-sm font-bold text-brand-800 hover:underline">
            {t('กลับหน้าเว็บหลัก')}
          </a>
        </div>

        <nav aria-label={t('เลือกแบบสายรถไฟฟ้ามือถือ')} className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {designs.map((design) => (
            <a
              key={design.id}
              href={`?variant=${design.id}`}
              aria-current={variant === design.id ? 'page' : undefined}
              className={`flex min-h-11 items-center gap-2.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                variant === design.id
                  ? 'border-brand-800 bg-brand-800 text-white shadow-sm'
                  : 'border-slate-300 bg-white text-brand-950 hover:bg-brand-50'
              }`}
              onClick={(event) => {
                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                if (variant === design.id) return;
                history.pushState(null, '', `?variant=${design.id}`);
                setVariant(design.id);
              }}
            >
              <span className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold ${variant === design.id ? 'bg-white text-brand-900' : 'bg-brand-100 text-brand-900'}`}>
                {design.id}
              </span>
              <span className="leading-snug">{t(design.name)}</span>
            </a>
          ))}
        </nav>
      </header>

      <section className="mx-auto max-w-[390px] px-2 sm:px-0">
        <div className="rounded-[2rem] border-4 border-slate-800 bg-slate-50 p-3.5 shadow-2xl space-y-3">
          <div className="flex items-center gap-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-800">
              <TrainFront className="h-4 w-4" />
            </span>
            <h2 className="text-sm font-extrabold text-brand-900">{t('หาคอนโดใกล้รถไฟฟ้า')}</h2>
          </div>

          {/* VARIANT 1: Color Pills + 2-Column Station Grid */}
          {variant === 1 && (
            <div className="space-y-2.5">
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {TRANSIT_LINES.map((option) => {
                  const active = option.id === line.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setLine(option)}
                      style={active ? { backgroundColor: option.color, borderColor: option.color } : undefined}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                        active ? 'text-white shadow-xs' : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: active ? '#ffffff' : option.color }}
                      />
                      <span>{t(option.label)}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-200 bg-white p-2.5">
                {line.stations.map((station) => {
                  const active = selectedStation === station;
                  return (
                    <button
                      key={station}
                      type="button"
                      onClick={() => setSelectedStation(station)}
                      className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-left text-xs font-semibold transition cursor-pointer ${
                        active ? 'border-brand-600 bg-brand-50 text-brand-900' : 'border-slate-100 bg-slate-50/70 text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      <MapPin className="h-3.5 w-3.5 shrink-0" style={{ color: line.color }} />
                      <span className="truncate">{station}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* VARIANT 2: Compact Line Chips + Vertical Station List */}
          {variant === 2 && (
            <div className="space-y-2.5">
              <div className="flex gap-2 overflow-x-auto pb-1">
                {TRANSIT_LINES.map((option) => {
                  const active = option.id === line.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setLine(option)}
                      className={`flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition cursor-pointer ${
                        active ? 'border-brand-700 bg-brand-50 text-brand-900' : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      <span className="grid h-6 w-6 place-items-center rounded-lg text-[10px] font-extrabold text-white" style={{ backgroundColor: option.color }}>
                        {option.id.toUpperCase().slice(0, 3)}
                      </span>
                      <span>{t(option.label)}</span>
                    </button>
                  );
                })}
              </div>

              <div className="max-h-64 divide-y divide-slate-100 overflow-y-auto rounded-2xl border border-slate-200 bg-white">
                {line.stations.map((station) => (
                  <button
                    key={station}
                    type="button"
                    onClick={() => setSelectedStation(station)}
                    className={`flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold cursor-pointer ${
                      selectedStation === station ? 'bg-brand-50 text-brand-900' : 'text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: line.color }} />
                      <span>{station}</span>
                    </span>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* VARIANT 3: Metro Route Timeline */}
          {variant === 3 && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="flex overflow-x-auto border-b border-slate-200 bg-slate-50/70">
                {TRANSIT_LINES.map((option) => {
                  const active = option.id === line.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setLine(option)}
                      style={active ? { borderBottomColor: option.color, color: option.color } : undefined}
                      className={`shrink-0 border-b-2 px-3.5 py-2.5 text-xs font-bold transition cursor-pointer ${
                        active ? 'bg-white' : 'border-transparent text-slate-500'
                      }`}
                    >
                      {t(option.label)}
                    </button>
                  );
                })}
              </div>

              <div className="max-h-64 overflow-y-auto p-3.5">
                <div className="relative space-y-1 pl-5">
                  <div
                    aria-hidden="true"
                    className="absolute left-[7px] top-2.5 bottom-2.5 w-1 rounded-full"
                    style={{ backgroundColor: line.color }}
                  />
                  {line.stations.map((station) => {
                    const active = selectedStation === station;
                    return (
                      <button
                        key={station}
                        type="button"
                        onClick={() => setSelectedStation(station)}
                        className={`relative flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition cursor-pointer ${
                          active ? 'bg-brand-50 text-brand-900' : 'text-slate-800 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="absolute -left-[18px] h-3.5 w-3.5 rounded-full border-2 bg-white"
                          style={{ borderColor: line.color, backgroundColor: active ? line.color : '#ffffff' }}
                        />
                        <span>{station}</span>
                        <span className="text-[10px] font-bold text-brand-700">{t('ดูห้อง')}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* VARIANT 4: Dropdown + Quick Station Chips */}
          {variant === 4 && (
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-3">
              <div className="grid grid-cols-1 gap-2">
                <select
                  value={line.id}
                  onChange={(e) => {
                    const next = TRANSIT_LINES.find((x) => x.id === e.target.value);
                    if (next) setLine(next);
                  }}
                  aria-label={t('เลือกสายรถไฟฟ้า')}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-900"
                >
                  {TRANSIT_LINES.map((option) => (
                    <option key={option.id} value={option.id}>{t(option.label)}</option>
                  ))}
                </select>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={stationQuery}
                    onChange={(e) => setStationQuery(e.target.value)}
                    placeholder={t('พิมพ์ชื่อสถานี...')}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-900"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {filteredStations.map((station) => (
                  <button
                    key={station}
                    type="button"
                    onClick={() => setSelectedStation(station)}
                    style={selectedStation === station ? { backgroundColor: line.color, borderColor: line.color, color: '#ffffff' } : undefined}
                    className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 cursor-pointer"
                  >
                    {station}
                  </button>
                ))}
              </div>
            </div>
          )}

          {selectedStation && (
            <div className="rounded-xl bg-brand-50 px-3 py-2 text-center text-xs font-bold text-brand-900">
              {t('เลือกสถานี:')} {selectedStation}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
