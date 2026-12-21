import { useT, useUiLang } from '../i18n/language';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ListingFilters } from '../api/condoApi';
import type { CondoListing } from '../types/condo';
import { formatThaiDate } from '../utils/format';
import { HomeCategoryCarousel } from './HomeCategoryCarousel';
import { HomeCondoVideos } from './HomeCondoVideos';
import { HomeDemoCampaigns, type DemoCampaignAction } from './HomeDemoBanner';
import { CondoCard } from './CondoCard';
import { HomeBudgetCalculator, HomeTransitSearch } from './HomeSearchTools';
import type { LifestyleTag } from './FilterBar';
import { SellerPromotions } from './SellerPromotions';
import { SellerDialog } from './SellerDialog';

interface HomeLandingViewProps {
  listings: CondoListing[];
  favorites: string[];
  compareIds: string[];
  onToggleFavorite: (id: string) => void;
  onToggleCompare: (listing: CondoListing) => void;
  onShare: (listing: CondoListing) => void;
  onQuickChat: (listing: CondoListing) => void;
  onSelectCondo: (listing: CondoListing) => void;
  onGoToSearch: (patch?: Partial<ListingFilters>, tag?: LifestyleTag) => void;
  onOpenPackages: () => void;
  onOpenAds: () => void;
  onOpenPostModal: () => void;
}

interface CondoArticle {
  id: string;
  category: string;
  title: string;
  excerpt: string;
  readTime: string;
  date: string;
  author: string;
  image: string;
  highlights: string[];
  content: string[];
}


const ARTICLE_EN: Record<string, { title: string; excerpt: string }> = {
  'art-1': { title: 'Bangkok condo areas near transit to compare in 2026', excerpt: 'Compare rental demand, prices and transport connections in popular Bangkok neighborhoods.' },
  'art-2': { title: '12 things to check before accepting a condo', excerpt: 'Review the condition of the unit, shared facilities and paperwork before transfer or deposit.' },
  'art-3': { title: 'Finding a pet-friendly condo in central Bangkok', excerpt: 'Check building rules, shared pet facilities and the conditions that apply to your pet.' },
  'art-4': { title: 'How to photograph and price a condo for rent', excerpt: 'Prepare the unit for photographs and use comparable listings to set an asking rent.' },
  'art-5': { title: 'What to prepare for your first condo mortgage', excerpt: 'Review the income documents, account records and property paperwork a lender may ask for.' },
  'art-6': { title: 'High-rise or low-rise condo?', excerpt: 'Compare building scale, shared facilities and the everyday experience of living in each type.' },
};

