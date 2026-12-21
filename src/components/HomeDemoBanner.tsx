import { ArrowUpRight } from 'lucide-react';
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import type { ListingFilters } from '../api/condoApi';
import { useT } from '../i18n/language';
import type { LifestyleTag } from './FilterBar';
import './HomeDemoBanner.css';

type DemoPlacement = 'top' | 'discover' | 'budget' | 'seller';

export type DemoCampaignAction =
  | { kind: 'browse'; filters?: Partial<ListingFilters>; tag?: LifestyleTag }
  | { kind: 'packages' | 'ads' | 'post' };

interface DemoCampaign {
  id: string;
  label: string;
  title: string;
  offer: string;
  accent: string;
  action: DemoCampaignAction;
}

const demoCampaigns: Record<DemoPlacement, { label: string; cards: readonly DemoCampaign[] }> = {
  top: {
    label: 'แคมเปญคอนโดแนะนำ',
    cards: [
      {
        id: 'sukhumvit', label: 'ดูประกาศย่านสุขุมวิท',
        title: 'อยู่สุขุมวิท ในแบบที่ใช่', offer: 'คอนโดขายและให้เช่า', accent: '#fde4a4',
        action: { kind: 'browse', filters: { zone: 'สุขุมวิท / อโศก / พร้อมพงษ์' } },
      },
      {
        id: 'carousel-ari', label: 'ดูประกาศย่านอารีย์', title: 'ใช้ชีวิตช้าลงที่อารีย์',
        offer: 'สำรวจคอนโดอารีย์และพหลโยธิน', accent: '#c4f6db',
        action: { kind: 'browse', filters: { zone: 'อารีย์ / พหลโยธิน' } },
      },
      {
        id: 'carousel-rama9', label: 'ดูประกาศย่านพระราม 9', title: 'อยู่ใจกลางพระราม 9',
        offer: 'สำรวจคอนโดพระราม 9 และรัชดา', accent: '#d1e5ff',
        action: { kind: 'browse', filters: { zone: 'พระราม 9 / รัชดา' } },
      },
      {
        id: 'carousel-riverside', label: 'ดูประกาศริมน้ำ', title: 'ตื่นมาพร้อมวิวเจ้าพระยา',
        offer: 'สำรวจคอนโดธนบุรีและริมน้ำ', accent: '#c7edff',
        action: { kind: 'browse', filters: { zone: 'ธนบุรี / ริมแม่น้ำเจ้าพระยา' } },
      },
      {
        id: 'carousel-thonglor', label: 'ดูประกาศย่านทองหล่อ', title: 'กลับบ้านที่ทองหล่อ',
        offer: 'สำรวจคอนโดทองหล่อและเอกมัย', accent: '#ffdbdc',
        action: { kind: 'browse', filters: { zone: 'ทองหล่อ / เอกมัย' } },
      },
      {
        id: 'carousel-ladprao', label: 'ดูประกาศย่านลาดพร้าว', title: 'อยู่ลาดพร้าว ใกล้พื้นที่สีเขียว',
        offer: 'สำรวจคอนโดลาดพร้าวและจตุจักร', accent: '#f7ebac',
        action: { kind: 'browse', filters: { zone: 'ลาดพร้าว / จตุจักร' } },
      },
      {
        id: 'carousel-silom', label: 'ดูประกาศย่านสีลม', title: 'บ้านกลางเมือง สีลม–สาทร',
        offer: 'สำรวจคอนโดสาทรและสีลม', accent: '#c8f3de',
        action: { kind: 'browse', filters: { zone: 'สาทร / สีลม' } },
      },
    ],
  },
  discover: {
    label: 'แบนเนอร์ตัวอย่างตามไลฟ์สไตล์',
    cards: [
      {
        id: 'transit', label: 'ดูคอนโดใกล้สถานี',
        title: 'คอนโดใกล้รถไฟฟ้า', offer: 'ใกล้สถานีไม่เกิน 350 ม.', accent: '#b2f9ee',
        action: { kind: 'browse', tag: 'transit' },
      },
      {
        id: 'pet', label: 'ดูคอนโดเลี้ยงสัตว์ได้',
        title: 'คอนโดเลี้ยงสัตว์ได้', offer: 'พื้นที่สำหรับคุณและสัตว์เลี้ยง', accent: '#ffcfde',
        action: { kind: 'browse', tag: 'pet' },
      },
      {
        id: 'river', label: 'ดูประกาศริมน้ำ',
        title: 'เปิดวิวริมเจ้าพระยา', offer: 'คอนโดย่านธนบุรีและริมน้ำ', accent: '#bfe9ff',
        action: { kind: 'browse', filters: { zone: 'ธนบุรี / ริมแม่น้ำเจ้าพระยา' } },
      },
    ],
  },
  budget: {
    label: 'แบนเนอร์ตัวอย่างตามงบ',
    cards: [
      {
        id: 'rent', label: 'ดูห้องเช่าตามงบ',
        title: 'คอนโดเช่าในงบ', offer: 'ไม่เกิน ฿15,000/เดือน', accent: '#c0f5d6',
        action: { kind: 'browse', filters: { type: 'rent', maxPrice: '15000' } },
      },
      {
        id: 'sale', label: 'ดูห้องขายตามงบ',
        title: 'คอนโดแรกของคุณ', offer: 'งบไม่เกิน ฿3.5 ล้าน', accent: '#ffdf93',
        action: { kind: 'browse', filters: { type: 'sale', maxPrice: '3500000' } },
      },
    ],
  },
  seller: {
    label: 'แบนเนอร์ตัวอย่างสำหรับผู้ลงประกาศ',
    cards: [
      {
        id: 'plans', label: 'เทียบแพ็กเกจ', title: 'ลงประกาศได้มากขึ้น',
        offer: 'เทียบโควตา Common · Pro · Premium', accent: '#ead8ff', action: { kind: 'packages' },
      },
      {
        id: 'ads', label: 'ดูตัวเลือกโปรโมต', title: 'ดันประกาศให้เด่น',
        offer: 'โปรโมตด้วย Spotlight', accent: '#c7d9ff', action: { kind: 'ads' },
      },
      {
        id: 'post', label: 'เปิดฟอร์มลงประกาศ', title: 'เริ่มลงประกาศฟรี',
        offer: 'ใส่รูปและรายละเอียดห้อง', accent: '#b7f8e7', action: { kind: 'post' },
      },
    ],
  },
};

