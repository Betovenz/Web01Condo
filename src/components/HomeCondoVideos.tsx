import { ArrowUpRight, ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { railCopies, useLoopingRail } from '../hooks/useLoopingRail';
import { useT } from '../i18n/language';

const clips = [
  { id: '7706553735693995282', author: 'propertor', title: 'พาชมห้อง Noble State 39', duration: '0:58' },
  { id: '7714595027544001798', author: 'nookavirut', title: 'พาชม Good Day สุขุมวิท 101', duration: '1:37' },
  { id: '7714287818805398790', author: 'propertor', title: 'พาชมห้องมุม Ashton Silom', duration: '1:23' },
  { id: '7712446769761668358', author: 'nookavirut', title: 'พาชม Aspire เกษตร–เสนาฯ', duration: '1:44' },
  { id: '7709132171746774290', author: 'propertor', title: 'พาชมห้อง Loft ที่ Culture Chula', duration: '1:03' },
  { id: '7705852763586006279', author: 'propertor', title: 'พาชมห้องติดสวน Scope Promsri', duration: '0:49' },
] as const;

type CondoClip = (typeof clips)[number];
const tiktokOrigin = 'https://www.tiktok.com';
const arrowClass = 'ui-motion-action grid size-11 shrink-0 place-items-center rounded-full border border-slate-300 bg-white text-brand-900 hover:border-brand-700 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-brand-800';

function CondoVideoPlayer({ clip, onClose }: { clip: CondoClip; onClose: () => void }) {
  const t = useT();
  const playerRef = useRef<HTMLIFrameElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [unavailable, setUnavailable] = useState(false);

  useLayoutEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.origin !== tiktokOrigin || event.source !== playerRef.current?.contentWindow) return;
      if (event.data?.['x-tiktok-player'] === true
        && event.data.type === 'onPlayerError'
        && event.data.value?.errorCode !== 3002) {
        setUnavailable(true);
      }
    }
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  return (
    <div className="relative aspect-[9/16] shrink-0 overflow-hidden rounded-t-[inherit] bg-slate-950">
      <button ref={closeRef} type="button" onClick={onClose} aria-label={t('ปิดเครื่องเล่นคลิป')}
        className="absolute right-1 top-1 z-10 grid size-11 place-items-center rounded-full bg-slate-950/85 text-white hover:bg-slate-900 focus-visible:outline-offset-[-3px] focus-visible:outline-white">
        <X aria-hidden="true" size={18} />
      </button>
      {unavailable ? (
        <p role="status" className="grid h-full place-items-center px-3 text-center text-sm text-white">
          {t('เครื่องเล่นโหลดคลิปนี้ไม่ได้')}
        </p>
      ) : (
        <iframe
          ref={playerRef}
          title={t(clip.title)}
          src={`${tiktokOrigin}/player/v1/${clip.id}?autoplay=1&rel=0`}
          allow="autoplay; fullscreen"
          allowFullScreen
          className="block h-full w-full"
        />
      )}
    </div>
  );
}

