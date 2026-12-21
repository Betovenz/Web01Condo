import {
  BarChart3,
  CheckCircle2,
  Coins,
  Eye,
  Flame,
  Megaphone,
  Monitor,
  MousePointerClick,
  Rocket,
  Smartphone,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { SEED_LISTINGS } from '../../server/seedData';
import { BOOST_PACKAGES, INITIAL_ADS_CAMPAIGNS } from '../data/platformMock';
import { useT } from '../i18n/language';
import type { AdsCampaign } from '../types/platform';
import { formatBaht } from '../utils/format';

type AdsVariant = 1 | 2 | 3 | 4;

const designs = [
  { id: 1, name: 'สตูดิโอ 2 ฝั่ง + พรีวิวเรียลไทม์', desc: 'ฝั่งซ้ายเลือกประกาศและแพ็กเกจ ฝั่งขวาเห็นตัวอย่างการ์ดจริงพร้อมสถิติ' },
  { id: 2, name: 'เปรียบเทียบแพ็กเกจ 3 คอลัมน์ + ตาราง', desc: 'เทียบแพ็กเกจ HOT / Spotlight ชัดเจนด้านบน พร้อมรายการแคมเปญด้านล่าง' },
  { id: 3, name: 'ขั้นตอน 1-2-3 (Step Booster)', desc: 'แบ่ง 3 ขั้นตอนทีละสเต็ป เลือกห้อง → เลือกแพ็กเกจ → กดโปรโมท' },
  { id: 4, name: 'แท็บสลับ สร้างแคมเปญ / ติดตามผล', desc: 'แยกแท็บสร้างโฆษณากับแท็บดูผลลัพธ์ ลดความรกบนจอทั้ง PC และมือถือ' },
] as const;

function readVariant(): AdsVariant {
  const id = Number(new URLSearchParams(location.search).get('variant'));
  return designs.find((d) => d.id === id)?.id ?? 1;
}

export function AdsDesignPreview() {
  const t = useT();
  const [variant, setVariant] = useState<AdsVariant>(readVariant);
  const [viewport, setViewport] = useState<'pc' | 'mobile'>('pc');
  const [credits, setCredits] = useState(650);
  const [campaigns, setCampaigns] = useState<AdsCampaign[]>(INITIAL_ADS_CAMPAIGNS);
  const sampleListings = SEED_LISTINGS.slice(0, 4);
  const [selectedListingId, setSelectedListingId] = useState(sampleListings[0]?.id ?? '');
  const [selectedPkgId, setSelectedPkgId] = useState<string>(BOOST_PACKAGES[0]?.id ?? 'hot-3');
  const [v3Step, setV3Step] = useState<1 | 2 | 3>(1);
  const [v4Tab, setV4Tab] = useState<'create' | 'active'>('create');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    document.title = t('พรีวิวหน้าจัดการโฆษณา (4 แบบ)') + ' | CondoHub';
    const onPopState = () => setVariant(readVariant());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [t]);

  const selectedListing = sampleListings.find((l) => l.id === selectedListingId) ?? sampleListings[0];
  const selectedPkg = BOOST_PACKAGES.find((p) => p.id === selectedPkgId) ?? BOOST_PACKAGES[0];
  const isMobile = viewport === 'mobile';

  const handleLaunchBoost = () => {
    if (!selectedListing || !selectedPkg) return;
    if (credits < selectedPkg.credits) {
      setNotice(t('เครดิตไม่พอ กรุณาเติมเครดิตเดโม'));
      return;
    }
    setCredits((c) => c - selectedPkg.credits);
    const next: AdsCampaign = {
      id: `camp-${Date.now()}`,
      listingId: selectedListing.id,
      listingTitle: selectedListing.title,
      packageType: selectedPkg.packageType,
      days: selectedPkg.days,
      costCredits: selectedPkg.credits,
      status: 'active',
      impressions: 120,
      clicks: 8,
      leads: 1,
      startedAt: new Date().toISOString(),
    };
    setCampaigns((prev) => [next, ...prev]);
    setNotice(t('เริ่มโปรโมท "{title}" ด้วย {pkg} สำเร็จ!', { title: selectedListing.projectName, pkg: selectedPkg.name }));
  };

  const renderLiveCardPreview = () => {
    if (!selectedListing || !selectedPkg) return null;
    const isHot = selectedPkg.packageType === 'hot';
    return (
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="relative aspect-16/10 bg-slate-200">
          <img src={selectedListing.images[0]} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-x-2.5 top-2.5 flex items-center gap-1.5">
            <span className="rounded-lg bg-amber-500 px-2 py-0.5 text-[11px] font-bold text-white">
              {selectedListing.type === 'sale' ? t('ขาย') : t('ให้เช่า')}
            </span>
            <span className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-bold text-white ${isHot ? 'bg-rose-600' : 'bg-brand-800'}`}>
              {isHot ? <Flame className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
              {isHot ? 'HOT' : 'Spotlight'}
            </span>
          </div>
        </div>
        <div className="p-3">
          <p className="text-base font-extrabold text-brand-700">{formatBaht(selectedListing.price)}</p>
          <p className="mt-0.5 line-clamp-2 text-xs font-bold text-slate-900">{selectedListing.title}</p>
          <p className="mt-1 text-[11px] text-slate-500">{selectedListing.projectName} · {selectedListing.nearStation}</p>
        </div>
      </div>
    );
  };

  const renderCampaignList = () => (
    <div className="space-y-2.5">
      {campaigns.map((camp) => (
        <div key={camp.id} className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <span className="inline-block rounded-md bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-800">
                {camp.packageType === 'hot' ? 'HOT Deal' : 'Spotlight'} · {camp.days} {t('วัน')}
              </span>
              <p className="mt-1 truncate text-xs font-bold text-slate-900">{camp.listingTitle}</p>
            </div>
            <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
              {t('กำลังรัน')}
            </span>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-100 pt-2 text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-1"><Eye className="h-3.5 w-3.5 text-slate-400" /> {camp.impressions.toLocaleString()}</span>
            <span className="inline-flex items-center gap-1"><MousePointerClick className="h-3.5 w-3.5 text-slate-400" /> {camp.clicks.toLocaleString()}</span>
            <span className="ml-auto font-semibold text-slate-700">{t('ใช้ไป')} {camp.costCredits} {t('เครดิต')}</span>
          </div>
        </div>
      ))}
    </div>
  );

  const activeDesign = designs.find((d) => d.id === variant) ?? designs[0];

  return (
    <main className="listing-typography min-h-screen bg-slate-100 pb-10">
      <header className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-base font-bold text-slate-900">{t('พรีวิวหน้าจัดการโฆษณา (4 แบบ · PC & มือถือ)')}</p>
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

        <nav aria-label={t('เลือกแบบหน้าจัดการโฆษณา')} className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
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
        <div className={isMobile ? 'h-[690px] overflow-y-auto rounded-[2rem] border-4 border-slate-800 bg-slate-50 p-3 shadow-2xl space-y-4' : 'space-y-6'}>
          {notice && (
            <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-900">
              <span>{notice}</span>
              <button type="button" onClick={() => setNotice('')} className="text-emerald-700 hover:underline cursor-pointer">{t('ปิด')}</button>
            </div>
          )}

          {/* VARIANT 1: Campaign Studio */}
          {variant === 1 && (
            <>
              <div className={`grid gap-2.5 ${isMobile ? 'grid-cols-2' : 'grid-cols-4'}`}>
                <div className="rounded-2xl bg-brand-900 p-3.5 text-white">
                  <p className="text-[11px] text-brand-200">{t('เครดิตคงเหลือ')}</p>
                  <p className="mt-0.5 text-2xl font-extrabold tabular-nums">{credits}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
                  <p className="text-[11px] text-slate-500">{t('แคมเปญที่รัน')}</p>
                  <p className="mt-0.5 text-2xl font-extrabold text-slate-900">{campaigns.length}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
                  <p className="text-[11px] text-slate-500">{t('การมองเห็นรวม')}</p>
                  <p className="mt-0.5 text-2xl font-extrabold text-slate-900">{campaigns.reduce((s, c) => s + c.impressions, 0).toLocaleString()}</p>
                </div>
                <div className="flex items-center justify-center rounded-2xl border border-dashed border-brand-300 bg-brand-50 p-3.5">
                  <button type="button" onClick={() => setCredits((c) => c + 500)} className="text-xs font-bold text-brand-800 hover:underline cursor-pointer">
                    + {t('เติมเครดิตเดโม 500')}
                  </button>
                </div>
              </div>

              <div className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'grid-cols-12'}`}>
                <div className={`space-y-3 rounded-2xl border border-slate-200 bg-white p-4 ${isMobile ? '' : 'col-span-7'}`}>
                  <h2 className="text-sm font-bold text-slate-900">{t('ตั้งค่าโปรโมทคอนโด')}</h2>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">{t('เลือกประกาศ')}</label>
                    <select
                      value={selectedListingId}
                      onChange={(e) => setSelectedListingId(e.target.value)}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-900"
                    >
                      {sampleListings.map((item) => (
                        <option key={item.id} value={item.id}>{item.projectName} · {formatBaht(item.price)}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    {BOOST_PACKAGES.map((pkg) => (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => setSelectedPkgId(pkg.id)}
                        className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition cursor-pointer ${
                          selectedPkgId === pkg.id ? 'border-brand-600 bg-brand-50/70 ring-1 ring-brand-600' : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-bold text-slate-900">{pkg.name}</p>
                          <p className="text-[11px] text-slate-500">{pkg.desc}</p>
                        </div>
                        <span className="shrink-0 text-xs font-extrabold text-brand-700">{pkg.credits} {t('เครดิต')}</span>
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleLaunchBoost}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-700 text-xs font-bold text-white hover:bg-brand-800 cursor-pointer"
                  >
                    <Rocket className="h-4 w-4" />
                    {t('เริ่มโปรโมททันที')} ({selectedPkg?.credits} {t('เครดิต')})
                  </button>
                </div>

                <div className={`space-y-3 ${isMobile ? '' : 'col-span-5'}`}>
                  <p className="text-xs font-bold text-slate-700">{t('ตัวอย่างการ์ดที่จะแสดง')}</p>
                  {renderLiveCardPreview()}
                  <p className="pt-1 text-xs font-bold text-slate-700">{t('แคมเปญที่กำลังทำงาน')}</p>
                  {renderCampaignList()}
                </div>
              </div>
            </>
          )}

          {/* VARIANT 2: 3-Column Package Comparison + Active Table */}
          {variant === 2 && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-center gap-2.5">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-100 text-brand-700">
                    <Megaphone className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">{t('เลือกแพ็กเกจโปรโมทประกาศ')}</h2>
                    <p className="text-xs text-slate-500">{t('เครดิตคงเหลือ:')} <strong className="text-brand-700">{credits}</strong></p>
                  </div>
                </div>
                <select
                  value={selectedListingId}
                  onChange={(e) => setSelectedListingId(e.target.value)}
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-900"
                >
                  {sampleListings.map((item) => (
                    <option key={item.id} value={item.id}>{item.projectName}</option>
                  ))}
                </select>
              </div>

              <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
                {BOOST_PACKAGES.map((pkg) => {
                  const active = selectedPkgId === pkg.id;
                  return (
                    <div
                      key={pkg.id}
                      onClick={() => setSelectedPkgId(pkg.id)}
                      className={`flex flex-col justify-between rounded-2xl border bg-white p-4 transition cursor-pointer ${
                        active ? 'border-brand-700 ring-2 ring-brand-600/20 shadow-md' : 'border-slate-200'
                      }`}
                    >
                      <div>
                        <span className={`inline-block rounded-lg px-2 py-0.5 text-[10px] font-bold text-white ${pkg.packageType === 'hot' ? 'bg-rose-600' : 'bg-brand-800'}`}>
                          {pkg.packageType === 'hot' ? 'HOT' : 'Spotlight'}
                        </span>
                        <h3 className="mt-2 text-sm font-bold text-slate-900">{pkg.name}</h3>
                        <p className="mt-1 text-xs text-slate-500">{pkg.desc}</p>
                      </div>
                      <div className="mt-4 border-t border-slate-100 pt-3">
                        <p className="text-xl font-extrabold text-brand-700">{pkg.credits} <span className="text-xs font-medium text-slate-500">{t('เครดิต')}</span></p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPkgId(pkg.id);
                            handleLaunchBoost();
                          }}
                          className="mt-2.5 h-10 w-full rounded-xl bg-brand-700 text-xs font-bold text-white hover:bg-brand-800 cursor-pointer"
                        >
                          {t('โปรโมทด้วยแพ็กเกจนี้')}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <h3 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <BarChart3 className="h-4 w-4 text-brand-700" />
                  {t('ผลลัพธ์แคมเปญปัจจุบัน')} ({campaigns.length})
                </h3>
                {renderCampaignList()}
              </div>
            </>
          )}

          {/* VARIANT 3: Step-by-Step Booster */}
          {variant === 3 && (
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4">
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { step: 1 as const, label: t('1. เลือกห้อง') },
                  { step: 2 as const, label: t('2. เลือกแพ็กเกจ') },
                  { step: 3 as const, label: t('3. ยืนยัน') },
                ].map((s) => (
                  <button
                    key={s.step}
                    type="button"
                    onClick={() => setV3Step(s.step)}
                    className={`rounded-xl py-2.5 text-xs font-bold cursor-pointer ${
                      v3Step === s.step ? 'bg-brand-700 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {v3Step === 1 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-700">{t('เลือกประกาศที่ต้องการดันขึ้นอันดับต้นๆ')}</p>
                  <div className={`grid gap-2.5 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
                    {sampleListings.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSelectedListingId(item.id);
                          setV3Step(2);
                        }}
                        className={`flex items-center gap-3 rounded-xl border p-2.5 text-left cursor-pointer ${
                          selectedListingId === item.id ? 'border-brand-600 bg-brand-50' : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <img src={item.images[0]} alt="" className="h-14 w-16 shrink-0 rounded-lg object-cover" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-900">{item.projectName}</p>
                          <p className="text-xs font-extrabold text-brand-700">{formatBaht(item.price)}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {v3Step === 2 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-700">{t('เลือกแพ็กเกจโปรโมท')}</p>
                  {BOOST_PACKAGES.map((pkg) => (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => {
                        setSelectedPkgId(pkg.id);
                        setV3Step(3);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl border p-3 text-left cursor-pointer ${
                        selectedPkgId === pkg.id ? 'border-brand-600 bg-brand-50' : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-bold text-slate-900">{pkg.name}</p>
                        <p className="text-[11px] text-slate-500">{pkg.desc}</p>
                      </div>
                      <span className="text-xs font-extrabold text-brand-700">{pkg.credits} {t('เครดิต')}</span>
                    </button>
                  ))}
                </div>
              )}

              {v3Step === 3 && (
                <div className="space-y-3">
                  <div className="rounded-xl bg-brand-50 p-3 text-xs text-brand-950">
                    <p><strong>{t('ประกาศ')}:</strong> {selectedListing?.projectName}</p>
                    <p className="mt-1"><strong>{t('แพ็กเกจ')}:</strong> {selectedPkg?.name} ({selectedPkg?.credits} {t('เครดิต')})</p>
                  </div>
                  {renderLiveCardPreview()}
                  <button
                    type="button"
                    onClick={handleLaunchBoost}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {t('ยืนยันเริ่มโฆษณา')}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* VARIANT 4: Compact Tabs */}
          {variant === 4 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-900 p-4 text-white">
                <div>
                  <p className="text-[11px] text-slate-300">{t('เครดิตโฆษณาคงเหลือ')}</p>
                  <p className="text-2xl font-extrabold tabular-nums">{credits} {t('เครดิต')}</p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setV4Tab('create')}
                    className={`rounded-xl px-3 py-2 text-xs font-bold cursor-pointer ${v4Tab === 'create' ? 'bg-brand-600 text-white' : 'bg-white/10 text-slate-200'}`}
                  >
                    + {t('สร้างแคมเปญ')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setV4Tab('active')}
                    className={`rounded-xl px-3 py-2 text-xs font-bold cursor-pointer ${v4Tab === 'active' ? 'bg-brand-600 text-white' : 'bg-white/10 text-slate-200'}`}
                  >
                    <TrendingUp className="mr-1 inline h-3.5 w-3.5" />
                    {t('กำลังรัน')} ({campaigns.length})
                  </button>
                </div>
              </div>

              {v4Tab === 'create' ? (
                <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {sampleListings.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedListingId(item.id)}
                        className={`w-44 shrink-0 rounded-xl border p-2 text-left cursor-pointer ${
                          selectedListingId === item.id ? 'border-brand-600 bg-brand-50' : 'border-slate-200'
                        }`}
                      >
                        <img src={item.images[0]} alt="" className="h-20 w-full rounded-lg object-cover" />
                        <p className="mt-1.5 truncate text-xs font-bold text-slate-900">{item.projectName}</p>
                        <p className="text-[11px] font-bold text-brand-700">{formatBaht(item.price)}</p>
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {BOOST_PACKAGES.map((pkg) => (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => setSelectedPkgId(pkg.id)}
                        className={`rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer ${
                          selectedPkgId === pkg.id ? 'border-brand-700 bg-brand-700 text-white' : 'border-slate-200 bg-slate-50 text-slate-700'
                        }`}
                      >
                        {pkg.name} · {pkg.credits} <Coins className="ml-0.5 inline h-3 w-3" />
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleLaunchBoost}
                    className="h-11 w-full rounded-xl bg-brand-700 text-xs font-bold text-white hover:bg-brand-800 cursor-pointer"
                  >
                    {t('โปรโมทประกาศที่เลือก')}
                  </button>
                </div>
              ) : (
                renderCampaignList()
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