function DemoCampaignCard({ card, onAction }: {
  card: DemoCampaign;
  onAction: (action: DemoCampaignAction) => void;
}) {
  const t = useT();
  const id = useId();
  return (
    <button
      type="button"
      data-demo-campaign={card.id}
      aria-labelledby={`${id}-title ${id}-destination`}
      aria-describedby={`${id}-sample ${id}-offer`}
      onClick={() => onAction(card.action)}
      style={{ '--demo-accent': card.accent } as CSSProperties}
      className="demo-banner rounded-lg focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-800 sm:rounded-xl"
    >
      <img
        src={`/images/demo-banners/${card.id}.webp`}
        alt=""
        loading={card.id === 'sukhumvit' || card.id.startsWith('carousel-') ? undefined : 'lazy'}
        decoding="async"
        className="demo-banner__image"
      />
      <span id={`${id}-sample`} className="demo-banner__sample">{t('ตัวอย่าง')}</span>
      <span className="demo-banner__copy">
        <span id={`${id}-title`} className="demo-banner__title">{t(card.title)}</span>
        <span id={`${id}-offer`} className="demo-banner__offer">{t(card.offer)}</span>
      </span>
      <span id={`${id}-destination`} className="sr-only">{t(card.label)}</span>
      <ArrowUpRight aria-hidden="true" className="demo-banner__arrow" size={18} />
    </button>
  );
}

const rotationQuery = '(prefers-reduced-motion: reduce)';
const rotationDelay = 4500;