const CONDO_ARTICLES: CondoArticle[] = [
  {
    id: 'art-1',
    category: 'ทำเลน่าลงทุน',
    title: 'เจาะลึก 5 ทำเลรถไฟฟ้า Yield เช่าดีที่สุด ปี 2026: อโศก – พระราม 9 – อ่อนนุช – สาทร',
    excerpt:
      'เปรียบเทียบอัตราผลตอบแทนค่าเช่า (Rental Yield) เฉลี่ย 4.8%–6.2% ต่อปี วิเคราะห์ดีมานด์ผู้เช่าต่างชาติและคนทำงานออฟฟิศ พร้อมช่วงราคาที่คุ้มทุนไวที่สุด',
    readTime: '6 นาที',
    date: '2026-12-17',
    author: 'กองบรรณาธิการ CondoHub Research',
    image:
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1100&q=80',
    highlights: [
      'พระราม 9 – รัชดา ให้ Rental Yield สูงสุดเฉลี่ย 5.4%–6.2% ต่อปี',
      '1 ห้องนอน 30–35 ตร.ม. ระยะเดิน BTS/MRT < 400 ม. ปล่อยเช่าไวที่สุด',
      'ห้องครัวปิด + เครื่องซักผ้าครบ ปิดดีลได้เร็วกว่าห้องมาตรฐาน 35%',
    ],
    content: [
      'ทำเลแนวรถไฟฟ้า BTS สายสุขุมวิท และ MRT สายสีน้ำเงิน ยังคงเป็นโซนที่มีอัตราการปล่อยเช่าเร็วที่สุดในกรุงเทพฯ โดยเฉพาะห้องขนาด 1 ห้องนอน 30–35 ตร.ม. ในระยะเดินไม่เกิน 400 เมตรจากสถานี ซึ่งตอบโจทย์ทั้งคนทำงานไทยและกลุ่ม Expat',
      'โซนพระราม 9 – รัชดา (New CBD) ให้ Rental Yield เฉลี่ยสูงถึง 5.4%–6.2% เนื่องจากราคาซื้อเริ่มต้นยังจับต้องได้ (3.2–4.8 ล้านบาท) ในขณะที่ค่าเช่าอยู่ที่ 16,000–22,000 บาท/เดือน จากแรงหนุนของอาคารสำนักงานเกรด A และศูนย์การค้าใหญ่',
      'ส่วนโซนอ่อนนุช – พระโขนง เป็นทำเลขวัญใจผู้เช่าต่างชาติและสายประหยัดที่ต้องการเดินทางเข้าอโศก-พร้อมพงษ์ภายใน 10–15 นาที ทำให้มีอัตราการเช่าต่อสัญญาสูงกว่า 80%',
      'คำแนะนำสำหรับนักลงทุน: ควรเลือกห้องที่มีครัวปิด มีเครื่องซักผ้าครบ ชั้นกลางถึงสูง (ชั้น 12 ขึ้นไป) และตรวจสอบประวัติค่าส่วนกลางย้อนหลังของนิติบุคคลก่อนตัดสินใจโอนกรรมสิทธิ์ทุกครั้ง',
    ],
  },
  {
    id: 'art-2',
    category: 'คู่มือผู้ซื้อ-ผู้เช่า',
    title: 'เช็กลิสต์ 12 จุดตรวจรับคอนโดก่อนโอน & ก่อนจ่ายมัดจำผ่านระบบตัวกลาง',
    excerpt:
      'รวมจุดสำคัญที่ต้องเช็กทั้งระบบไฟ น้ำ รอยรั่วซึม เฟอร์นิเจอร์ และเอกสารสิทธิ์ เพื่อป้องกันปัญหาโดนยึดมัดจำหรือห้องไม่ตรงปก',
    readTime: '5 นาที',
    date: '2026-12-15',
    author: 'ทีมที่ปรึกษาการโอน CondoHub',
    image:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
    highlights: [
      'เช็กเบรกเกอร์ ปลั๊กไฟ แอร์ และเครื่องทำน้ำอุ่นก่อนเซ็นรับห้อง',
      'ตรวจความชันพื้นห้องน้ำและรอยซึมขอบหน้าต่างช่วงฝนตก',
      'จ่ายมัดจำผ่านตัวกลาง ช่วยพักเงินจนกว่าจะตรวจรับห้องจริง',
    ],
    content: [
      'ก่อนกดยืนยันรับห้องหรือโอนเงินมัดจำทุกครั้ง ผู้เช่าและผู้ซื้อควรตรวจเช็กความเรียบร้อยของระบบปรับอากาศ เครื่องทำน้ำอุ่น เครื่องซักผ้า และแรงดันน้ำภายในห้องน้ำ รวมถึงเปิดเช็กตู้เย็นและเตาไฟฟ้าทุกหัว',
      'หากทำสัญญาเช่าหรือจองซื้อผ่าน CondoHub ระบบจะพักเงินมัดจำไว้ในบัญชีกลางจนกว่าคุณจะเข้าตรวจรับห้องจริงและกดยืนยัน ช่วยลดความเสี่ยงจากการถูกโกงมัดจำได้ 100%',
      'อย่าลืมถ่ายรูปหรือวิดีโอสภาพห้องและมิเตอร์น้ำ-ไฟในวันรับมอบห้องเก็บไว้เป็นหลักฐานแนบในแชทของแพลตฟอร์ม เพื่อใช้ยืนยันสภาพห้องวันคืนสัญญาด้วยครับ',
    ],
  },
  {
    id: 'art-3',
    category: 'เทรนด์ไลฟ์สไตล์',
    title: 'รวมคอนโดเลี้ยงสัตว์ได้ (Pet-Friendly) ใจกลางเมือง พร้อมพื้นที่ Pet Zone',
    excerpt:
      'อัปเดตโครงการคอนโดที่อนุญาตให้น้องหมา-แมวอยู่ร่วมได้จริงในย่านสุขุมวิท ทองหล่อ อารีย์ และริมแม่น้ำเจ้าพระยา',
    readTime: '4 นาที',
    date: '2026-12-12',
    author: 'กองบรรณาธิการ CondoHub',
    image:
      'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=900&q=80',
    highlights: [
      'เช็กน้ำหนักและจำนวนสัตว์เลี้ยงที่นิติบุคคลอนุญาต',
      'โครงการที่มีลิฟต์แยกสำหรับสัตว์เลี้ยงช่วยลดปัญหาเพื่อนบ้าน',
    ],
    content: [
      'ปัจจุบันคอนโด Pet-Friendly ได้รับความนิยมเพิ่มขึ้นอย่างรวดเร็ว แต่ผู้เช่าควรตรวจสอบกฎของนิติบุคคลแต่ละโครงการ เช่น น้ำหนักสูงสุดของสัตว์เลี้ยง จำนวนตัวที่อนุญาต และข้อกำหนดเรื่องสายจูงในพื้นที่ส่วนกลาง',
      'บน CondoHub คุณสามารถใช้ตัวกรอง "เลี้ยงสัตว์ได้" ร่วมกับ "ใกล้ BTS/MRT" เพื่อหาห้องที่ตอบโจทย์ทั้งคนและสัตว์เลี้ยงได้ภายในไม่กี่วินาที',
    ],
  },
  {
    id: 'art-4',
    category: 'เทคนิคปล่อยเช่าไว',
    title: 'ถ่ายรูปห้องและตั้งราคาอย่างไรให้ปิดดีลเช่าได้ภายใน 7 วัน',
    excerpt:
      'วิธีจัดแสง แต่งพร็อพเล็กๆ น้อยๆ การเขียนหัวข้อประกาศให้น่าคลิก และการใช้ Spotlight Boost ดันประกาศขึ้นหน้าแรก',
    readTime: '4 นาที',
    date: '2026-12-10',
    author: 'ทีมการตลาดอสังหาฯ',
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80',
    highlights: [
      'ถ่ายรูปช่วง 9:00–11:00 น. เปิดม่านให้แสงธรรมชาติเข้าเต็มห้อง',
      'ยืนยันตัวตนผู้ขาย (KYC) ช่วยเพิ่มอัตราการทักแชท 2.4 เท่า',
    ],
    content: [
      'รูปภาพแรกคือหัวใจสำคัญที่สุด: ควรถ่ายในเวลากลางวัน เปิดผ้าม่านให้แสงธรรมชาติเข้า และจัดมุมห้องนั่งเล่นให้โปร่งสะอาดตา เก็บสายไฟและของกระจุกกระจิกออกให้หมด',
      'ระบุจุดเด่นที่ผู้ค้นหาต้องการในชื่อประกาศ เช่น ระยะเดินถึง BTS, ครัวปิด, หรือชั้นสูงวิวโล่ง และยืนยันตัวตนผู้ขาย (Verified Seller) เพื่อเพิ่มความน่าเชื่อถือให้ผู้เช่าทักแชทเร็วขึ้น',
    ],
  },
  {
    id: 'art-5',
    category: 'คู่มือผู้ซื้อ-ผู้เช่า',
    title: 'กู้ซื้อคอนโดครั้งแรกต้องเตรียมเอกสารอะไรบ้าง? อัปเดตเกณฑ์ธนาคารปี 2026',
    excerpt:
      'สรุปสเตทเมนท์ สลิปเงินเดือน ภาระหนี้ DSR ที่ธนาคารใช้ประเมินวงเงินกู้ พร้อมเทคนิคยื่นกู้ 2–3 ธนาคารให้ผ่านฉลุย',
    readTime: '5 นาที',
    date: '2026-12-08',
    author: 'ทีมสินเชื่อที่อยู่อาศัย',
    image:
      'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=900&q=80',
    highlights: [
      'ภาระผ่อนรวมต่อเดือนไม่ควรเกิน 40%–50% ของรายได้สุทธิ',
      'เตรียมสเตทเมนท์ย้อนหลัง 6 เดือน และปิดหนี้บัตรขั้นต่ำก่อนยื่น',
    ],
    content: [
      'ธนาคารพาณิชย์จะพิจารณาความสามารถในการผ่อนชำระ (Debt Service Ratio: DSR) โดยทั่วไปยอดผ่อนคอนโดรวมหนี้อื่นๆ ไม่ควรเกิน 40%–50% ของรายได้ต่อเดือน',
      'แนะนำให้เตรียมเอกสารสลิปเงินเดือน 3–6 เดือน หนังสือรับรองเงินเดือน และรายการเดินบัญชีย้อนหลัง 6 เดือนให้พร้อม พร้อมยื่นเปรียบเทียบดอกเบี้ยอย่างน้อย 2–3 ธนาคารก่อนตัดสินใจเซ็นสัญญาเงินกู้',
    ],
  },
  {
    id: 'art-6',
    category: 'ทำเลน่าลงทุน',
    title: 'เปรียบเทียบคอนโด High-Rise vs Low-Rise แบบไหนคุ้มค่าและอยู่สบายกว่ากัน?',
    excerpt:
      'เจาะข้อดี-ข้อเสียเรื่องวิว ความเป็นส่วนตัว ค่าส่วนกลาง และราคาขายต่อในอนาคต เพื่อเลือกห้องที่ใช่กับไลฟ์สไตล์คุณ',
    readTime: '4 นาที',
    date: '2026-12-05',
    author: 'กองบรรณาธิการ CondoHub',
    image:
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80',
    highlights: [
      'High-Rise ได้วิวเมืองสวย ส่วนกลางใหญ่ ติดถนนใหญ่',
      'Low-Rise เงียบสงบ ยูนิตน้อย รอลิฟต์ไม่นาน ราคาต่อ ตร.ม. คุ้มกว่า',
    ],
    content: [
      'คอนโด High-Rise (เกิน 8 ชั้น) มักตั้งอยู่ติดถนนใหญ่และใกล้สถานีรถไฟฟ้า มีสิ่งอำนวยความสะดวกขนาดใหญ่ เช่น สระว่ายน้ำลอยฟ้าและ Sky Lounge เหมาะกับคนที่ชอบวิวสูงและสภาพคล่องในการขายต่อ',
      'ขณะที่ Low-Rise (ไม่เกิน 8 ชั้น) มักอยู่ในซอยย่อยที่เงียบสงบ จำนวนยูนิตน้อย ทำให้มีความเป็นส่วนตัวสูงและราคาต่อตารางเมตรประหยัดกว่า 15%–25%',
    ],
  },
];

