import { ArrowLeft, ArrowRight, Check, ChevronDown, MapPin, Search, TrainFront } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { TRANSIT_LINES, type TransitLine } from '../data/transit';
import { translate } from '../i18n/language';
import { TransitLinePicker } from './HomeSearchTools';

type StationChoice = { selected: string; onStation: (station: string) => void };

const allStations = [...new Set(TRANSIT_LINES.flatMap((line) => line.stations))];

function StationButton({ name, selected, onStation, compact = false }: { name: string; compact?: boolean } & StationChoice) {
  const active = selected === name;
  return (
    <button type="button" aria-pressed={active} onClick={() => onStation(name)}
      className={`flex min-h-11 min-w-0 items-center justify-between gap-2 rounded-xl text-left text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-brand-700 ${compact ? 'px-2.5' : 'border px-3'} ${active ? 'border-brand-700 bg-brand-50 text-brand-950' : compact ? 'text-slate-800 hover:bg-slate-100' : 'border-slate-200 bg-white text-slate-800 hover:border-brand-500 hover:bg-brand-50'}`}>
      <span className="min-w-0">{name}</span>
      {active ? <Check aria-hidden="true" className="size-4 shrink-0 text-brand-800" /> : <ArrowRight aria-hidden="true" className="size-3.5 shrink-0 text-slate-500" />}
    </button>
  );
}

function DirectoryDesign(choice: StationChoice) {
  return (
    <div className="grid gap-3 lg:grid-cols-3">
      {TRANSIT_LINES.map((line) => (
        <div key={line.id} className="min-w-0 overflow-hidden rounded-2xl border border-slate-300 bg-white">
          <h3 className="flex min-h-16 items-center gap-2.5 px-3.5 py-2 text-sm font-bold text-slate-950" style={{ backgroundColor: `color-mix(in srgb, ${line.color} 10%, white)` }}>
            <span className="h-6 w-1 shrink-0 rounded-full" style={{ backgroundColor: line.color }} aria-hidden="true" />{line.label}
          </h3>
          <div className="grid grid-cols-2 gap-1 p-2 min-[720px]:grid-cols-3 lg:grid-cols-2">
            {line.stations.map((station) => <StationButton key={station} name={station} {...choice} compact />)}
          </div>
        </div>
      ))}
    </div>
  );
}

