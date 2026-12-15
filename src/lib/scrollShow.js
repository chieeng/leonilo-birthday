import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// The page is a stack of stage cards. A section holds still and dims while the next
// one slides over it, and each section makes its entrance inside its own card.
// Every entrance ends at the normal layout before the guest needs to read it.
const follow = (trigger, start, end) => ({ trigger, start, end, scrub: 0.4 });

// Holds a section in place while the next card covers it.
function stack(section) {
  const held = () => Math.min(section.offsetHeight, innerHeight);
  const range = {
    trigger: section,
    start: () => (section.offsetHeight > innerHeight ? 'bottom bottom' : 'top top'),
    end: () => `+=${held()}`,
    invalidateOnRefresh: true
  };
  ScrollTrigger.create({ ...range, pin: true, pinSpacing: false });
  const veil = document.createElement('div');
  veil.className = 'veil';
  section.append(veil);
  const radius = getComputedStyle(section).borderTopLeftRadius;
  gsap.timeline({ scrollTrigger: { ...range, scrub: true }, defaults: { ease: 'none' } })
    .to(section, { scale: 0.92, borderRadius: radius, transformOrigin: '50% 100%' }, 0)
    .to(veil, { opacity: 0.72 }, 0);
  return () => veil.remove();
}

function scenes(phone) {
  const enter = (target, from, trigger, start, end, ease = 'power2.out') =>
    gsap.from(target, { ...from, ease, immediateRender: true, scrollTrigger: follow(trigger, start, end) });

  // The opening photo stays put and dims while the white card slides over it.
  gsap.to('.hero-photo', { scale: 1.1, filter: 'brightness(0.4)', ease: 'none', scrollTrigger: follow('.opening', 'top top', '+=100%') });
  gsap.to('.hero-text', { y: -60, opacity: 0, ease: 'power1.in', scrollTrigger: follow('.opening', 'top top', '+=40%') });
  const veils = gsap.utils.toArray('.sixty, .coming, .location, .gallery, .video').map(stack);

  // The 60 grows out of the card, its photos already inside.
  enter('.sixty-number', { scale: 0.55, opacity: 0.2 }, '.sixty', 'top 85%', 'top 15%', 'power2.out');

  // The ticket swings on a pin at its top, inside its own card.
  enter('.coming-ticket', { rotation: phone ? -14 : -18, y: -30, transformOrigin: '50% 0%' }, '.coming-ticket', 'top 100%', 'top 35%', 'back.out(2)');
  enter('.coming-form > :not(h2, h2 + p)', { y: 36, opacity: 0, stagger: 0.08 }, '.coming-form', 'top 95%', 'top 60%');

  // The map opens from the middle, like a stage.
  gsap.fromTo('.location-map',
    { clipPath: phone ? 'inset(5% 9% 5% 9% round 26px)' : 'inset(7% 18% 7% 18% round 44px)' },
    { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power1.inOut', immediateRender: true, scrollTrigger: follow('.location-map', 'top 95%', 'top 30%') });
  enter('.location-text > *', { y: 40, opacity: 0, stagger: 0.1 }, '.location-text', 'top 100%', 'top 80%');

  // The photo wheel rises and settles.
  enter('.gallery-stage', { scale: 0.86, rotation: 3, opacity: 0.4 }, '.gallery-stage', 'top 100%', 'top 45%');

  // The big screen stands up before anything below it appears.
  enter('.screen', { rotationX: 32, scale: 0.9, transformPerspective: 1100, transformOrigin: '50% 100%' }, '.screen', 'top 100%', 'top 60%');
  enter('.tips > *, .card', { y: 40, opacity: 0, stagger: 0.1 }, '.video-below', 'top 100%', 'top 75%');

  // Headings rise word by word, then the line under them follows.
  gsap.utils.toArray('h2').forEach(heading => {
    const words = heading.querySelectorAll('.rise > span');
    if (!words.length) return;
    enter(words, { yPercent: 110, rotation: 6, stagger: 0.05 }, heading, 'top 100%', 'top 72%');
    const line = heading.nextElementSibling;
    if (line?.tagName === 'P') enter(line, { y: 24, opacity: 0 }, heading, 'top 92%', 'top 66%');
  });

  gsap.from('.finale-stage img', { scale: 1.25, ease: 'none', scrollTrigger: follow('.finale', 'top bottom', 'bottom bottom') });
  return () => veils.forEach(remove => remove());
}

/** Starts the scroll transitions. Returns a function that removes them. */
export function startScrollShow() {
  const media = gsap.matchMedia();
  media.add({ phone: '(max-width: 700px) and (prefers-reduced-motion: no-preference)', wide: '(min-width: 701px) and (prefers-reduced-motion: no-preference)' },
    context => scenes(context.conditions.phone));

  // The guest count and messages make a card taller after the page has loaded. A held
  // card keeps the size it had when measured, so measure again whenever a card changes.
  const heights = new Map();
  let timer = 0;
  const sizes = new ResizeObserver(entries => {
    let changed = false;
    for (const { target } of entries) {
      const height = Math.round(target.offsetHeight);
      if (heights.has(target) && Math.abs(heights.get(target) - height) > 1) changed = true;
      heights.set(target, height);
    }
    if (!changed) return;
    clearTimeout(timer);
    timer = setTimeout(() => ScrollTrigger.refresh(), 200);
  });
  // Watch what is inside each card, because a held card's own box keeps a fixed size.
  document.querySelectorAll('main section > *, footer > *').forEach(part => sizes.observe(part));
  document.fonts?.ready.then(() => ScrollTrigger.refresh());

  return () => {
    clearTimeout(timer);
    sizes.disconnect();
    media.revert();
  };
}
