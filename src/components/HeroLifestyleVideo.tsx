import { useEffect, useRef, useState } from 'react';

const motionPreference = '(prefers-reduced-motion: reduce)';
// Pexels footage 6570951 and 36716015, edited as a muted loop.
const poster = '/images/hero/condo-lifestyle.webp';
const videoUrl = '/images/hero/condo-lifestyle.mp4';

export function HeroLifestyleVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [loadVideo, setLoadVideo] = useState(() => !window.matchMedia(motionPreference).matches);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia(motionPreference);
    const stopOnReducedMotion = () => {
      if (preference.matches) {
        videoRef.current?.pause();
        setLoadVideo(false);
      } else {
        setLoadVideo(true);
      }
    };
    preference.addEventListener('change', stopOnReducedMotion);
    return () => preference.removeEventListener('change', stopOnReducedMotion);
  }, []);

  useEffect(() => {
    if (loadVideo) void videoRef.current?.play().catch(() => {});
  }, [loadVideo]);

  return <>
    <img className="hero-lifestyle-media absolute inset-0 -z-30 size-full object-cover" src={poster} alt="" fetchPriority="high" />
    {loadVideo && !unavailable && <video
      ref={videoRef}
      src={videoUrl}
      poster={poster}
      autoPlay
      loop
      muted
      playsInline
      preload="auto"
      aria-hidden="true"
      className="hero-lifestyle-media absolute inset-0 -z-20 size-full object-cover"
      onError={() => setUnavailable(true)}
    />}
  </>;
}
