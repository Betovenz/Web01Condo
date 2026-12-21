import { TIER_CONFIGS } from '../data/platformMock';
import type { UserTier } from '../types/platform';
import { getUiLang, translate } from '../i18n/language';

export function listingQuota(tier: UserTier, active: number) {
  const plan = TIER_CONFIGS.find((item) => item.id === tier) ?? TIER_CONFIGS[0];
  const unlimited = plan.maxListings >= 999;
  const remaining = unlimited ? null : Math.max(0, plan.maxListings - active);
  const summary = translate(getUiLang(), unlimited ? '{active} ประกาศที่เปิดอยู่ · ไม่จำกัด' : '{active} / {limit} ประกาศที่เปิดอยู่', { active, limit: plan.maxListings });
  return { plan, remaining, full: remaining === 0, summary };
}
