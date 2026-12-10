import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';

const labels = ['Headlamps', 'Upgrade', 'Beam', 'Nightfall', 'Contrast', 'Roadtest'];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } }).connection;
const allowAutoplay = () => !reducedMotion.matches && !connection?.saveData;

function AdPreview({ index, playing }: { index: number; playing: boolean }) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const element = video.current;
    if (!element || !playing) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < .5) {
        element.pause();
        return;
      }
      if (!element.getAttribute('src')) element.src = `/media/ads/ad-${index + 1}.mp4`;
      element.muted = true;
      void element.play().catch(() => { /* The poster is available when playback is blocked. */ });
    }, { threshold: .5 });
    observer.observe(element);
    return () => {
      observer.disconnect();
      element.pause();
    };
  }, [index, playing]);

  return <video ref={video} className="ad-preview" poster={`/media/ads/ad-${index + 1}.webp`}
    preload="none" width={360} height={640} muted loop playsInline aria-hidden="true" />;
}

export function VideoMarquee() {
  const strip = useRef<HTMLUListElement>(null);
  const scrollHoldUntil = useRef(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const [playing, setPlaying] = useState(allowAutoplay);
  const [active, setActive] = useState<number | null>(null);

  useLayoutEffect(() => {
    if (active !== null) dialog.current?.showModal();
  }, [active]);

  useEffect(() => {
    const respectPreference = () => { if (!allowAutoplay()) setPlaying(false); };
    reducedMotion.addEventListener('change', respectPreference);
    connection?.addEventListener('change', respectPreference);
    return () => {
      reducedMotion.removeEventListener('change', respectPreference);
      connection?.removeEventListener('change', respectPreference);
    };
  }, []);

  const [inView, setInView] = useState(false);
  useEffect(() => {
    const row = strip.current;
    if (!row) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(row);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const row = strip.current;
    if (!playing || !inView || active !== null || !row) return;
    let frame = 0;
    let previous: number | undefined;
    let position = row.scrollLeft;

    function animate(time: number) {
      if (!row) return;
      const elapsed = previous === undefined ? 0 : Math.min(time - previous, 50);
      previous = time;
      if (time < scrollHoldUntil.current || row.matches(':hover, :focus-within')) {
        position = row.scrollLeft;
      } else {
        const end = row.scrollWidth - row.clientWidth;
        if (end > 0) {
          position = position + elapsed * .033;
          if (position >= end) position = 0;
          row.scrollLeft = position;
        }
      }
      frame = requestAnimationFrame(animate);
    }

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [playing, inView, active]);

  function holdScroll() {
    scrollHoldUntil.current = performance.now() + 5000;
  }

  function step(direction: number) {
    const row = strip.current;
    const card = row?.firstElementChild;
    if (!row || !card) return;
    holdScroll();
    row.scrollBy({ left: direction * (card.getBoundingClientRect().width + 16),
      behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }

  return <section id="videos" aria-labelledby="videos-title">
    <div className="wrap section">
      <div className="section-head">
        <h2 id="videos-title">NIGHTLUX IN ACTION.</h2>
        <div className="actions">
          <button className="icon-button" aria-label="Previous video cards" onClick={() => step(-1)}><ChevronLeft /></button>
          <button className="icon-button" aria-label={playing ? 'Pause video marquee' : 'Play video marquee'}
            onClick={() => setPlaying(!playing)}>{playing ? <Pause /> : <Play />}</button>
          <button className="icon-button" aria-label="Next video cards" onClick={() => step(1)}><ChevronRight /></button>
        </div>
      </div>
      <ul className="video-strip" ref={strip} onTouchMove={holdScroll} onWheel={holdScroll}>
        {labels.map((label, index) => <li key={label}>
          <button className="ad-card" aria-label={`Watch ${label}`} onClick={() => setActive(index)}>
            <AdPreview index={index} playing={playing && active === null} />
            <span className="ad-play"><Play /></span>
            <span className="ad-title">{label}</span>
          </button>
        </li>)}
      </ul>
    </div>
    <dialog ref={dialog} className="ad-dialog" aria-label={active === null ? 'NIGHTLUX video' : labels[active]}
      onClose={() => setActive(null)}>
      <button className="icon-button close" aria-label="Close video" onClick={() => dialog.current?.close()}><X /></button>
      {active !== null && <video src={`/media/ads/ad-${active + 1}.mp4`} controls playsInline autoPlay />}
    </dialog>
  </section>;
}