export function HomeLandingView({
  listings,
  favorites,
  compareIds,
  onToggleFavorite,
  onToggleCompare,
  onShare,
  onQuickChat,
  onSelectCondo,
  onGoToSearch,
  onOpenPackages,
  onOpenAds,
  onOpenPostModal,
}: HomeLandingViewProps) {
  const t = useT();
  const lang = useUiLang();
  const [selectedArticle, setSelectedArticle] = useState<CondoArticle | null>(null);
  const [adTab, setAdTab] = useState<'all' | 'sale' | 'rent' | 'transit'>('all');
  const [articleCategory, setArticleCategory] = useState<string>('ทั้งหมด');
  const [zoneSlide, setZoneSlide] = useState<number>(0);

  const openDemoCampaign = (action: DemoCampaignAction) => {
    switch (action.kind) {
      case 'browse': onGoToSearch(action.filters, action.tag); break;
      case 'packages': onOpenPackages(); break;
      case 'ads': onOpenAds(); break;
      case 'post': onOpenPostModal(); break;
    }
  };

  // Showcase boosted + top featured condo cards (always fill 6 cards cleanly!)
  const showcaseCards = useMemo(() => {
    const pool = listings.filter((item) => {
      if (adTab === 'sale') return item.type === 'sale';
      if (adTab === 'rent') return item.type === 'rent';
      if (adTab === 'transit') return (item.transitDistanceMeters ?? 999) <= 350;
      return true;
    });
    const boosted = pool.filter(
      (i) => i.boostTier === 'spotlight' || i.boostTier === 'hot'
    );
    const others = pool.filter(
      (i) => i.boostTier !== 'spotlight' && i.boostTier !== 'hot'
    );
    return [...boosted, ...others].slice(0, 6);
  }, [listings, adTab]);

  const filteredArticles =
    articleCategory === 'ทั้งหมด'
      ? CONDO_ARTICLES
      : CONDO_ARTICLES.filter((a) => a.category === articleCategory);

  return (
    <div className="space-y-10">
      <HomeTransitSearch onStation={(station) => onGoToSearch({ q: station })} />
      <HomeDemoCampaigns placement="top" onAction={openDemoCampaign} />

      {/* Popular zones */}
      <section aria-label={t("ทำเลยอดนิยม")}>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 sm:text-xl">
              <MapPin className="h-5 w-5 text-brand-600" />
              {t("สำรวจคอนโดตามทำเลยอดนิยม")}
            </h2>
            <p className="text-xs text-slate-500">
              {t("เลือกทำเลเพื่อดูประกาศในย่านนั้น")}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={t("โซนก่อนหน้า")}
              onClick={() => setZoneSlide((prev) => (prev === 0 ? 1 : 0))}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-600 shadow-2xs transition hover:border-brand-500 hover:text-brand-700 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label={t("โซนถัดไป")}
              onClick={() => setZoneSlide((prev) => (prev === 0 ? 1 : 0))}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-600 shadow-2xs transition hover:border-brand-500 hover:text-brand-700 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {(() => {
          const SLIDE_SETS = [
            {
              left: {
                zone: 'ปทุมวัน / สยาม / ชิดลม',
                title: 'เพลินจิต · ชิดลม · สยาม',
                price: '24,000',
                img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
              },
              center: [
                {
                  zone: 'สุขุมวิท / อโศก / พร้อมพงษ์',
                  title: 'อโศก · พร้อมพงษ์',
                  price: '16,000',
                  img: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=600&q=80',
                },
                {
                  zone: 'พระราม 9 / รัชดา',
                  title: 'รัชดา · ห้วยขวาง',
                  price: '12,500',
                  img: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=600&q=80',
                },
                {
                  zone: 'พระราม 9 / รัชดา',
                  title: 'พระราม 9 (ย่านธุรกิจ)',
                  price: '14,000',
                  img: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80',
                },
                {
                  zone: 'อารีย์ / พหลโยธิน',
                  title: 'อารีย์ · พญาไท',
                  price: '15,000',
                  img: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=80',
                },
              ],
              right: {
                zone: 'สาทร / สีลม',
                title: 'สาทร · สีลม',
                price: '18,500',
                img: 'https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=800&q=80',
              },
            },
            {
              left: {
                zone: 'ทองหล่อ / เอกมัย',
                title: 'ทองหล่อ · เอกมัย',
                price: '22,000',
                img: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80',
              },
              center: [
                {
                  zone: 'อ่อนนุช / พระโขนง',
                  title: 'อ่อนนุช · พระโขนง',
                  price: '11,500',
                  img: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80',
                },
                {
                  zone: 'ลาดพร้าว / จตุจักร',
                  title: 'ลาดพร้าว · จตุจักร',
                  price: '12,000',
                  img: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80',
                },
                {
                  zone: 'สุขุมวิท / อโศก / พร้อมพงษ์',
                  title: 'นานา · เพลินจิต',
                  price: '20,000',
                  img: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=600&q=80',
                },
                {
                  zone: 'อารีย์ / พหลโยธิน',
                  title: 'สะพานควาย · พหลโยธิน',
                  price: '13,500',
                  img: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=600&q=80',
                },
              ],
              right: {
                zone: 'ธนบุรี / ริมแม่น้ำเจ้าพระยา',
                title: 'ริมแม่น้ำเจ้าพระยา',
                price: '16,500',
                img: 'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=800&q=80',
              },
            },
          ];
          const active = SLIDE_SETS[zoneSlide];
          return (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-6">
              {[active.left, ...active.center, active.right].map((item) => (
                <button key={item.title} type="button" onClick={() => onGoToSearch({ zone: item.zone })}
                  className="ui-motion-card group flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-left hover:border-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-800">
                  <span className="block overflow-hidden">
                    <img src={item.img} alt="" loading="lazy" className="ui-motion-image aspect-[16/9] w-full object-cover" />
                  </span>
                  <span className="listing-secondary block px-3 pb-1 pt-2 font-bold text-slate-900">{t(item.title)}</span>
                  <span className="block px-3 pb-2 text-xs text-slate-600">{t('เริ่ม {price} บ./เดือน', { price: item.price })}</span>
                </button>
              ))}
            </div>
          );
        })()}
      </section>

      <HomeCategoryCarousel onSelect={onGoToSearch} />

      {/* Featured listings */}
      <section aria-label={t("คอนโดโปรโมทเด่น")}>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="mt-1.5 text-xl font-extrabold text-slate-900 sm:text-2xl">
              {t("ประกาศแนะนำ")}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full border border-slate-300 bg-white p-1">
              {(
                [
                  { id: 'all', label: 'ทั้งหมด' },
                  { id: 'sale', label: 'ขาย' },
                  { id: 'rent', label: 'ให้เช่า' },
                  { id: 'transit', label: 'ติดรถไฟฟ้า' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAdTab(tab.id)}
                  aria-pressed={adTab === tab.id}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition cursor-pointer ${
                    adTab === tab.id
                      ? 'bg-brand-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t(tab.label)}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onGoToSearch({})}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-brand-300 bg-brand-50 px-4 py-1.5 text-xs font-bold text-brand-800 transition hover:bg-brand-600 hover:text-white cursor-pointer"
            >
              {t('ดูคอนโดทั้งหมด ({count})', { count: listings.length })}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {showcaseCards.map((listing) => (
            <CondoCard
              emphasizeTitle
              key={listing.id}
              listing={listing}
              isFavorite={favorites.includes(listing.id)}
              isCompared={compareIds.includes(listing.id)}
              onToggleFavorite={onToggleFavorite}
              onToggleCompare={onToggleCompare}
              onShare={onShare}
              onQuickChat={onQuickChat}
              onSelect={onSelectCondo}
            />
          ))}
        </div>
      </section>

      <HomeDemoCampaigns placement="discover" onAction={openDemoCampaign} />
      <HomeBudgetCalculator onSearch={(maxPrice) => onGoToSearch({ type: 'sale', maxPrice: String(maxPrice) })} />
      <HomeDemoCampaigns placement="budget" onAction={openDemoCampaign} />

      <section aria-labelledby="article-heading">
        <h2 id="article-heading" className="text-xl font-bold text-slate-900 sm:text-2xl">{t('บทความ รีวิวทำเล และคู่มือซื้อ-เช่าคอนโด')}</h2>
        <HomeCondoVideos />
        <div role="group" aria-label={t('หมวดบทความ')} className="my-3 flex flex-wrap gap-2">
          {['ทั้งหมด', ...new Set(CONDO_ARTICLES.map((article) => article.category))].map((category) => (
            <button key={category} type="button" aria-pressed={articleCategory === category} onClick={() => setArticleCategory(category)}
              className={`min-h-10 rounded-full border px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-800 ${articleCategory === category ? 'border-brand-800 bg-brand-800 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-brand-50'}`}>
              {t(category)}
            </button>
          ))}
        </div>
        <p role="status" className="mb-3 text-sm text-slate-600">{t('{count} บทความ', { count: filteredArticles.length })}</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredArticles.map((article) => {
            const copy = lang === 'en' ? ARTICLE_EN[article.id] : article;
            return (
              <article key={article.id} className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <img loading="lazy" src={article.image} alt="" className="aspect-[16/9] w-full object-cover" />
                <div className="space-y-2 p-4">
                  <p className="text-sm font-semibold text-brand-800">{t(article.category)} <span aria-hidden="true">·</span> {t(article.readTime)}</p>
                  <h3 className="text-base font-bold leading-relaxed">
                    <button type="button" onClick={() => setSelectedArticle(article)} className="block min-h-10 w-full rounded-md text-left text-slate-950 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-800">{copy.title}</button>
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">{copy.excerpt}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <SellerPromotions onOpenPackages={onOpenPackages} onOpenAds={onOpenAds} onPostListing={onOpenPostModal} />
      <HomeDemoCampaigns placement="seller" onAction={openDemoCampaign} />

      {selectedArticle && (
        <SellerDialog title={lang === 'en' ? ARTICLE_EN[selectedArticle.id].title : selectedArticle.title} onClose={() => setSelectedArticle(null)} wide>
          <div className="min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6">
            <img src={selectedArticle.image} alt="" className="mb-4 aspect-[16/7] w-full rounded-xl object-cover" />
            <p className="mb-4 text-sm font-semibold text-brand-800">{t(selectedArticle.category)} <span aria-hidden="true">·</span> {t(selectedArticle.readTime)}</p>
            <p className="mb-4 flex flex-wrap gap-x-2 gap-y-1 text-sm text-slate-600">
              <span>{t(selectedArticle.author)}</span>
              <time dateTime={selectedArticle.date}>{formatThaiDate(`${selectedArticle.date}T12:00:00`)}</time>
            </p>
            {lang === 'en' && (
              <div className="mb-4 space-y-2 rounded-xl bg-slate-100 p-3 text-sm leading-relaxed text-slate-800">
                <p>{ARTICLE_EN[selectedArticle.id].excerpt}</p>
                <p className="font-semibold">The full article is available in Thai.</p>
              </div>
            )}
            <div lang="th" className="space-y-4 break-words text-base leading-relaxed text-slate-800">
              <ul className="list-disc space-y-1 rounded-xl bg-brand-50 py-3 pl-8 pr-3">
                {selectedArticle.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
              </ul>
              {selectedArticle.content.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </div>
          </div>
        </SellerDialog>
      )}

    </div>
  );
}
