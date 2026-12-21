import { Building2, KeyRound, LayoutGrid, MapPin, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useT } from '../i18n/language';
import type { SearchType } from './HeroSearch';
import { HeroLifestyleVideo } from './HeroLifestyleVideo';

type MobileHeroVariant = 1 | 2 | 3 | 4;

const designs = [
  { id: 1, name: 'แยกวิดีโอบน + กล่องค้นหาล่าง (Split)', desc: 'วิดีโออยู่ด้านบนเต็มตา ไม่โดนบัง กล่องค้นหาอยู่ด้านล่างเกยขอบนิดเดียว' },
  { id: 2, name: 'แถบค้นหาแถวเดียวชิดล่าง (Compact Dock)', desc: 'ย่อช่องค้นหา+ตัวเลือกให้อยู่แถวเดียวชิดขอบล่าง เปิดพื้นที่วิดีโอตรงกลาง' },
  { id: 3, name: 'กระจกโปร่งแสงชิดล่าง (Frosted Glass)', desc: 'กล่องค้นหาโปร่งแสงเบลอหลัง เห็นวิดีโอทะลุได้และไม่กินพื้นที่สูง' },
  { id: 4, name: 'แท่งค้นหาแบบย่อ แตะเพื่อกาง (Tap Pill)', desc: 'โชว์แค่แท่งค้นหา 1 บรรทัดบนวิดีโอ กดแล้วค่อยกางตัวเลือกทั้งหมด' },
] as const;

const searchTypes = [
  { id: 'all', label: 'ทั้งหมด', icon: LayoutGrid },
  { id: 'sale', label: 'ซื้อ', icon: Building2 },
  { id: 'rent', label: 'เช่า', icon: KeyRound },
] as const;

function readVariant(): MobileHeroVariant {
  const id = Number(new URLSearchParams(location.search).get('variant'));
  return designs.find((d) => d.id === id)?.id ?? 1;
}