export function HomeCondoVideos() {
  const t = useT();
  const { trackRef, groupRef, move } = useLoopingRail<HTMLUListElement>(clips.length, true);
  const [selectedClip, setSelectedClip] = useState<CondoClip | null>(null);
  const playerCardRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    const card = playerCardRef.current;
    const track = trackRef.current;
    if (!selectedClip || !card || !track) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRect.width < entry.boundingClientRect.width * .35) {
        setSelectedClip(current => current === selectedClip ? null : current);
      }
    }, { root: track, threshold: .35 });
    observer.observe(card);
    return () => observer.disconnect();
  }, [selectedClip, trackRef]);

  function playClip(clip: CondoClip, index: number, event: MouseEvent<HTMLButtonElement>) {
    const track = trackRef.current;
    const card = groupRef.current?.children[index];
    if (track && card) {
      const button = card.querySelector('button');
      button?.focus({ preventScroll: true });
      const trackBox = track.getBoundingClientRect();
      const clickedBox = event.currentTarget.getBoundingClientRect();
      const cardBox = card.getBoundingClientRect();
      const visibleWidth = Math.min(clickedBox.right, trackBox.right) - Math.max(clickedBox.left, trackBox.left);
      const mostlyVisible = visibleWidth >= clickedBox.width * .95;
      const scrollPadding = Number.parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0;
      const left = mostlyVisible ? clickedBox.left : trackBox.left + track.clientLeft + scrollPadding;
      // Play from the accessible copy while keeping the clicked tile at the same position.
      track.scrollTo({ left: track.scrollLeft + cardBox.left - left, behavior: 'instant' });
    }
    setSelectedClip(clip);
  }

  function closeClip(index: number) {
    setSelectedClip(null);
    requestAnimationFrame(() => groupRef.current?.children[index]?.querySelector('button')?.focus({ preventScroll: true }));
  }

  function moveClips(direction: -1 | 1) {
    setSelectedClip(null);
    move(direction);
  }

  return (
    <section id="home-tiktok" aria-labelledby="home-tiktok-title" className="mb-6 mt-4 min-w-0 scroll-mt-24">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 id="home-tiktok-title" className="text-lg font-extrabold text-slate-950 sm:text-xl">{t('รีวิวคอนโดบน TikTok')}</h3>
        <div className="flex shrink-0 gap-1.5">
          <button type="button" className={arrowClass} aria-controls="home-tiktok-clips" aria-label={t('คลิปก่อนหน้า')} onClick={() => moveClips(-1)}>
            <ChevronLeft aria-hidden="true" size={18} />
          </button>
          <button type="button" className={arrowClass} aria-controls="home-tiktok-clips" aria-label={t('คลิปถัดไป')} onClick={() => moveClips(1)}>
            <ChevronRight aria-hidden="true" size={18} />
          </button>
        </div>
      </div>
      <div id="home-tiktok-clips" ref={trackRef} className="flex touch-pan-y touch-pinch-zoom snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-px-1 px-1 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {railCopies.map(copy => (
          <ul key={copy} ref={copy === 'main' ? groupRef : undefined} aria-hidden={copy !== 'main' || undefined}
            className="flex shrink-0 gap-3 pr-3">
            {clips.map((clip, index) => {
              const active = copy === 'main' && selectedClip === clip;
              return (
                <li key={clip.id} ref={active ? playerCardRef : undefined} className="w-[clamp(9.5rem,44vw,13.5rem)] shrink-0 snap-start"
                  onKeyDown={active ? (event) => { if (event.key === 'Escape') closeClip(index); } : undefined}>
                  {active ? (
                    <div className="flex h-full flex-col rounded-xl border border-brand-600 bg-white">
                      <CondoVideoPlayer key={clip.id} clip={clip} onClose={() => closeClip(index)} />
                      <div className="px-3 py-2.5">
                        <p className="wrap-anywhere text-sm font-bold text-slate-950">{t(clip.title)}</p>
                        <a href={`${tiktokOrigin}/@${clip.author}/video/${clip.id}`} target="_blank" rel="noopener noreferrer"
                          aria-label={`${t('เปิดคลิปต้นฉบับบน TikTok')} · @${clip.author}`}
                          className="mt-1 inline-flex items-center gap-1 rounded-sm text-xs font-semibold text-brand-800 hover:underline">
                          @{clip.author}<ArrowUpRight aria-hidden="true" size={12} />
                        </a>
                      </div>
                    </div>
                  ) : (
                    <button type="button" tabIndex={copy === 'main' ? undefined : -1}
                      onMouseDown={copy === 'main' ? undefined : (event) => event.preventDefault()}
                      onClick={(event) => playClip(clip, index, event)}
                      className="ui-motion-card group flex h-full w-full min-w-0 cursor-pointer flex-col items-stretch rounded-xl border border-slate-200 bg-white text-left hover:border-brand-600 focus-visible:outline-2 focus-visible:outline-brand-800">
                      <span className="relative block aspect-[9/16] shrink-0 overflow-hidden rounded-t-[inherit] bg-slate-100">
                        <img src={`/images/tiktok-covers/${clip.id}.webp`} alt="" width={540} height={960} loading="lazy" decoding="async"
                          className="ui-motion-image h-full w-full object-cover" />
                        <span aria-hidden="true" className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md bg-slate-950/85 px-2 py-1 text-xs font-bold tabular-nums text-white">
                          <Play size={12} fill="currentColor" />{clip.duration}
                        </span>
                        <span aria-hidden="true" className="absolute bottom-2 right-2 grid size-10 place-items-center rounded-full bg-white/95 text-brand-900 shadow-sm group-hover:bg-brand-900 group-hover:text-white">
                          <Play size={16} fill="currentColor" />
                        </span>
                      </span>
                      <span className="block px-3 py-2.5">
                        <span className="block wrap-anywhere text-sm font-bold text-slate-950">{t(clip.title)}</span>
                        <span className="mt-1 block text-xs text-slate-600">@{clip.author}</span>
                      </span>
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </section>
  );
}
