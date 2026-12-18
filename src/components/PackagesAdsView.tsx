import {
  BarChart3,
  Check,
  Coins,
  Crown,
  Flame,
  MousePointerClick,
  Rocket,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useState } from 'react';
import { BOOST_PACKAGES, TIER_CONFIGS } from '../data/platformMock';
import type { CondoListing } from '../types/condo';
import type { AdsCampaign, UserTier } from '../types/platform';
import { formatBaht } from '../utils/format';

interface PackagesAdsViewProps {
  currentTier: UserTier;
  adsCredits: number;
  listings: CondoListing[];
  campaigns: AdsCampaign[];
  onUpgradeTier: (tier: UserTier) => void;
  onTopUpCredits: (amount: number) => void;
  onLaunchBoost: (
    listingId: string,
    packageType: 'spotlight' | 'hot',
    days: number,
    costCredits: number
  ) => void;
}

export function PackagesAdsView({
  currentTier,
  adsCredits,
  listings,
  campaigns,
  onUpgradeTier,
  onTopUpCredits,
  onLaunchBoost,
}: PackagesAdsViewProps) {
  const [selectedListingId, setSelectedListingId] = useState<string>(
    listings[0]?.id ?? ''
  );
  const [selectedBoostId, setSelectedBoostId] = useState<string>(
    BOOST_PACKAGES[1].id
  );

  const chosenBoost =
    BOOST_PACKAGES.find((b) => b.id === selectedBoostId) ?? BOOST_PACKAGES[0];

  const totalImpressions = campaigns.reduce((sum, c) => sum + c.impressions, 0);
  const totalClicks = campaigns.reduce((sum, c) => sum + c.clicks, 0);
  const totalLeads = campaigns.reduce((sum, c) => sum + c.leads, 0);

  return (
    <div className="space-y-8">
      {/* Section 1: Subscription Packages */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
              <Crown className="h-3.5 w-3.5" />
              แพ็กเกจสมาชิก (Freemium + Subscription)
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
              อัปเกรดเป็น Pro หรือ Premium เพื่อปลดล็อกฟีเจอร์และลดค่าธรรมเนียม
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              เริ่มต้นลงประกาศฟรีได้ทันที หรืออัปเกรดเพื่อรับโควตาเพิ่ม ป้าย Verified และค่าธรรมเนียมระบบกลางถูกลง
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {TIER_CONFIGS.map((tier) => {
            const isCurrent = currentTier === tier.id;
            const isPro = tier.id === 'pro';
            const isPremium = tier.id === 'premium';

            return (
              <div
                key={tier.id}
                className={`relative flex flex-col rounded-3xl border bg-white p-6 shadow-sm transition-all ${
                  isPro
                    ? 'border-teal-500 ring-2 ring-teal-100'
                    : isPremium
                      ? 'border-purple-400 bg-gradient-to-b from-purple-50/40 to-white'
                      : 'border-slate-200'
                }`}
              >
                {isPro && (
                  <span className="absolute -top-3 right-5 rounded-full bg-teal-600 px-3 py-0.5 text-xs font-bold text-white shadow-sm">
                    ยอดนิยม
                  </span>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900">{tier.name}</span>
                  <span
                    className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                      isPremium
                        ? 'bg-purple-600 text-white'
                        : isPro
                          ? 'bg-amber-500 text-white'
                          : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {tier.badgeLabel}
                  </span>
                </div>

                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-slate-900">
                    {tier.priceMonthly === 0 ? 'ฟรี' : formatBaht(tier.priceMonthly)}
                  </span>
                  {tier.priceMonthly > 0 && (
                    <span className="text-xs font-medium text-slate-500">/ เดือน</span>
                  )}
                </div>

                <div className="mt-3 rounded-xl bg-slate-50 p-2.5 text-xs font-semibold text-slate-700">
                  ค่าธรรมเนียมตัวกลาง (Escrow):{' '}
                  <span className="text-teal-700">{tier.escrowFeePercent}%</span>
                </div>

                <ul className="mt-4 flex-1 space-y-2.5 text-xs text-slate-600">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  disabled={isCurrent}
                  onClick={() => onUpgradeTier(tier.id)}
                  className={`mt-6 w-full rounded-xl py-2.5 text-sm font-bold transition cursor-pointer ${
                    isCurrent
                      ? 'bg-slate-100 text-slate-500 cursor-default'
                      : isPremium
                        ? 'bg-purple-600 text-white hover:bg-purple-700'
                        : isPro
                          ? 'bg-teal-600 text-white hover:bg-teal-700'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {isCurrent ? 'แพ็กเกจปัจจุบันของคุณ' : `เลือกแพ็กเกจ ${tier.id.toUpperCase()}`}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 2: In-Platform Ads / Boost */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-700">
              <Rocket className="h-3.5 w-3.5" />
              ระบบยิงแอดภายในเว็บ (In-Platform Boost Ads)
            </span>
            <h3 className="mt-2 text-xl font-extrabold text-slate-900">
              โปรโมทคอนโดของคุณให้ขึ้นหน้าแรกและติดป้ายแนะนำ
            </h3>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5">
            <Coins className="h-6 w-6 text-amber-600" />
            <div>
              <p className="text-[11px] font-semibold text-amber-800">
                Ads Credit คงเหลือ (แยกจากเงินดีล)
              </p>
              <p className="text-lg font-extrabold text-slate-900">
                {adsCredits.toLocaleString()} เครดิต
              </p>
            </div>
            <button
              type="button"
              onClick={() => onTopUpCredits(500)}
              className="ml-2 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-600 cursor-pointer"
            >
              + เติม 500
            </button>
          </div>
        </div>

        {/* Launch Boost Form */}
        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                1. เลือกประกาศคอนโดที่ต้องการยิงแอด
              </label>
              <select
                value={selectedListingId}
                onChange={(e) => setSelectedListingId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-teal-500 focus:outline-none"
              >
                {listings.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.projectName} — {item.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                2. เลือกรูปแบบแอดและระยะเวลา
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {BOOST_PACKAGES.map((pkg) => {
                  const active = selectedBoostId === pkg.id;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setSelectedBoostId(pkg.id)}
                      className={`rounded-2xl border p-3.5 text-left transition cursor-pointer ${
                        active
                          ? 'border-teal-600 bg-teal-50/70 ring-2 ring-teal-100'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        {pkg.packageType === 'spotlight' ? (
                          <Sparkles className="h-4 w-4 text-teal-600" />
                        ) : (
                          <Flame className="h-4 w-4 text-rose-600" />
                        )}
                        <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-white">
                          {pkg.credits} เครดิต
                        </span>
                      </div>
                      <p className="mt-2 text-xs font-bold text-slate-900">{pkg.name}</p>
                      <p className="mt-1 text-[11px] leading-snug text-slate-500">
                        {pkg.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (!selectedListingId) return;
                onLaunchBoost(
                  selectedListingId,
                  chosenBoost.packageType,
                  chosenBoost.days,
                  chosenBoost.credits
                );
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 py-3 text-sm font-bold text-white shadow-sm hover:bg-teal-700 cursor-pointer"
            >
              <Rocket className="h-4 w-4" />
              เริ่มยิงแอดทันที (ใช้ {chosenBoost.credits} เครดิต)
            </button>
          </div>

          {/* Ad Analytics Summary */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 lg:col-span-5">
            <h4 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <BarChart3 className="h-4 w-4 text-teal-600" />
              สถิติแคมเปญยิงแอดของคุณ
            </h4>

            <div className="mt-3 grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-white p-3 text-center border border-slate-200">
                <p className="text-[11px] text-slate-500">คนเห็น (Views)</p>
                <p className="mt-1 text-base font-extrabold text-slate-900">
                  {totalImpressions.toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl bg-white p-3 text-center border border-slate-200">
                <p className="text-[11px] text-slate-500">คลิกดูห้อง</p>
                <p className="mt-1 text-base font-extrabold text-teal-700">
                  {totalClicks.toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl bg-white p-3 text-center border border-slate-200">
                <p className="text-[11px] text-slate-500">ทักแชท (Leads)</p>
                <p className="mt-1 text-base font-extrabold text-emerald-600">
                  {totalLeads.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2 max-h-[210px] overflow-y-auto">
              {campaigns.map((camp) => (
                <div
                  key={camp.id}
                  className="rounded-xl border border-slate-200 bg-white p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                        camp.packageType === 'spotlight'
                          ? 'bg-teal-100 text-teal-700'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {camp.packageType} · {camp.days} วัน
                    </span>
                    <span className="font-semibold text-emerald-600">กำลังทำงาน</span>
                  </div>
                  <p className="mt-1.5 truncate font-semibold text-slate-800">
                    {camp.listingTitle}
                  </p>
                  <div className="mt-1.5 flex items-center gap-3 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <TrendingUp className="h-3 w-3" /> {camp.impressions.toLocaleString()} วิว
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MousePointerClick className="h-3 w-3" /> {camp.clicks} คลิก
                    </span>
                    <span>{camp.leads} แชท</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