export function MobileHeroSearchPreview() {
  const t = useT();
  const [variant, setVariant] = useState<MobileHeroVariant>(readVariant);
  const [type, setType] = useState<SearchType>('all');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [result, setResult] = useState('');

  useEffect(() => {
    document.title = t('พรีวิวค้นหามือถือไม่บังวิดีโอ (4 แบบ)') + ' | CondoHub';
    const onPopState = () => setVariant(readVariant());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [t]);

  const activeDesign = designs.find((d) => d.id === variant) ?? designs[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setResult(`${t('ค้นหา')}: "${query.trim() || t('ทุกทำเล')}" (${t(type === 'sale' ? 'ซื้อ' : type === 'rent' ? 'เช่า' : 'ทั้งหมด')})`);
    setExpanded(false);
  };

  return (
    <main className="listing-typography min-h-screen bg-slate-100 pb-10">
      <header className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-base font-bold text-slate-900">{t('พรีวิวค้นหามือถือไม่บังวิดีโอ (4 แบบ)')}</p>
            <p className="text-xs text-slate-600">{t(activeDesign.desc)}</p>
          </div>
          <a href="/" className="inline-flex min-h-11 items-center text-sm font-bold text-brand-800 hover:underline">
            {t('กลับหน้าเว็บหลัก')}
          </a>
        </div>

        <nav aria-label={t('เลือกแบบค้นหามือถือ')} className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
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
                setExpanded(false);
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
        <div className="overflow-hidden rounded-[2rem] border-4 border-slate-800 bg-slate-50 shadow-2xl">
          {/* VARIANT 1: Split Video Top + Search Card Below */}
          {variant === 1 && (
            <div>
              <div className="relative isolate flex h-[230px] flex-col justify-end overflow-hidden bg-brand-950 px-4 pb-9 text-white">
                <HeroLifestyleVideo />
                <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-slate-950/80 via-slate-950/25 to-slate-950/30" />
                <h1 className="text-2xl font-extrabold leading-tight">{t('ค้นหาคอนโดที่ใช่')}</h1>
                <p className="mt-1 text-xs text-slate-200">{t('ค้นหาตามชื่อโครงการ สถานีรถไฟฟ้า หรือทำเลที่สนใจ')}</p>
              </div>
              <div className="relative z-10 -mt-5 px-3 pb-5">
                <form onSubmit={handleSubmit} className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-3 shadow-lg">
                  <div className="grid grid-cols-3 gap-1 rounded-xl bg-brand-50 p-1">
                    {searchTypes.map(({ id, label, icon: Icon }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setType(id)}
                        className={`flex h-9 items-center justify-center gap-1 rounded-lg text-xs font-bold cursor-pointer ${type === id ? 'bg-brand-700 text-white shadow-xs' : 'text-slate-600'}`}
                      >
                        <Icon className="h-3.5 w-3.5" /> {t(label)}
                      </button>
                    ))}
                  </div>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-700" />
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={t('เช่น อโศก, BTS ทองหล่อ...')}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-900"
                    />
                  </div>
                  <button type="submit" className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-brand-700 text-xs font-bold text-white cursor-pointer">
                    <Search className="h-4 w-4" /> {t('ค้นหาประกาศ')}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* VARIANT 2: Compact Single-Row Dock */}
          {variant === 2 && (
            <div className="relative isolate flex h-[320px] flex-col justify-between overflow-hidden bg-brand-950 p-4 text-white">
              <HeroLifestyleVideo />
              <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-b from-slate-950/65 via-transparent to-slate-950/80" />
              <div>
                <h1 className="text-2xl font-extrabold">{t('ค้นหาคอนโดที่ใช่')}</h1>
                <p className="mt-1 text-xs text-slate-200">{t('โครงการ สถานีรถไฟฟ้า หรือทำเลที่คุณสนใจ')}</p>
              </div>
              <form onSubmit={handleSubmit} className="flex items-center gap-1.5 rounded-full bg-white p-1.5 shadow-xl">
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as SearchType)}
                  aria-label={t('ประเภทประกาศ')}
                  className="h-9 shrink-0 rounded-full bg-brand-50 px-2.5 text-xs font-bold text-brand-900"
                >
                  <option value="all">{t('ทั้งหมด')}</option>
                  <option value="sale">{t('ซื้อ')}</option>
                  <option value="rent">{t('เช่า')}</option>
                </select>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('โครงการ / BTS...')}
                  className="h-9 min-w-0 flex-1 bg-transparent px-1.5 text-xs text-slate-900 focus:outline-none"
                />
                <button type="submit" aria-label={t('ค้นหา')} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-700 text-white cursor-pointer">
                  <Search className="h-4 w-4" />
                </button>
              </form>
            </div>
          )}

          {/* VARIANT 3: Frosted Glass Bottom Bar */}
          {variant === 3 && (
            <div className="relative isolate flex h-[340px] flex-col justify-between overflow-hidden bg-brand-950 p-4 text-white">
              <HeroLifestyleVideo />
              <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-b from-slate-950/60 via-transparent to-slate-950/70" />
              <div>
                <h1 className="text-2xl font-extrabold">{t('ค้นหาคอนโดที่ใช่')}</h1>
                <p className="mt-1 text-xs text-slate-200">{t('ค้นหาตามชื่อโครงการหรือสถานีรถไฟฟ้า')}</p>
              </div>
              <form onSubmit={handleSubmit} className="space-y-2 rounded-2xl border border-white/30 bg-white/75 p-2.5 text-slate-900 backdrop-blur-md shadow-xl">
                <div className="flex gap-1">
                  {searchTypes.map(({ id, label }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setType(id)}
                      className={`rounded-full px-3 py-1 text-[11px] font-bold cursor-pointer ${type === id ? 'bg-brand-700 text-white' : 'bg-white/70 text-slate-700'}`}
                    >
                      {t(label)}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t('เช่น อโศก, พระราม 9...')}
                    className="h-9 min-w-0 flex-1 rounded-xl bg-white px-3 text-xs text-slate-900"
                  />
                  <button type="submit" aria-label={t('ค้นหา')} className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-700 text-white cursor-pointer">
                    <Search className="h-4 w-4" />
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* VARIANT 4: Tap-to-Expand Pill */}
          {variant === 4 && (
            <div className="relative isolate flex h-[320px] flex-col justify-between overflow-hidden bg-brand-950 p-4 text-white">
              <HeroLifestyleVideo />
              <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-b from-slate-950/60 via-transparent to-slate-950/75" />
              <div>
                <h1 className="text-2xl font-extrabold">{t('ค้นหาคอนโดที่ใช่')}</h1>
                <p className="mt-1 text-xs text-slate-200">{t('วิดีโอโล่งเต็มตา แตะแถบด้านล่างเพื่อค้นหา')}</p>
              </div>

              {!expanded ? (
                <button
                  type="button"
                  onClick={() => setExpanded(true)}
                  className="flex h-11 w-full items-center gap-2.5 rounded-full bg-white px-4 text-left text-xs font-semibold text-slate-500 shadow-xl cursor-pointer"
                >
                  <Search className="h-4 w-4 text-brand-700" />
                  <span>{t('ค้นหาโครงการ, BTS, ทำเล...')}</span>
                </button>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-2 rounded-2xl bg-white p-3 text-slate-900 shadow-2xl">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">{t('ค้นหาคอนโด')}</span>
                    <button type="button" onClick={() => setExpanded(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-1 rounded-xl bg-brand-50 p-1">
                    {searchTypes.map(({ id, label }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setType(id)}
                        className={`rounded-lg py-1.5 text-xs font-bold cursor-pointer ${type === id ? 'bg-brand-700 text-white' : 'text-slate-600'}`}
                      >
                        {t(label)}
                      </button>
                    ))}
                  </div>
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t('เช่น อโศก...')}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900"
                  />
                  <button type="submit" className="h-9 w-full rounded-xl bg-brand-700 text-xs font-bold text-white cursor-pointer">
                    {t('ค้นหาประกาศ')}
                  </button>
                </form>
              )}
            </div>
          )}

          <div className="bg-white p-4 text-center text-xs text-slate-500">
            {result ? <p className="font-bold text-brand-800">{result}</p> : <p>{t('พื้นที่แสดงหมวดหมู่คอนโดด้านล่าง')}</p>}
          </div>
        </div>
      </section>
    </main>
  );
}
