import {
  CheckCircle2,
  Crown,
  Edit3,
  Eye,
  Heart,
  Monitor,
  Plus,
  Rocket,
  Search,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { SEED_LISTINGS } from '../../server/seedData';
import { useT } from '../i18n/language';
import type { CondoListing } from '../types/condo';
import { formatBaht } from '../utils/format';

type MyListingsVariant = 1 | 2 | 3 | 4;

const designs = [
  { id: 1, name: 'แดชบอร์ดผู้ขาย + แถวจัดการ (List Rows)', desc: 'เห็นสถิติรวมด้านบน และแถวจัดการแต่ละห้องพร้อมปุ่ม แก้ไข / โปรโมท / ปิดประกาศ' },
  { id: 2, name: 'การ์ดภาพ + แถบปุ่มจัดการด้านล่าง (Grid)', desc: 'โชว์รูปใหญ่ชัดเจน พร้อมแถบปุ่ม 3 ปุ่มด้านล่างแต่ละการ์ด กดง่ายทั้ง PC และมือถือ' },
  { id: 3, name: 'ค้นหา + ตัวกรองสถานะละเอียด (Filter View)', desc: 'มีช่องค้นหา + ตัวกรอง ขาย/เช่า/เปิดอยู่/ปิดแล้ว พร้อมตัวเลขยอดดูและเซฟโปรด' },
  { id: 4, name: 'โควตาแพ็กเกจเด่น + การ์ดกะทัดรัด (Compact)', desc: 'เน้นโควตา Premium ด้านบน และรายการขนาดกะทัดรัด กวาดสายตาไว ไม่ต้องเลื่อนยาว' },
] as const;

function readVariant(): MyListingsVariant {
  const id = Number(new URLSearchParams(location.search).get('variant'));
  return designs.find((d) => d.id === id)?.id ?? 1;
}

export function MyListingsDesignPreview() {
  const t = useT();
  const [variant, setVariant] = useState<MyListingsVariant>(readVariant);
  const [viewport, setViewport] = useState<'pc' | 'mobile'>('pc');
  const [items, setItems] = useState<CondoListing[]>(() => SEED_LISTINGS.slice(0, 4));
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'closed'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'sale' | 'rent'>('all');
  const [query, setQuery] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    document.title = t('พรีวิวหน้าประกาศของฉัน (4 แบบ)') + ' | CondoHub';
    const onPopState = () => setVariant(readVariant());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [t]);

  const isMobile = viewport === 'mobile';

  const filteredItems = items.filter((item) => {
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    if (typeFilter !== 'all' && item.type !== typeFilter) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      if (!item.projectName.toLowerCase().includes(q) && !item.title.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const toggleStatus = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: item.status === 'active' ? 'closed' : 'active' }
          : item
      )
    );
  };

  const activeCount = items.filter((i) => i.status === 'active').length;
  const getMockViews = (index: number) => 420 + index * 185;
  const totalViews = items.reduce((sum, _, idx) => sum + getMockViews(idx), 0);
  const activeDesign = designs.find((d) => d.id === variant) ?? designs[0];

  return (
    <main className="listing-typography min-h-screen bg-slate-100 pb-10">
      <header className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-base font-bold text-slate-900">{t('พรีวิวหน้าประกาศของฉัน (4 แบบ · PC & มือถือ)')}</p>
            <p className="text-xs text-slate-600">{t(activeDesign.desc)}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="inline-flex rounded-xl border border-slate-300 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setViewport('pc')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${viewport === 'pc' ? 'bg-brand-700 text-white' : 'text-slate-600'}`}
              >
                <Monitor className="h-3.5 w-3.5" /> PC
              </button>
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${viewport === 'mobile' ? 'bg-brand-700 text-white' : 'text-slate-600'}`}
              >
                <Smartphone className="h-3.5 w-3.5" /> {t('มือถือ')}
              </button>
            </div>
            <a href="/" className="inline-flex min-h-11 items-center text-sm font-bold text-brand-800 hover:underline">
              {t('กลับหน้าเว็บหลัก')}
            </a>
          </div>
        </div>

        <nav aria-label={t('เลือกแบบหน้าประกาศของฉัน')} className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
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

      <section className={`mx-auto transition-all ${isMobile ? 'max-w-[390px] px-2' : 'max-w-7xl px-4 sm:px-6 lg:px-8'}`}>
        <div className={isMobile ? 'h-[690px] overflow-y-auto rounded-[2rem] border-4 border-slate-800 bg-slate-50 p-3 shadow-2xl space-y-3' : 'space-y-4'}>
          {toast && (
            <div className="flex items-center justify-between rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-bold text-brand-900">
              <span>{toast}</span>
              <button type="button" onClick={() => setToast('')} className="hover:underline cursor-pointer">{t('ปิด')}</button>
            </div>
          )}

          {/* VARIANT 1: Seller List Rows */}
          {variant === 1 && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-3.5">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">{t('ประกาศของฉัน')} ({items.length})</h2>
                  <p className="text-xs text-slate-500">{t('เปิดอยู่')} {activeCount} · {t('ยอดเข้าชมรวม')} {totalViews.toLocaleString()}</p>
                </div>
                <button type="button" onClick={() => setToast(t('เปิดฟอร์มลงประกาศใหม่'))} className="inline-flex h-9 items-center gap-1 rounded-xl bg-brand-700 px-3 text-xs font-bold text-white cursor-pointer">
                  <Plus className="h-3.5 w-3.5" /> {t('ลงประกาศใหม่')}
                </button>
              </div>

              <div className="space-y-2.5">
                {filteredItems.map((item) => (
                  <div key={item.id} className={`flex gap-3 rounded-2xl border border-slate-200 bg-white p-3 ${isMobile ? 'flex-col' : 'items-center justify-between'}`}>
                    <div className="flex min-w-0 items-center gap-3">
                      <img src={item.images[0]} alt="" className="h-16 w-20 shrink-0 rounded-xl object-cover" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold text-white ${item.type === 'sale' ? 'bg-amber-500' : 'bg-emerald-600'}`}>
                            {item.type === 'sale' ? t('ขาย') : t('เช่า')}
                          </span>
                          <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${item.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                            {item.status === 'active' ? t('เปิดอยู่') : t('ปิดแล้ว')}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-xs font-bold text-slate-900">{item.projectName}</p>
                        <p className="text-xs font-extrabold text-brand-700">{formatBaht(item.price)}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button type="button" onClick={() => setToast(t('แก้ไข {name}', { name: item.projectName }))} className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                        <Edit3 className="h-3.5 w-3.5" /> {t('แก้ไข')}
                      </button>
                      <button type="button" onClick={() => setToast(t('โปรโมท {name}', { name: item.projectName }))} className="inline-flex h-9 items-center gap-1 rounded-xl bg-brand-50 px-2.5 text-xs font-bold text-brand-800 hover:bg-brand-100 cursor-pointer">
                        <Rocket className="h-3.5 w-3.5" /> {t('โปรโมท')}
                      </button>
                      <button type="button" onClick={() => toggleStatus(item.id)} className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                        <CheckCircle2 className="h-3.5 w-3.5" /> {item.status === 'active' ? t('ปิดประกาศ') : t('เปิดใหม่')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* VARIANT 2: Visual Grid + Action Footer */}
          {variant === 2 && (
            <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
              {filteredItems.map((item, idx) => (
                <div key={item.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
                  <div className="relative aspect-16/10 bg-slate-200">
                    <img src={item.images[0]} alt="" className="h-full w-full object-cover" />
                    <span className={`absolute left-2.5 top-2.5 rounded-lg px-2 py-0.5 text-[10px] font-bold text-white ${item.status === 'active' ? 'bg-emerald-600' : 'bg-slate-700'}`}>
                      {item.status === 'active' ? t('กำลังประกาศ') : t('ปิดแล้ว')}
                    </span>
                  </div>
                  <div className="p-3">
                    <p className="text-base font-extrabold text-brand-700">{formatBaht(item.price)}</p>
                    <p className="mt-0.5 truncate text-xs font-bold text-slate-900">{item.projectName}</p>
                    <p className="mt-1 flex items-center gap-3 text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1"><Eye className="h-3 w-3" /> {getMockViews(idx)}</span>
                      <span>{item.areaSqm} ตร.ม.</span>
                    </p>
                  </div>
                  <div className="grid grid-cols-3 divide-x divide-slate-100 border-t border-slate-100 bg-slate-50/70">
                    <button type="button" onClick={() => setToast(t('แก้ไข {name}', { name: item.projectName }))} className="py-2.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer">
                      {t('แก้ไข')}
                    </button>
                    <button type="button" onClick={() => setToast(t('ยิงแอด {name}', { name: item.projectName }))} className="py-2.5 text-[11px] font-bold text-brand-700 hover:bg-brand-50 cursor-pointer">
                      {t('ยิงแอด')}
                    </button>
                    <button type="button" onClick={() => toggleStatus(item.id)} className="py-2.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer">
                      {item.status === 'active' ? t('ปิด') : t('เปิด')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* VARIANT 3: Filter & Search View */}
          {variant === 3 && (
            <>
              <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-3.5">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t('ค้นหาชื่อโครงการหรือประกาศของฉัน...')}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-900"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(['all', 'active', 'closed'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStatusFilter(s)}
                      className={`rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${statusFilter === s ? 'bg-brand-700 text-white' : 'bg-slate-100 text-slate-600'}`}
                    >
                      {s === 'all' ? t('ทุกสถานะ') : s === 'active' ? t('เปิดอยู่') : t('ปิดแล้ว')}
                    </button>
                  ))}
                  {(['all', 'sale', 'rent'] as const).map((tp) => (
                    <button
                      key={tp}
                      type="button"
                      onClick={() => setTypeFilter(tp)}
                      className={`rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${typeFilter === tp ? 'bg-slate-900 text-white' : 'border border-slate-200 text-slate-600'}`}
                    >
                      {tp === 'all' ? t('ขาย+เช่า') : tp === 'sale' ? t('ขาย') : t('เช่า')}
                    </button>
                  ))}
                </div>
              </div>

              <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
                {filteredItems.map((item, idx) => (
                  <div key={item.id} className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-3">
                    <img src={item.images[0]} alt="" className="h-20 w-24 shrink-0 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-slate-900">{item.projectName}</p>
                      <p className="text-sm font-extrabold text-brand-700">{formatBaht(item.price)}</p>
                      <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1"><Eye className="h-3 w-3" /> {getMockViews(idx)}</span>
                        <span className="inline-flex items-center gap-1"><Heart className="h-3 w-3 text-rose-500" /> 14</span>
                      </div>
                      <div className="mt-2 flex gap-1.5">
                        <button type="button" onClick={() => setToast(t('แก้ไข {name}', { name: item.projectName }))} className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 cursor-pointer">{t('แก้ไข')}</button>
                        <button type="button" onClick={() => setToast(t('ลบ {name}', { name: item.projectName }))} className="rounded-lg bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-700 cursor-pointer"><Trash2 className="h-3 w-3" /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* VARIANT 4: Quota Banner + Compact Manager */}
          {variant === 4 && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-linear-to-r from-brand-800 to-brand-950 p-4 text-white">
                <div className="flex items-center gap-2.5">
                  <Crown className="h-6 w-6 shrink-0 text-amber-400" />
                  <div>
                    <p className="text-xs font-bold">Premium · {t('ลงประกาศไม่จำกัด')}</p>
                    <p className="text-[11px] text-brand-200">{t('เปิดอยู่')} {activeCount} {t('รายการ')}</p>
                  </div>
                </div>
                <button type="button" onClick={() => setToast(t('เปิดฟอร์มลงประกาศใหม่'))} className="rounded-xl bg-white px-3 py-2 text-xs font-bold text-brand-950 cursor-pointer">
                  + {t('เพิ่มประกาศ')}
                </button>
              </div>

              <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                {filteredItems.map((item, idx) => (
                  <div key={item.id} className="flex items-center justify-between gap-3 p-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <img src={item.images[0]} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-slate-900">{item.projectName}</p>
                        <p className="text-[11px] text-slate-500">{formatBaht(item.price)} · {getMockViews(idx)} {t('วิว')}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button type="button" onClick={() => toggleStatus(item.id)} className={`rounded-lg px-2 py-1 text-[10px] font-bold cursor-pointer ${item.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                        {item.status === 'active' ? t('เปิดอยู่') : t('ปิด')}
                      </button>
                      <button type="button" onClick={() => setToast(t('แก้ไข {name}', { name: item.projectName }))} className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer">
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