function AccordionDesign(choice: StationChoice) {
  const [expanded, setExpanded] = useState<TransitLine['id'] | null>(TRANSIT_LINES[0].id);
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-300 bg-white">
      {TRANSIT_LINES.map((line) => {
        const open = line.id === expanded;
        return (
          <div key={line.id} className="border-b border-slate-200 last:border-b-0">
            <h3>
              <button type="button" aria-expanded={open} aria-controls={`preview-accordion-${line.id}`}
                onClick={() => setExpanded(open ? null : line.id)}
                className={`flex min-h-14 w-full items-center gap-3 px-3.5 py-2 text-left text-sm font-bold focus-visible:outline-offset-[-3px] sm:px-5 ${open ? 'bg-slate-50 text-brand-950' : 'text-slate-900 hover:bg-slate-50'}`}>
                <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg" style={{ color: line.color, backgroundColor: `color-mix(in srgb, ${line.color} 10%, white)` }}><TrainFront size={16} /></span>
                <span className="min-w-0 flex-1">{line.label}</span>
                <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">{line.stations.length} สถานี</span>
                <ChevronDown aria-hidden="true" className={`size-4 shrink-0 text-slate-600 ${open ? 'rotate-180' : ''}`} />
              </button>
            </h3>
            <div id={`preview-accordion-${line.id}`} hidden={!open}>
              <div className="grid grid-cols-2 gap-1 border-t border-slate-100 p-2.5 sm:grid-cols-3 sm:px-5 lg:grid-cols-4">
                {line.stations.map((station) => <StationButton key={station} name={station} {...choice} compact />)}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function SearchDesign({ selected, onStation }: StationChoice) {
  const [value, setValue] = useState('');
  const query = value.trim().toLocaleLowerCase();
  const results = query
    ? allStations.filter((name) => name.toLocaleLowerCase().includes(query) || translate('en', name).toLowerCase().includes(query))
    : allStations.slice(0, 6);
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-6">
      <label htmlFor="preview-station-search" className="text-sm font-bold text-slate-900">ชื่อสถานี</label>
      <div className="mt-1.5 flex min-h-12 items-center gap-2.5 rounded-xl border border-slate-400 bg-slate-50 px-3 focus-within:ring-2 focus-within:ring-brand-700 sm:max-w-2xl">
        <Search size={18} aria-hidden="true" className="shrink-0 text-brand-800" />
        <input id="preview-station-search" type="search" value={value} onChange={(event) => setValue(event.target.value)}
          placeholder="เช่น อโศก หรือ Asok" className="min-h-12 min-w-0 flex-1 bg-transparent text-base text-slate-950 placeholder:text-slate-600 focus-visible:outline-none" />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {results.map((name) => {
          const active = selected === name;
          return (
            <button key={name} type="button" aria-pressed={active} onClick={() => onStation(name)}
              className={`flex min-h-11 min-w-0 items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-sm font-semibold ${active ? 'border-brand-700 bg-brand-50 text-brand-950' : 'border-slate-200 text-slate-800 hover:border-brand-500 hover:bg-brand-50'}`}>
              <MapPin aria-hidden="true" className="size-3.5 shrink-0 text-brand-800" />
              <span className="min-w-0 flex-1">{name}</span>
              {active && <Check aria-hidden="true" className="size-4 shrink-0" />}
            </button>
          );
        })}
      </div>
      {results.length === 0 && <p role="status" className="mt-1 text-sm text-slate-700">ไม่พบสถานีที่ตรงกับคำค้น</p>}
    </div>
  );
}

function PreviewOption({ id, title, detail, children }: {
  id: number;
  title: string;
  detail: string;
  children: (choice: StationChoice) => ReactNode;
}) {
  const [selected, setSelected] = useState('');
  return (
    <section id={`option-${id}`} aria-labelledby={`preview-title-${id}`} className="min-w-0 scroll-mt-12 border-t border-slate-200 pt-5">
      <div className="mb-3 flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-100 text-sm font-extrabold text-brand-950">{id}</span>
        <div>
          <h2 id={`preview-title-${id}`} className="text-xl font-extrabold text-slate-950">{title}</h2>
          <p className="text-sm leading-relaxed text-slate-600">{detail}</p>
        </div>
      </div>
      {children({ selected, onStation: setSelected })}
      <p role="status" className="sr-only">{selected ? `สถานีที่เลือก ${selected}` : ''}</p>
    </section>
  );
}

export function TransitDesignPreview() {
  return (
    <main lang="th" className="listing-typography min-h-screen bg-slate-50 px-4 py-6 text-slate-900 sm:px-6 sm:py-9">
      <div className="mx-auto max-w-6xl space-y-7">
        <header>
          <a href="/Common" className="inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-bold text-brand-800 hover:underline">
            <ArrowLeft size={16} aria-hidden="true" />กลับหน้า CondoHub
          </a>
          <h1 className="mt-2 flex items-center gap-3 text-2xl font-extrabold text-slate-950 sm:text-3xl">
            <MapPin aria-hidden="true" size={26} className="shrink-0 text-brand-800" />เลือกแบบค้นหาคอนโดใกล้รถไฟฟ้า
          </h1>
          <nav aria-label="เลือกดูแบบ" className="mt-4 flex flex-wrap gap-2">
            {[1, 2, 3, 4].map((id) => <a key={id} href={`#option-${id}`} className="inline-flex min-h-10 items-center rounded-xl border border-slate-300 bg-white px-3 text-sm font-bold text-brand-800 hover:border-brand-600 hover:bg-brand-50">แบบ {id}</a>)}
          </nav>
        </header>
        <PreviewOption id={1} title="เลือกสายด้านบน" detail="เปลี่ยนสายแล้วเห็นปุ่มสถานีในตารางด้านล่าง">
          {(choice) => <TransitLinePicker selectedStation={choice.selected} onStation={choice.onStation} language="th" />}
        </PreviewOption>
        <PreviewOption id={2} title="ดูทุกสายพร้อมกัน" detail="เห็นรายชื่อสถานีแยกตามสาย เลือกสถานีได้ทันที">
          {(choice) => <DirectoryDesign {...choice} />}
        </PreviewOption>
        <PreviewOption id={3} title="พับและกางตามสาย" detail="เปิดดูทีละสาย พร้อมจำนวนสถานีที่เลือกได้">
          {(choice) => <AccordionDesign {...choice} />}
        </PreviewOption>
        <PreviewOption id={4} title="พิมพ์ชื่อสถานี" detail="ค้นด้วยชื่อไทยหรืออังกฤษ หรือเลือกจากรายการด้านล่าง">
          {(choice) => <SearchDesign {...choice} />}
        </PreviewOption>
      </div>
    </main>
  );
}
