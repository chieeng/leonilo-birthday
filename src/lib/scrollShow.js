import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// One quiet reveal used everywhere: things fade up a little the first time they come
// into view, then stay put. Nothing is tied to the scroll position, so the page never
// holds, tilts or shrinks while a guest is reading.
const REVEAL = '.sixty-number, main h2, main h2 + p, .coming-ticket, .coming-form > :not(h2, h2 + p), .location-map, .location-text > *, .gallery-stage, .screen, .tips, .card';

function scenes() {
  // The opening photo dims gently as the first card slides over it.
  gsap.to('.hero-photo', { filter: 'brightness(0.55)', ease: 'none', scrollTrigger: { trigger: '.opening', start: 'top top', end: '+=100%', scrub: true } });

  gsap.set(REVEAL, { y: 28, opacity: 0 });
  ScrollTrigger.batch(REVEAL, {
    start: 'top 92%',
    once: true,
    onEnter: items => gsap.to(items, { y: 0, opacity: 1, duration: 0.7, ease: 'power2.out', stagger: 0.08, overwrite: true })
  });
}

/** Starts the scroll reveals. Returns a function that removes them. */
export function startScrollShow() {
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', scenes);
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  return () => media.revert();
}
