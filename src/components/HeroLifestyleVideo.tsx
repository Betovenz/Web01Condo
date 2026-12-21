import { Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useT } from '../i18n/language';

const motionPreference = '(prefers-reduced-motion: reduce)';
// Pexels footage 6570951 and 36716015, edited as a muted loop.
const poster = '/images/hero/condo-lifestyle.webp';
const videoUrl = '/images/hero/condo-lifestyle.mp4';

export function HeroLifestyleVideo() {
  const t = useT();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [loadVideo, setLoadVideo] = useState(() => !window.matchMedia(motionPreference).matches);
  const [playing, setPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia(motionPreference);
    const stopOnReducedMotion = () => {
      if (preference.matches) videoRef.current?.pause();
    };
    preference.addEventListener('change', stopOnReducedMotion);
    return () => preference.removeEventListener('change', stopOnReducedMotion);
  }, []);

  useEffect(() => {
    if (loadVideo) void videoRef.current?.play().catch(() => setPlaying(false));
  }, [loadVideo]);

  function togglePlayback() {
    if (!loadVideo) {
      setLoadVideo(true);
      return;
    }
    const video = videoRef.current;
    if (video?.paused) void video.play().catch(() => setPlaying(false));
    else video?.pause();
  }

  return <>
    <img className="hero-lifestyle-media absolute inset-0 -z-30 size-full object-cover" src={poster} alt="" fetchPriority="high" />
    {loadVideo && !unavailable && <video
      ref={videoRef}
      src={videoUrl}
      poster={poster}
      loop
      muted
      playsInline
      preload="none"
      aria-hidden="true"
      className="hero-lifestyle-media absolute inset-0 -z-20 size-full object-cover"
      onPlaying={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      onError={() => setUnavailable(true)}
    />}
    {!unavailable && <button
      type="button"
      aria-label={playing ? t('พักวิดีโอแบนเนอร์') : t('เล่นวิดีโอแบนเนอร์')}
      onClick={togglePlayback}
      className="hero-video-control absolute right-4 bottom-4 z-10 grid size-11 place-items-center rounded-full border border-white/70 bg-slate-950/80 text-white hover:bg-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-6"
    >
      {playing ? <Pause size={19} aria-hidden="true" /> : <Play size={19} aria-hidden="true" />}
    </button>}
  </>;
}
