import { useEffect, useState } from 'react';
import { useT } from '../i18n/language';
import { HeroSearch, type HeroSearchVariant, type SearchType } from './HeroSearch';

const designs = [
  { id: 1, name: 'โค้งมนสีขาว' },
  { id: 2, name: 'แถบกระจกสีน้ำเงิน' },
  { id: 3, name: 'แยกแผงพร้อมทำเลแนะนำ' },
  { id: 4, name: 'ช่องค้นหากึ่งกลาง' },
] as const;

function readVariant(): HeroSearchVariant {
  const id = Number(new URLSearchParams(location.search).get('variant'));
  return designs.find(design => design.id === id)?.id ?? 1;
}

export function HeroSearchPreview() {
  const t = useT();
  const [variant, setVariant] = useState(readVariant);
  const [result, setResult] = useState<{ query: string; type: SearchType }>();

  useEffect(() => {
    document.title = t('พรีวิวช่องค้นหาคอนโด') + ' | CondoHub';
    const changeVariant = () => {
      setVariant(readVariant());
      setResult(undefined);
    };
    window.addEventListener('popstate', changeVariant);
    return () => window.removeEventListener('popstate', changeVariant);
  }, [t]);

  return <main className="listing-typography min-h-screen bg-page">
    <header className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-bold">{t('พรีวิวช่องค้นหาคอนโด')}</p>
        <a href="/" className="inline-flex min-h-11 items-center font-bold text-brand-800 hover:underline">{t('กลับหน้าเว็บหลัก')}</a>
      </div>
      <nav aria-label={t('เลือกแบบช่องค้นหา')} className="mt-2 grid grid-cols-2 gap-2 md:grid-cols-4">
        {designs.map(design => <a
          key={design.id}
          href={'?variant=' + design.id}
          aria-current={variant === design.id ? 'page' : undefined}
          className={`flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${variant === design.id ? 'border-brand-800 bg-brand-800 text-white' : 'border-slate-300 bg-white text-brand-950 hover:bg-brand-50'}`}
          onClick={event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            if (variant === design.id) return;
            history.pushState(null, '', '?variant=' + design.id);
            setVariant(design.id);
            setResult(undefined);
          }}
        ><span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-100 text-xs text-brand-900">{design.id}</span>{t(design.name)}</a>)}
      </nav>
    </header>
    <HeroSearch variant={variant} searchQuery="" listingType="all" onSearch={(query, type) => setResult({ query, type })} />
    <div role="status" className="mx-auto max-w-7xl px-4 py-4 text-sm sm:px-6 lg:px-8">
      {result && <p className="rounded-xl border border-brand-200 bg-white p-3 font-semibold text-brand-950">
        {t('ทดลองค้นหา {query} · {type}', { query: result.query || t('ทุกทำเล'), type: t(result.type === 'sale' ? 'ซื้อ' : result.type === 'rent' ? 'เช่า' : 'ทั้งหมด') })}
      </p>}
    </div>
  </main>;
}
