import {
  ArrowRight,
  BookOpen,
  Building2,
  Clock,
  Crown,
  Flame,
  MapPin,
  PawPrint,
  ShieldCheck,
  Sparkles,
  Train,
  TrendingUp,
  UserCheck,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { ListingFilters } from '../api/condoApi';
import type { CondoListing } from '../types/condo';
import { CondoCard } from './CondoCard';
import type { LifestyleTag } from './FilterBar';
import { PromoBannerSlider } from './PromoBannerSlider';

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
  onOpenPostModal: () => void;
}

interface CondoArticle {
  id: string;
  category: string;
  title: string;
  excerpt: string;
  readTime: string;
  date: string;
  image: string;
  content: string[];
}

const CONDO_ARTICLES: CondoArticle[] = [
  {
    id: 'art-1',
    category: 'ทำเลน่าลงทุน',
    title: 'เจาะลึก 5 ทำเลรถไฟฟ้า Yield เช่าดีที่สุด ปี 2026: อโศก – พระราม 9 – อ่อนนุช',
    excerpt:
      'เปรียบเทียบอัตราผลตอบแทนค่าเช่า (Rental Yield) เฉลี่ย 4.8%–6.2% ต่อปี พร้อมโซนที่มีดีมานด์ผู้เช่าต่างชาติและคนทำงานออฟฟิศสูงสุด',
    readTime: '4 นาที',
    date: '17 ธ.ค. 2026',
    image:
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=80',
    content: [
      'ทำเลแนวรถไฟฟ้า BTS สายสุขุมวิท และ MRT สายสีน้ำเงิน ยังคงเป็นโซนที่มีอัตราการปล่อยเช่าเร็วที่สุดในกรุงเทพฯ โดยเฉพาะห้องขนาด 1 ห้องนอน 30–35 ตร.ม. ในระยะเดินไม่เกิน 400 เมตรจากสถานี',
      'โซนพระราม 9 – รัชดา (New CBD) ให้ Rental Yield เฉลี่ยสูงถึง 5.2%–6.0% เนื่องจากราคาซื้อเริ่มต้นยังจับต้องได้ (3.2–4.8 ล้านบาท) ในขณะที่ค่าเช่าอยู่ที่ 16,000–22,000 บาท/เดือน',
      'คำแนะนำสำหรับนักลงทุน: ควรเลือกห้องที่มีครัวปิด มีเครื่องซักผ้าครบ และตรวจสอบประวัติค่าส่วนกลางย้อนหลังก่อนตัดสินใจโอนกรรมสิทธิ์',
    ],
  },
  {
    id: 'art-2',
    category: 'คู่มือผู้ซื้อ-ผู้เช่า',
    title: 'เช็กลิสต์ตรวจรับคอนโดก่อนโอน & ก่อนจ่ายมัดจำผ่านระบบตัวกลาง',
    excerpt:
      'รวม 12 จุดสำคัญที่ต้องเช็กทั้งระบบไฟ น้ำ รอยรั่วซึม เฟอร์นิเจอร์ และเอกสารสิทธิ์ เพื่อป้องกันปัญหาโดนยึดมัดจำหรือห้องไม่ตรงปก',
    readTime: '5 นาที',
    date: '15 ธ.ค. 2026',
    image:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
    content: [
      'ก่อนกดยืนยันรับห้องหรือโอนเงินมัดจำทุกครั้ง ผู้เช่าและผู้ซื้อควรตรวจเช็กความเรียบร้อยของระบบปรับอากาศ เครื่องทำน้ำอุ่น เครื่องซักผ้า และแรงดันน้ำภายในห้องน้ำ',
      'หากทำสัญญาเช่าหรือจองซื้อผ่าน CondoHub ระบบจะพักเงินมัดจำไว้ในบัญชีกลางจนกว่าคุณจะเข้าตรวจรับห้องจริงและกดยืนยัน ช่วยลดความเสี่ยงจากการถูกโกงมัดจำได้ 100%',
      'อย่าลืมถ่ายรูปหรือวิดีโอสภาพห้องและมิเตอร์น้ำ-ไฟในวันรับมอบห้องเก็บไว้เป็นหลักฐานแนบในแชทของแพลตฟอร์มด้วยครับ',
    ],
  },
  {
    id: 'art-3',
    category: 'เทรนด์ไลฟ์สไตล์',
    title: 'รวมคอนโดเลี้ยงสัตว์ได้ (Pet-Friendly) ใจกลางเมือง พร้อมพื้นที่ Pet Zone',
    excerpt:
      'อัปเดตโครงการคอนโดที่อนุญาตให้น้องหมา-แมวอยู่ร่วมได้จริงในย่านสุขุมวิท ทองหล่อ อารีย์ และริมแม่น้ำเจ้าพระยา',
    readTime: '3 นาที',
    date: '12 ธ.ค. 2026',
    image:
      'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=900&q=80',
    content: [
      'ปัจจุบันคอนโด Pet-Friendly ได้รับความนิยมเพิ่มขึ้นอย่างรวดเร็ว แต่ผู้เช่าควรตรวจสอบกฎของนิติบุคคลแต่ละโครงการ เช่น น้ำหนักสูงสุดของสัตว์เลี้ยง จำนวนตัวที่อนุญาต และลิฟต์เฉพาะสัตว์เลี้ยง',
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
    date: '10 ธ.ค. 2026',
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80',
    content: [
      'รูปภาพแรกคือหัวใจสำคัญที่สุด: ควรถ่ายในเวลากลางวัน เปิดผ้าม่านให้แสงธรรมชาติเข้า และจัดมุมห้องนั่งเล่นให้โปร่งสะอาดตา',
      'ระบุจุดเด่นที่ผู้ค้นหาต้องการในชื่อประกาศ เช่น ระยะเดินถึง BTS, ครัวปิด, หรือชั้นสูงวิวโล่ง และยืนยันตัวตนผู้ขาย (Verified Seller) เพื่อเพิ่มความน่าเชื่อถือให้ผู้เช่าทักแชทเร็วขึ้น',
    ],
  },
];

const QUICK_SHORTCUTS: {
  label: string;
  sub: string;
  icon: typeof Train;
  color: string;
  patch?: Partial<ListingFilters>;
  tag?: LifestyleTag;
}[] = [
  {
    label: 'ใกล้ BTS / MRT',
    sub: 'เดินไม่เกิน 350 ม.',
    icon: Train,
    color: 'bg-teal-50 text-teal-700 border-teal-200',
    tag: 'transit',
  },
  {
    label: 'เช่าไม่เกิน 15,000',
    sub: 'ห้องพร้อมอยู่ยอดฮิต',
    icon: Sparkles,
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    patch: { type: 'rent', maxPrice: '15000' },
  },
  {
    label: 'ซื้อคอนโด < 3.5 ล้าน',
    sub: 'เริ่มต้นเป็นเจ้าของ',
    icon: Building2,
    color: 'bg-amber-50 text-amber-800 border-amber-200',
    patch: { type: 'sale', maxPrice: '3500000' },
  },
  {
    label: 'เจ้าของปล่อยเอง',
    sub: 'คุยตรงไม่ผ่านนายหน้า',
    icon: UserCheck,
    color: 'bg-sky-50 text-sky-700 border-sky-200',
    tag: 'owner',
  },
  {
    label: 'เลี้ยงสัตว์ได้',
    sub: 'Pet-Friendly Condo',
    icon: PawPrint,
    color: 'bg-rose-50 text-rose-700 border-rose-200',
    tag: 'pet',
  },
  {
    label: 'ทำเล CBD & Luxury',
    sub: 'อโศก สาทร ทองหล่อ',
    icon: Crown,
    color: 'bg-purple-50 text-purple-700 border-purple-200',
    patch: { minPrice: '25000' },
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
  onOpenPostModal,
}: HomeLandingViewProps) {
  const [selectedArticle, setSelectedArticle] = useState<CondoArticle | null>(null);

  // Showcase boosted / sponsored condo cards on the Home Page
  const adListings = listings
    .filter((item) => item.boostTier === 'spotlight' || item.boostTier === 'hot')
    .slice(0, 6);

  return (
    <div className="space-y-10">
      {/* 1. Quick Category Shortcuts (PropertyHub-style clean entry grid) */}
      <section aria-label="หมวดหมู่ค้นหาด่วน">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {QUICK_SHORTCUTS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => onGoToSearch(item.patch, item.tag)}
                className="group flex flex-col items-start gap-2 rounded-2xl border border-slate-300/90 bg-white p-3.5 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-teal-500 hover:shadow-md cursor-pointer"
              >
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border ${item.color}`}
                >
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-slate-900 group-hover:text-teal-700">
                    {item.label}
                  </p>
                  <p className="text-[11px] text-slate-500">{item.sub}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Sponsored Condo Cards (Spotlight & HOT Ads) — Above Banner Slider */}
      <section aria-label="คอนโดโปรโมทเด่น">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-800">
              <Flame className="h-3.5 w-3.5 text-rose-500" />
              Sponsored Listings · โฆษณาแนะนำ
            </span>
            <h2 className="mt-1.5 text-xl font-extrabold text-slate-900 sm:text-2xl">
              คอนโดยิงแอดเด่น &amp; ดีลร้อนประจำสัปดาห์
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onGoToSearch({})}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2 text-xs font-bold text-teal-800 transition hover:bg-teal-600 hover:text-white cursor-pointer"
          >
            ดูคอนโดทั้งหมด ({listings.length})
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {adListings.map((listing) => (
            <CondoCard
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

      {/* 3. Sponsored Ads Banner Slider */}
      <section aria-label="แบนเนอร์โฆษณาแนะนำ">
        <PromoBannerSlider
          initialIndex={0}
          onOpenPackages={onOpenPackages}
          onFilterSpotlight={() => onGoToSearch({})}
        />
      </section>

      {/* 4. Dual Developer / Project Sponsor Ad Banners */}
      <section aria-label="โฆษณาโครงการใหม่">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900">
            โครงการใหม่ &amp; แคมเปญโฆษณาแนะนำ
          </h2>
          <span className="text-[11px] font-semibold text-slate-400">Ad Space</span>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-teal-900 to-emerald-900 p-6 text-white shadow-md">
            <div className="relative z-10 max-w-sm space-y-2">
              <span className="inline-block rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-200">
                New Launch · สุขุมวิท - อโศก
              </span>
              <h3 className="text-lg font-extrabold leading-snug">
                The Address Sukhumvit Luxury Residence
              </h3>
              <p className="text-xs text-slate-200">
                คอนโดหรูใจกลางอโศก 150 ม. จาก BTS เริ่มต้น 5.9 ล้านบาท พร้อมส่วนลดค่าโอนสูงสุด 200,000 บ.
              </p>
              <button
                type="button"
                onClick={() => onGoToSearch({ zone: 'สุขุมวิท / อโศก / พร้อมพงษ์' })}
                className="mt-2 inline-flex items-center gap-1 rounded-xl bg-white px-4 py-2 text-xs font-bold text-teal-900 transition hover:bg-teal-50 cursor-pointer"
              >
                ดูโครงการย่านอโศก
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <img
              src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80"
              alt="The Address Sukhumvit"
              className="absolute bottom-0 right-0 top-0 hidden h-full w-44 object-cover opacity-55 transition duration-300 group-hover:scale-105 sm:block"
            />
          </div>

          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-blue-900 to-sky-900 p-6 text-white shadow-md">
            <div className="relative z-10 max-w-sm space-y-2">
              <span className="inline-block rounded-full bg-sky-400/20 px-2.5 py-0.5 text-[11px] font-bold text-sky-200">
                Riverfront Living · ธนบุรี - ไอคอนสยาม
              </span>
              <h3 className="text-lg font-extrabold leading-snug">
                Chapter Riverside Panorama View
              </h3>
              <p className="text-xs text-slate-200">
                วิวโค้งแม่น้ำเจ้าพระยา แต่งครบพร้อมเข้าอยู่ ปล่อยเช่าการันตี Yield 5.5% ต่อปี
              </p>
              <button
                type="button"
                onClick={() => onGoToSearch({ zone: 'ธนบุรี / ริมแม่น้ำเจ้าพระยา' })}
                className="mt-2 inline-flex items-center gap-1 rounded-xl bg-sky-400 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-sky-300 cursor-pointer"
              >
                ดูคอนโดวิวแม่น้ำ
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <img
              src="https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=600&q=80"
              alt="Chapter Riverside"
              className="absolute bottom-0 right-0 top-0 hidden h-full w-44 object-cover opacity-55 transition duration-300 group-hover:scale-105 sm:block"
            />
          </div>
        </div>
      </section>

      {/* 5. Popular Zones Strip */}
      <section aria-label="ทำเลยอดนิยม">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 sm:text-xl">
              <MapPin className="h-5 w-5 text-teal-600" />
              สำรวจคอนโดตามทำเลยอดนิยม
            </h2>
            <p className="text-xs text-slate-500">
              กดเลือกย่านเพื่อเข้าสู่หน้าค้นหาคอนโดพร้อมแผนที่ทันที
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              zone: 'สุขุมวิท / อโศก / พร้อมพงษ์',
              tag: 'CBD Interchange',
              price: 'เริ่ม 16,000 บ./ด.',
              img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=700&q=80',
            },
            {
              zone: 'ทองหล่อ / เอกมัย',
              tag: 'Lifestyle & Luxury',
              price: 'เริ่ม 22,000 บ./ด.',
              img: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=700&q=80',
            },
            {
              zone: 'สาทร / สีลม',
              tag: 'Financial District',
              price: 'เริ่ม 18,500 บ./ด.',
              img: 'https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=700&q=80',
            },
            {
              zone: 'พระราม 9 / รัชดา',
              tag: 'New CBD · High Yield',
              price: 'เริ่ม 12,500 บ./ด.',
              img: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=700&q=80',
            },
          ].map((item) => (
            <button
              key={item.zone}
              type="button"
              onClick={() => onGoToSearch({ zone: item.zone })}
              className="group relative h-40 overflow-hidden rounded-2xl text-left shadow-sm cursor-pointer"
            >
              <img
                src={item.img}
                alt={item.zone}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent" />
              <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                <span className="inline-block rounded-md bg-teal-500/85 px-2 py-0.5 text-[10px] font-bold">
                  {item.tag}
                </span>
                <p className="mt-1 text-sm font-extrabold leading-tight">{item.zone}</p>
                <p className="text-[11px] text-slate-200">{item.price}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 6. Condo Articles & Market Guides (LivingInsider / PropertyHub Editorial Style) */}
      <section aria-label="บทความและรีวิวคอนโด">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-[11px] font-bold text-teal-800">
              <BookOpen className="h-3.5 w-3.5 text-teal-600" />
              CondoHub Editorial · บทความคอนโด
            </span>
            <h2 className="mt-1.5 text-xl font-extrabold text-slate-900 sm:text-2xl">
              บทความ รีวิวทำเล และคู่มือซื้อ-เช่าคอนโด
            </h2>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
            <TrendingUp className="h-4 w-4 text-emerald-600" />
            อัปเดตข่าวสารอสังหาฯ ทุกสัปดาห์
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CONDO_ARTICLES.map((art) => (
            <article
              key={art.id}
              onClick={() => setSelectedArticle(art)}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md cursor-pointer"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                <img
                  src={art.image}
                  alt={art.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-lg bg-slate-950/75 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-xs">
                  {art.category}
                </span>
              </div>
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <h3 className="line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:text-teal-700">
                    {art.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs text-slate-500">
                    {art.excerpt}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    อ่าน {art.readTime}
                  </span>
                  <span>{art.date}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 7. Bottom Seller & Boost Ads Call-to-Action Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-teal-900 via-slate-900 to-emerald-950 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-xl space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-300">
              <ShieldCheck className="h-4 w-4" />
              สำหรับเจ้าของห้อง &amp; เอเจนท์คอนโด
            </span>
            <h2 className="text-xl font-extrabold sm:text-2xl">
              ลงประกาศฟรีหรือยิงแอดดันห้องขึ้นหน้าแรกบน CondoHub
            </h2>
            <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
              เข้าถึงผู้ซื้อและผู้เช่าตัวจริงพร้อมระบบแชทปิดดีล นัดดูห้อง และชำระมัดจำผ่านตัวกลางอย่างปลอดภัย
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onOpenPostModal}
              className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-400 cursor-pointer"
            >
              + ลงประกาศฟรีทันที
            </button>
            <button
              type="button"
              onClick={onOpenPackages}
              className="rounded-xl border border-amber-400/40 bg-amber-500/15 px-5 py-3 text-sm font-bold text-amber-300 transition hover:bg-amber-500/25 cursor-pointer"
            >
              ดูแพ็กเกจยิงแอด Spotlight
            </button>
          </div>
        </div>
      </section>

      {/* Article Reader Modal */}
      {selectedArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedArticle.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-sm sm:p-5"
          onClick={() => setSelectedArticle(null)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-52 shrink-0 bg-slate-100 sm:h-64">
              <img
                src={selectedArticle.image}
                alt={selectedArticle.title}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                aria-label="ปิดบทความ"
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-slate-950/60 text-white hover:bg-slate-950 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="rounded-md bg-teal-50 px-2.5 py-0.5 font-bold text-teal-700">
                  {selectedArticle.category}
                </span>
                <span>·</span>
                <span>{selectedArticle.date}</span>
                <span>·</span>
                <span>อ่าน {selectedArticle.readTime}</span>
              </div>
              <h3 className="text-lg font-extrabold leading-snug text-slate-900 sm:text-xl">
                {selectedArticle.title}
              </h3>
              <div className="space-y-3 text-sm leading-relaxed text-slate-700">
                {selectedArticle.content.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
              <div className="border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedArticle(null);
                    onGoToSearch({});
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-teal-700 cursor-pointer"
                >
                  ไปค้นหาคอนโดเลย
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
