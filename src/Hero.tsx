import { useEffect, useRef, useState } from 'react';
import { ArrowDown, Pause, Play } from 'lucide-react';

type Connection = EventTarget & { saveData?: boolean };
const compact = window.matchMedia('(width < 768px) and (orientation: portrait)');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const connection = (navigator as Navigator & { connection?: Connection }).connection;
const posterOnly = () => reduced.matches || Boolean(connection?.saveData);

export function Hero() {
  const [portrait, setPortrait] = useState(compact.matches);
  const [staticMedia, setStaticMedia] = useState(posterOnly);
  const [override, setOverride] = useState(false);
  const [paused, setPaused] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const variant = portrait ? 'portrait' : 'landscape';

  useEffect(() => {
    const updateFormat = () => { setPortrait(compact.matches); setFailed(false); setPlaying(false); };
    const updatePreference = () => { setStaticMedia(posterOnly()); setOverride(false); setPlaying(false); };
    compact.addEventListener('change', updateFormat);
    reduced.addEventListener('change', updatePreference);
    connection?.addEventListener('change', updatePreference);
    return () => {
      compact.removeEventListener('change', updateFormat);
      reduced.removeEventListener('change', updatePreference);
      connection?.removeEventListener('change', updatePreference);
    };
  }, []);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (paused) { element.pause(); return; }
    let current = true;
    element.play().catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [variant, staticMedia, override, failed, paused]);

  return <section id="home" className="hero" aria-labelledby="hero-title">
    <picture className="hero-media">
      <source media="(width < 768px) and (orientation: portrait)" srcSet="/media/hero/portrait.webp" />
      <img src="/media/hero/landscape.webp" alt="" fetchPriority="high" />
    </picture>
    {(!staticMedia || override) && !failed && <video key={variant} ref={video}
      className={`hero-media ${playing ? 'visible' : ''}`} src={`/media/hero/${variant}.mp4`} muted
      loop playsInline preload="metadata" aria-hidden="true"
      onPlaying={() => setPlaying(true)} onError={() => { setFailed(true); setPlaying(false); }} />}
    <div className="hero-shade" />
    <div className="wrap hero-inner">
      <div className="hero-copy">
        <p className="eyebrow">Premium automotive LED lights</p>
        <h1 id="hero-title">OWN THE<br /><em>NIGHT.</em></h1>
        <p>Three tiers of white LED lighting. Find the bulb type that fits your vehicle.</p>
        <div className="actions"><a className="button primary" href="#products">Explore Products <ArrowDown /></a>
          <a className="button outline" href="#contact">Contact Us</a></div>
      </div>
      <button className="video-control" type="button" aria-label={playing && !paused ? 'Pause hero video' : 'Play hero video'} onClick={() => {
        if (playing && !paused) { setPaused(true); return; }
        setPaused(false); setOverride(true); setFailed(false);
      }}>{playing && !paused ? <Pause /> : <Play />}</button>
    </div>
  </section>;
}
