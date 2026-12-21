import { contentLanguage, useT } from '../i18n/language';
import { Building2, Coins, Crown, Eye, Flame, Megaphone, MousePointerClick, Rocket, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { BOOST_PACKAGES, TIER_CONFIGS } from '../data/platformMock';
import type { CondoListing } from '../types/condo';
import type { AdsCampaign, UserTier } from '../types/platform';
import { formatBaht } from '../utils/format';
import { listingQuota } from '../utils/seller';
import { SellerDialog } from './SellerDialog';

const primary = 'min-h-11 rounded-xl bg-brand-800 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-900 disabled:bg-slate-200 disabled:text-slate-700';
const secondary = 'min-h-11 rounded-xl border border-slate-400 bg-white px-3 py-2 text-sm font-semibold text-brand-900 hover:bg-brand-50';

export function PackagesView({ currentTier, activeCount, signedIn, showDemoPromotion, onUpgradeTier, onOpenAds }: {
  currentTier: UserTier; activeCount: number; signedIn: boolean; showDemoPromotion: boolean;
  onUpgradeTier: (tier: UserTier) => void; onOpenAds: () => void;
}) {
  const t = useT();
  const quota = listingQuota(currentTier, activeCount);
  return (
    <div className="listing-typography space-y-5">
      <header className="seller-gold-hero flex items-center justify-between gap-4 rounded-2xl px-4 py-6 text-white sm:px-8 sm:py-9">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-950"><Crown size={16} /> {t("แพ็กเกจสมาชิก")}</p>
          <h1 className="mt-3 text-2xl leading-snug font-extrabold sm:text-4xl">{t("สิทธิ์ที่โตไปกับธุรกิจคอนโด")}</h1>
          <p className="listing-copy mt-2 text-blue-100">{t("เปรียบเทียบโควตาประกาศที่เปิดอยู่ ค่าธรรมเนียม และสิทธิ์โปรโมต")}</p>
        </div>
        <span aria-hidden="true" className="seller-gold-crown grid size-12 shrink-0 place-items-center rounded-xl text-amber-950 sm:mr-3 sm:size-24 sm:rounded-3xl"><Crown className="size-7 sm:size-12" /></span>
      </header>
      {signedIn && <p className="listing-copy rounded-xl border border-brand-200 bg-brand-50 p-3 font-semibold text-brand-950">{t("แพ็กเกจปัจจุบัน")} {t(quota.plan.name)} · {quota.summary}</p>}
      <div className="grid gap-3 md:grid-cols-[minmax(0,1.3fr)_repeat(2,minmax(0,1fr))]">
        {[...TIER_CONFIGS.slice(-1), ...TIER_CONFIGS.slice(0, -1)].map((plan) => {
          const current = signedIn && plan.id === currentTier;
          const overQuota = plan.maxListings < 999 && activeCount > plan.maxListings;
          const premium = plan.id === 'premium';
          const Icon = premium ? Crown : plan.id === 'pro' ? Sparkles : Building2;
          return (
            <section key={plan.id} className={`flex min-w-0 flex-col rounded-2xl border p-4 sm:p-5 ${premium ? 'seller-gold-plan border-amber-500' : 'border-slate-300 bg-white'}`}>
              <span className={`mb-3 grid size-11 place-items-center rounded-xl ${premium ? 'bg-amber-100 text-amber-900' : 'bg-brand-50 text-brand-800'}`}><Icon size={22} aria-hidden="true" /></span>
              <h2 className="text-xl font-extrabold">{plan.id === 'free' ? 'Free' : plan.id === 'pro' ? 'Pro' : 'Premium'}</h2>
              <p className="listing-secondary text-slate-700">{t(plan.name)}</p>
              <p className="mt-2 flex flex-wrap items-baseline gap-x-1.5"><strong className="text-2xl font-extrabold tabular-nums sm:text-3xl">{formatBaht(plan.priceMonthly)}</strong><span className="text-sm text-slate-700">{t(" / เดือน")}</span></p>
              {premium && showDemoPromotion && <p className="mt-2 flex flex-wrap items-baseline gap-1.5 text-sm font-semibold text-amber-950"><span className="rounded-full bg-amber-100 px-2.5 py-1">{t("ตัวอย่างโปร −20%")}</span>{t("{v0} เดือนแรก", { v0: formatBaht(Math.round(plan.priceMonthly * 0.8)) })}</p>}
              <dl className="listing-secondary my-4 flex-1 space-y-2">
                <div className="flex flex-wrap justify-between gap-x-2 border-t border-slate-200 pt-2"><dt>{t("ประกาศที่เปิดได้")}</dt><dd className="font-bold">{plan.maxListings >= 999 ? t("ไม่จำกัด") : t("{v0} ห้อง", { v0: plan.maxListings })}</dd></div>
                <div className="flex flex-wrap justify-between gap-x-2 border-t border-slate-200 pt-2"><dt>{t("ค่าธรรมเนียมตัวกลาง")}</dt><dd className="font-bold">{plan.escrowFeePercent}%</dd></div>
                <div className="flex flex-wrap justify-between gap-x-2 border-t border-slate-200 pt-2"><dt>{t("สิทธิ์โปรโมต / เดือน")}</dt><dd className="font-bold">{plan.freeBoostPerMonth}{t(" ครั้ง")}</dd></div>
              </dl>
              <details className="listing-secondary mb-3 rounded-xl bg-slate-50 px-3 py-2 text-slate-700">
                <summary className="cursor-pointer font-semibold text-slate-900">{t("รายละเอียดสิทธิ์")}</summary>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {plan.features.map((feature) => <li key={feature}>{t(feature)}</li>)}
                </ul>
              </details>
              {overQuota && <p className="mb-2 text-sm text-amber-900">{t("ปิดประกาศให้เหลือไม่เกิน ")}{plan.maxListings}{t(" ห้องก่อนเปลี่ยน")}</p>}
              <button type="button" disabled={current || overQuota} onClick={() => onUpgradeTier(plan.id)} className={primary}>
                {current ? t("แพ็กเกจปัจจุบัน") : signedIn ? t("เลือก {v0} ในเดโม", { v0: plan.id === 'free' ? 'Free' : plan.id === 'pro' ? 'Pro' : 'Premium' }) : t("เข้าสู่ระบบเพื่อเลือก")}
              </button>
            </section>
          );
        })}
      </div>
      <button type="button" onClick={onOpenAds} className={secondary}>{t("ไปหน้าจัดการโฆษณา")}</button>
    </div>
  );
}

export function AdsView({ adsCredits, listings, campaigns, initialListingId, signedIn, onOpenPackages, onSignIn, onTopUpCredits, onLaunchBoost }: {
  adsCredits: number; listings: CondoListing[]; campaigns: AdsCampaign[]; initialListingId?: string; signedIn: boolean;
  onOpenPackages: () => void; onSignIn: () => void; onTopUpCredits: (amount: number) => void;
  onLaunchBoost: (id: string, type: 'spotlight' | 'hot', days: number, cost: number) => void;
}) {
  const t = useT();
  const [listingId, setListingId] = useState(initialListingId ?? '');
  const [boostId, setBoostId] = useState(BOOST_PACKAGES[0].id);
  const [review, setReview] = useState(false);
  const selected = listings.find((item) => item.id === listingId) ?? listings[0];
  const boost = BOOST_PACKAGES.find((item) => item.id === boostId) ?? BOOST_PACKAGES[0];
  const remaining = adsCredits - boost.credits;
  const canLaunch = signedIn && Boolean(selected) && remaining >= 0;
  const totalImpressions = campaigns.reduce((sum, item) => sum + item.impressions, 0);

  return (
    <div className="listing-typography space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-200 bg-linear-to-br from-white to-brand-100 p-4 sm:p-6">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold"><Megaphone size={22} className="shrink-0 text-brand-800" />{t("จัดการโฆษณา")}</h1>
          <p className="listing-copy mt-1 text-slate-700">{t("ดูหน้าตาประกาศก่อนโปรโมต")}</p>
        </div>
        <button type="button" className={secondary} onClick={onOpenPackages}>{t("ดูแพ็กเกจสมาชิก")}</button>
      </header>
      {!signedIn ? <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <p className="listing-copy mb-3">{t("เข้าสู่ระบบเพื่อดูประกาศและเครดิตของคุณ")}</p>
        <button type="button" className={primary} onClick={onSignIn}>{t("เข้าสู่ระบบ")}</button>
      </section> : (
        <div className="space-y-5">
          {/* Top KPI Strip */}
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            <div className="rounded-2xl bg-brand-900 p-3.5 text-white sm:p-4">
              <p className="text-xs text-brand-200">{t("เครดิตคงเหลือ")}</p>
              <p className="mt-0.5 text-2xl font-extrabold tabular-nums">{adsCredits.toLocaleString('th-TH')}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4">
              <p className="text-xs text-slate-500">{t("แคมเปญที่รัน")}</p>
              <p className="mt-0.5 text-2xl font-extrabold tabular-nums text-slate-900">{campaigns.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4">
              <p className="text-xs text-slate-500">{t("การมองเห็นรวม")}</p>
              <p className="mt-0.5 text-2xl font-extrabold tabular-nums text-slate-900">{totalImpressions.toLocaleString('th-TH')}</p>
            </div>
            <div className="flex items-center justify-center rounded-2xl border border-dashed border-brand-300 bg-brand-50 p-3.5 sm:p-4">
              <button type="button" onClick={() => onTopUpCredits(500)} className="flex items-center gap-1.5 text-xs font-bold text-brand-800 hover:underline cursor-pointer sm:text-sm">
                <Coins size={16} className="shrink-0" />
                + {t("เติมเครดิตเดโม 500")}
              </button>
            </div>
          </div>

          <div className="grid items-start gap-5 lg:grid-cols-12">
            {/* Left: Boost Configurator */}
            <section className="min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5 lg:col-span-7">
              <h2 className="text-base font-bold text-slate-900">{t("ตั้งค่าโปรโมทคอนโด")}</h2>
              {!selected ? <p className="listing-copy text-slate-700">{t("ยังไม่มีประกาศที่เปิดอยู่ เปิดประกาศของคุณก่อนเริ่มโปรโมต")}</p> : (
                <>
                  <label className="listing-secondary block font-semibold">{t("ประกาศที่จะโปรโมต")}
                    <select value={selected.id} onChange={(event) => setListingId(event.target.value)} className="listing-copy mt-1 min-h-11 w-full min-w-0 rounded-xl border border-slate-300 bg-slate-50 px-3">
                      {listings.map((item) => <option key={item.id} value={item.id} lang={contentLanguage(item.projectName)}>{item.projectName} · {formatBaht(item.price)}</option>)}
                    </select>
                  </label>
                  <fieldset className="grid min-w-0 gap-2">
                    <legend className="listing-secondary mb-2 font-semibold">{t("รูปแบบและระยะเวลา")}</legend>
                    {BOOST_PACKAGES.map((item) => (
                      <label key={item.id} className={`grid min-w-0 cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-2.5 rounded-xl border p-3 text-sm transition ${item.id === boostId ? 'border-brand-700 bg-brand-50/70 ring-1 ring-brand-600' : 'border-slate-200 hover:bg-slate-50'}`}>
                        <input type="radio" name="seller-ad-package" value={item.id} checked={item.id === boostId} onChange={() => setBoostId(item.id)} className="mt-1 shrink-0" />
                        <span><strong className="block text-slate-900">{t(item.name)}</strong><span className="text-xs text-slate-600">{t(item.desc)}</span></span>
                        <strong className="text-right text-brand-900 tabular-nums">{item.credits.toLocaleString('th-TH')} <small className="block font-semibold">{t("เครดิต")}</small></strong>
                      </label>
                    ))}
                  </fieldset>
                  <p className="listing-secondary rounded-xl bg-brand-50 px-3 py-2 font-semibold text-brand-950" aria-live="polite">{canLaunch ? t("คงเหลือหลังโปรโมต {v0} เครดิต", { v0: remaining.toLocaleString('th-TH') }) : t("เครดิตไม่พอสำหรับรูปแบบที่เลือก")}</p>
                  <button type="button" disabled={!canLaunch} onClick={() => setReview(true)} className={`${primary} flex items-center justify-center gap-2`}>
                    <Rocket size={16} />
                    {t("ทบทวนแคมเปญ")}
                  </button>
                </>
              )}
            </section>

            {/* Right: Live Card Preview + Active Campaigns */}
            <div className="min-w-0 space-y-4 lg:col-span-5">
              {selected && (
                <section aria-label={t("ตัวอย่างประกาศหลังโปรโมต")} className="space-y-2">
                  <p className="text-xs font-bold text-slate-700">{t("ตัวอย่างประกาศหลังโปรโมต")}</p>
                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="relative aspect-16/10 bg-slate-200">
                      {selected.images[0] && (
                        <img key={selected.images[0]} src={selected.images[0]} alt="" className="h-full w-full object-cover" onError={(event) => { event.currentTarget.hidden = true; }} />
                      )}
                      <div className="absolute inset-x-2.5 top-2.5 flex items-center gap-1.5">
                        <span className={`rounded-lg px-2 py-0.5 text-[11px] font-bold text-white ${selected.type === 'sale' ? 'bg-amber-500' : 'bg-emerald-600'}`}>
                          {selected.type === 'sale' ? t('ขาย') : t('ให้เช่า')}
                        </span>
                        <span className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-bold text-white ${boost.packageType === 'hot' ? 'bg-rose-600' : 'bg-brand-800'}`}>
                          {boost.packageType === 'hot' ? <Flame className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
                          {boost.packageType === 'hot' ? 'HOT' : 'Spotlight'}
                        </span>
                      </div>
                    </div>
                    <div className="p-3.5">
                      <p className="text-lg font-extrabold text-brand-700">
                        {formatBaht(selected.price)}{selected.type === 'rent' ? t(" / เดือน") : ''}
                      </p>
                      <h2 lang={contentLanguage(selected.title)} className="mt-0.5 line-clamp-2 text-sm font-bold text-slate-900">{selected.title}</h2>
                      <p className="mt-1 text-xs text-slate-500">{selected.projectName}{selected.nearStation ? ` · ${selected.nearStation}` : ''}</p>
                    </div>
                  </div>
                </section>
              )}

              <section className="min-w-0 space-y-2.5">
                <h2 className="text-xs font-bold text-slate-700">{t("แคมเปญของฉัน")} ({campaigns.length})</h2>
                {campaigns.length === 0 && <p className="rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-600">{t("ยังไม่มีแคมเปญ")}</p>}
                {campaigns.map((item) => (
                  <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="inline-block rounded-md bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-800">
                          {item.packageType === 'hot' ? 'HOT Deal' : 'Spotlight'} · {item.days} {t("วัน")}
                        </span>
                        <h3 lang={contentLanguage(item.listingTitle)} className="mt-1 truncate text-xs font-bold text-slate-900">{item.listingTitle}</h3>
                      </div>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${item.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                        {item.status === 'active' ? t("กำลังทำงาน") : t("สิ้นสุด")}
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-100 pt-2 text-[11px] text-slate-600">
                      <span className="inline-flex items-center gap-1"><Eye className="h-3.5 w-3.5 text-slate-400" /> {item.impressions.toLocaleString('th-TH')}</span>
                      <span className="inline-flex items-center gap-1"><MousePointerClick className="h-3.5 w-3.5 text-slate-400" /> {item.clicks.toLocaleString('th-TH')}</span>
                      <span className="ml-auto font-semibold text-slate-700">{t("ใช้ไป")} {item.costCredits} {t("เครดิต")}</span>
                    </div>
                  </article>
                ))}
              </section>
            </div>
          </div>
        </div>
      )}
      {review && selected && (
        <SellerDialog title={t("ทบทวนแคมเปญโฆษณา")} onClose={() => setReview(false)}>
          <div className="min-h-0 space-y-3 overflow-y-auto px-4 py-4 sm:px-6">
            <p lang={contentLanguage(selected.title)} className="listing-copy font-bold wrap-anywhere">{selected.title}</p>
            <p className="listing-secondary">{t(boost.name)}</p>
            <p className="listing-secondary">{t("ใช้ {v0} เครดิต", { v0: boost.credits.toLocaleString('th-TH') })} · {t("คงเหลือหลังโปรโมต {v0} เครดิต", { v0: Math.max(0, remaining).toLocaleString('th-TH') })}</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setReview(false)} className={secondary}>{t("ย้อนกลับ")}</button>
              <button type="button" disabled={!canLaunch} onClick={() => { onLaunchBoost(selected.id, boost.packageType, boost.days, boost.credits); setReview(false); }} className={primary}>{t("ยืนยันโปรโมต")}</button>
            </div>
          </div>
        </SellerDialog>
      )}
    </div>
  );
}