function DemoBannerCarousel({ onAction }: { onAction: (action: DemoCampaignAction) => void }) {
  const t = useT();
  const { label, cards } = demoCampaigns.top;
  const region = useRef<HTMLElement>(null);
  const [slide, setSlide] = useState({ index: 0, previous: 0, direction: 1 });
  const [playing, setPlaying] = useState(() => !window.matchMedia(rotationQuery).matches);
  const [inView, setInView] = useState(false);
  const [hovering, setHovering] = useState(false);
  const current = cards[slide.index];
  const rotationHint = t(playing ? 'หยุดเลื่อนแบนเนอร์อัตโนมัติ' : 'เริ่มเลื่อนแบนเนอร์อัตโนมัติ');

  useEffect(() => {
    const element = region.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio >= .5), { threshold: .5 });
    observer.observe(element);
    const motion = window.matchMedia(rotationQuery);
    const onMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) setPlaying(false);
    };
    motion.addEventListener('change', onMotionChange);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', onMotionChange);
    };
  }, []);

  useEffect(() => {
    if (!playing || !inView || hovering) return;
    const interval = window.setInterval(() => {
      if (!document.hidden) setSlide(({ index }) => ({ index: (index + 1) % cards.length, previous: index, direction: 1 }));
    }, rotationDelay);
    return () => window.clearInterval(interval);
  }, [playing, inView, hovering, cards.length]);

  function selectSlide(index: number) {
    if (index === slide.index) {
      setPlaying(value => !value);
      return;
    }
    setPlaying(false);
    setSlide(({ index: previous }) => ({ index, previous, direction: index > previous ? 1 : -1 }));
  }

  return (
    <section ref={region} id="demo-banner" data-demo-placement="top"
      aria-label={t(label)} aria-roledescription={t('แถบสไลด์')}
      className="demo-banners demo-banners--top"
      onFocusCapture={(event) => {
        if (event.target.matches(':focus-visible')) setPlaying(false);
      }}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setHovering(true);
      }}
      onPointerLeave={() => setHovering(false)}
    >
      <div role="group" aria-label={t('เลือกแบนเนอร์')} className="row-start-2 flex items-center justify-center">
        {cards.map((card, index) => {
          const active = index === slide.index;
          const position = t('แบนเนอร์ {current} จาก {total}', { current: index + 1, total: cards.length });
          const hint = active ? rotationHint : t('แสดงแบนเนอร์นี้และหยุดเลื่อนอัตโนมัติ');
          return (
            <button key={card.id} type="button" className="demo-banner-dot"
              aria-current={active || undefined}
              aria-label={position}
              aria-description={hint}
              title={hint}
              onClick={() => selectSlide(index)}
            />
          );
        })}
      </div>
      <div aria-live={playing ? 'off' : 'polite'} className="demo-banner-slide">
        {slide.previous !== slide.index && <img className="demo-banner-slide__previous" aria-hidden="true" alt="" src={`/images/demo-banners/${cards[slide.previous].id}.webp`} />}
        <div key={current.id} role="group" aria-roledescription={t('สไลด์')}
          aria-label={t('แบนเนอร์ {current} จาก {total}', { current: slide.index + 1, total: cards.length })}
          data-direction={slide.previous === slide.index ? undefined : slide.direction === 1 ? 'forward' : 'back'}>
          <DemoCampaignCard card={current} onAction={onAction} />
        </div>
      </div>
    </section>
  );
}

export function HomeDemoCampaigns({ placement, onAction }: {
  placement: DemoPlacement;
  onAction: (action: DemoCampaignAction) => void;
}) {
  const t = useT();
  const { label, cards } = demoCampaigns[placement];
  if (placement === 'top') return <DemoBannerCarousel onAction={onAction} />;

  return (
    <section
      data-demo-placement={placement}
      aria-label={t(label)}
      className={`demo-banners demo-banners--${placement}`}
    >
      {cards.map(card => <DemoCampaignCard key={card.id} card={card} onAction={onAction} />)}
    </section>
  );
}
