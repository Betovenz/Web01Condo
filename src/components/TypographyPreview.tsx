import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchListings } from '../api/condoApi';
import type { CondoListing, ListingType } from '../types/condo';
import { enrichListingMeta } from '../utils/format';
import { CondoCard } from './CondoCard';
import './TypographyPreview.css';

const samples = [
  { id: 'original', short: 'Prompt เดิม', name: 'Prompt · ปัจจุบัน', details: 'ชื่อห้อง 16 px / 22 px · สเปก 12 px / 16 px' },
  { id: 'prompt', short: 'Prompt ปรับ', name: 'Prompt · ปรับขนาด', details: 'ชื่อห้อง 16 px / 26 px · สเปก 14 px / 22 px' },
  { id: 'noto', short: 'Noto Sans Thai', name: 'Noto Sans Thai · ปรับขนาด', details: 'ชื่อห้อง 16 px / 26 px · สเปก 14 px / 22 px' },
] as const;

type SampleId = (typeof samples)[number]['id'];

const preferredProjects: Record<ListingType, string> = {
  rent: 'Chapter Charoennakhon - Riverside',
  sale: 'Life Sathorn Sierra',
};

export function TypographyPreview() {
  const [listings, setListings] = useState<CondoListing[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [type, setType] = useState<ListingType>('rent');
  const [sampleId, setSampleId] = useState<SampleId>('original');
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    fetchListings()
      .then((items) => {
        if (active) setListings(items.map(enrichListingMeta));
      })
      .catch(() => {
        if (active) setLoadFailed(true);
      });
    return () => { active = false; };
  }, [attempt]);

  const matching = listings?.filter((item) => item.type === type && item.status === 'active');
  const listing = matching?.find((item) => item.projectName === preferredProjects[type]) ?? matching?.[0];

  return (
    <main lang="th" className="typography-preview mx-auto w-full max-w-6xl px-4 pb-12 pt-6 sm:px-6 sm:pt-9">
      <header className="mb-6 border-b border-slate-200 pb-5">
        <a href="/" className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand-800 hover:underline">
          <ArrowLeft aria-hidden="true" size={18} />
          กลับหน้า CondoHub
        </a>
        <h1 className="typography-preview-title font-bold text-slate-950">
          เปรียบเทียบฟอนต์บนการ์ดคอนโด
        </h1>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-slate-700">
          ทุกแบบใช้ประกาศเดียวกัน ส่วน Prompt ปรับกับ Noto Sans Thai ใช้ขนาดและระยะบรรทัดเท่ากัน
        </p>
      </header>

      <label className="mb-4 flex flex-wrap items-center gap-3 font-medium text-slate-800">
        ตัวอย่างประกาศ
        <select
          value={type}
          onChange={(event) => setType(event.target.value === 'sale' ? 'sale' : 'rent')}
          className="min-h-11 rounded-xl border border-slate-400 bg-white px-3 text-base text-slate-900"
        >
          <option value="rent">ให้เช่า</option>
          <option value="sale">ขาย</option>
        </select>
      </label>

      <fieldset className="mb-5 min-w-0 lg:hidden">
        <legend className="mb-2 font-medium text-slate-800">เลือกฟอนต์และขนาด</legend>
        <div className="grid grid-cols-3 gap-1.5">
          {samples.map((sample) => (
            <label key={sample.id} className="typography-preview-choice">
              <input
                type="radio"
                name="typography-sample"
                checked={sampleId === sample.id}
                onChange={() => setSampleId(sample.id)}
              />
              <span>{sample.short}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {loadFailed ? (
        <div role="alert" className="space-y-2 rounded-xl border border-slate-300 bg-white p-4">
          <p>โหลดประกาศตัวอย่างไม่สำเร็จ</p>
          <button type="button" className="min-h-11 font-semibold text-brand-800 underline" onClick={() => {
            setLoadFailed(false);
            setAttempt((value) => value + 1);
          }}>ลองโหลดอีกครั้ง</button>
        </div>
      ) : !listings ? (
        <p role="status">กำลังโหลดประกาศตัวอย่าง…</p>
      ) : !listing ? (
        <p role="status">ไม่มีประกาศ{type === 'sale' ? 'ขาย' : 'เช่า'}ที่เปิดอยู่ ลองเปลี่ยนประเภทประกาศ</p>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-3">
          {samples.map((sample) => (
            <section
              key={sample.id}
              aria-labelledby={`sample-${sample.id}`}
              className={`mx-auto w-full min-w-0 max-w-sm ${sampleId === sample.id ? '' : 'hidden lg:block'}`}
            >
              <h2 id={`sample-${sample.id}`} className="font-semibold leading-relaxed text-slate-900">{sample.name}</h2>
              <p className="mb-3 text-sm leading-relaxed text-slate-700">{sample.details}</p>
              <div className={sample.id === 'original' ? undefined : `typography-card-refined typography-card-${sample.id}`}>
                <CondoCard
                  key={listing.id}
                  listing={listing}
                  isFavorite={favorites.includes(listing.id)}
                  onToggleFavorite={(id) => setFavorites((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])}
                />
              </div>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
