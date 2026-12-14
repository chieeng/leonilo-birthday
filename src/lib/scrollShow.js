import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Each section makes its own entrance, moved by the guest's scrolling. Every one ends
// at the section's normal layout, so nothing here is needed to read or use the page.
const follow = (trigger, start, end) => ({ trigger, start, end, scrub: 0.5 });

function scenes(phone) {
  const enter = (target, from, trigger, start, end, ease = 'power2.out') =>
    gsap.from(target, { ...from, ease, scrollTrigger: follow(trigger, start, end) });

  // The photo of him sinks back while the next section slides over it.
  gsap.to('.hero-photo', { scale: 1.14, ease: 'none', scrollTrigger: follow('.opening', 'top top', '+=100%') });
  gsap.to('.hero-text', { y: -90, opacity: 0, ease: 'none', scrollTrigger: follow('.opening', 'top top', '+=65%') });

  // The 60 starts so large that only its photos show, then settles.
  enter('.sixty-number', { scale: phone ? 2.6 : 3, yPercent: 30 }, '.sixty', 'top 95%', 'top 8%', 'power1.out');

  // The ticket swings in as if hung from a string.
  enter('.coming-ticket', { rotation: phone ? -22 : -32, xPercent: phone ? -35 : -55, yPercent: -25, transformOrigin: '50% -60%' }, '.coming', 'top 85%', phone ? 'top 22%' : 'top 12%', 'back.out(1.5)');
  enter('.coming-form > *', { x: phone ? 0 : 120, y: phone ? 50 : 0, opacity: 0, stagger: 0.12 }, '.coming-form', 'top 95%', 'top 50%');

  // The map opens from the middle, like a stage.
  gsap.fromTo('.location-map',
    { clipPath: phone ? 'inset(14% 16% 14% 16% round 28px)' : 'inset(16% 30% 16% 30% round 48px)' },
    { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power1.inOut', scrollTrigger: follow('.location-map', 'top 90%', 'top 25%') });
  enter('.location-text > *', { y: 60, opacity: 0, stagger: 0.15 }, '.location-text', 'top 98%', 'top 75%');

  // The photos fan up into place.
  enter('.gallery-stage', { yPercent: 28, scale: 0.72, rotation: 5 }, '.gallery', 'top 80%', 'top 10%');

  // "Can't come?" and "Be on the big screen" meet in the middle, then the screen stands up.
  enter('.video-head h2 > span:first-child', { xPercent: -45, opacity: 0 }, '.video', 'top 85%', 'top 30%');
  enter('.video-head h2 > span:last-child', { xPercent: 45, opacity: 0 }, '.video', 'top 80%', 'top 25%');
  enter('.screen', { rotationX: 58, scale: 0.8, y: 80, transformPerspective: 900, transformOrigin: '50% 100%' }, '.screen', 'top 100%', 'top 45%');
  enter('.tips li', { x: -40, opacity: 0, stagger: 0.15 }, '.tips', 'top 90%', 'top 55%');
  enter('.card', { y: 90, rotation: phone ? 0 : 3 }, '.card', 'top 100%', 'top 65%');

  // Headings rise word by word.
  gsap.utils.toArray('h2').forEach(heading => {
    const words = heading.querySelectorAll('.rise > span');
    if (words.length) enter(words, { yPercent: 115, rotation: 7, stagger: 0.12 }, heading, 'top 96%', 'top 62%');
  });

  gsap.from('.finale-stage img', { scale: 1.3, ease: 'none', scrollTrigger: follow('.finale', 'top bottom', 'bottom bottom') });
}

/** Starts the scroll transitions. Returns a function that removes them. */
export function startScrollShow() {
  const media = gsap.matchMedia();
  media.add({ phone: '(max-width: 700px) and (prefers-reduced-motion: no-preference)', wide: '(min-width: 701px) and (prefers-reduced-motion: no-preference)' },
    context => scenes(context.conditions.phone));

  // The guest count and messages change the page height, so measure again when they appear.
  let height = document.body.offsetHeight;
  let timer = 0;
  const sizes = new ResizeObserver(() => {
    if (document.body.offsetHeight === height) return;
    height = document.body.offsetHeight;
    clearTimeout(timer);
    timer = setTimeout(() => ScrollTrigger.refresh(), 250);
  });
  sizes.observe(document.body);
  document.fonts?.ready.then(() => ScrollTrigger.refresh());

  return () => {
    clearTimeout(timer);
    sizes.disconnect();
    media.revert();
  };
}
