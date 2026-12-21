import { ArrowLeft, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { QUICK_SHORTCUTS } from '../data/homeCategories';
import { CategoryShortcut } from './CategoryShortcut';

const designs = [
  { id: 'tint', title: 'วงกลมสีสด', detail: 'ภาพสีใหญ่ขึ้นบนวงกลมสีอ่อน ขอบชัดใกล้เคียงแบบในรูป' },
  { id: 'ring', title: 'วงแหวนสีสด', detail: 'สีประจำหมวดอยู่รอบวง ส่วนกลางสีขาวให้ภาพเด่น' },
  { id: 'raised', title: 'ปุ่มกลมยกขอบ', detail: 'ขอบล่างมีมิติและยุบลงเล็กน้อยตอนกด' },
  { id: 'duo', title: 'เหรียญสองสี', detail: 'วงกลมแบ่งสีสองโทน มีแผ่นวงกลมเล็กรองไอคอนตรงกลาง' },
] as const;

function CategoryOption({ design, number }: { design: (typeof designs)[number]; number: number }) {
  const [selected, setSelected] = useState('');
  const [expanded, setExpanded] = useState(false);
  const categoryCount = QUICK_SHORTCUTS.length;
  const categories = expanded ? QUICK_SHORTCUTS : QUICK_SHORTCUTS.slice(0, 8);
  return (
    <section id={`category-${number}`} aria-labelledby={`category-title-${number}`} className="min-w-0 scroll-mt-8 border-t border-slate-300 pt-5">
      <div className="mb-3.5 flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-100 text-sm font-extrabold text-brand-950">{number}</span>
        <div>
          <h2 id={`category-title-${number}`} className="text-xl font-extrabold text-slate-950">{design.title}</h2>
          <p className="text-sm leading-relaxed text-slate-600">{design.detail}</p>
        </div>
      </div>
      <div id={`category-grid-${number}`} className="category-option-grid">
        {categories.map((category) => (
          <CategoryShortcut
            key={category.id}
            category={category}
            label={category.label}
            detail={category.sub}
            variant={design.id}
            selected={selected === category.id}
            onClick={() => setSelected(selected === category.id ? '' : category.id)}
          />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
        <button type="button" aria-expanded={expanded} aria-controls={`category-grid-${number}`}
          onClick={() => setExpanded(!expanded)} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg text-sm font-bold text-brand-800 hover:underline">
          {expanded ? 'แสดงน้อยลง' : `ดูครบ ${categoryCount} หมวด`}
          <ChevronDown size={15} aria-hidden="true" className={expanded ? 'rotate-180' : undefined} />
        </button>
        <p role="status" className="text-sm text-slate-700">
          {selected && `เลือกแล้ว: ${QUICK_SHORTCUTS.find(({ id }) => id === selected)?.label}`}
        </p>
      </div>
    </section>
  );
}

export function CategoryDesignPreview() {
  return (
    <main lang="th" className="listing-typography min-h-screen bg-slate-50 px-4 py-6 sm:px-6 sm:py-9">
      <div className="mx-auto max-w-6xl space-y-7">
        <header>
          <a href="/Common" className="inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-bold text-brand-800 hover:underline">
            <ArrowLeft size={16} aria-hidden="true" />กลับหน้า CondoHub
          </a>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-950 sm:text-3xl">เลือกดีไซน์ไอคอนหมวดคอนโด</h1>
          <nav aria-label="เลือกดูแบบ" className="mt-4 flex flex-wrap gap-2">
            {designs.map(({ id }, index) => (
              <a key={id} href={`#category-${index + 1}`} className="inline-flex min-h-10 items-center rounded-xl border border-slate-300 bg-white px-3 text-sm font-bold text-brand-800 hover:border-brand-600 hover:bg-brand-50">แบบ {index + 1}</a>
            ))}
          </nav>
        </header>
        {designs.map((design, index) => <CategoryOption key={design.id} design={design} number={index + 1} />)}
      </div>
    </main>
  );
}
