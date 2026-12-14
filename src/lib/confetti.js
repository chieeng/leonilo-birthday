const COLORS = ['#a5122b', '#d63a52', '#fffaf0', '#e7a72e', '#f3cf83'];

/** Throws petals from the middle of an element. */
export function throwPetals(element) {
  if (!element || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = element.getBoundingClientRect();
  const layer = document.createElement('div');
  layer.className = 'petals';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  const flights = Array.from({ length: 70 }, (_, i) => {
    const petal = document.createElement('i');
    const size = 8 + Math.random() * 12;
    petal.style.cssText = `left:${box.left + box.width / 2}px;top:${box.top + box.height / 2}px;width:${size}px;height:${size * 1.4}px;background:${COLORS[i % COLORS.length]}`;
    layer.append(petal);
    const angle = Math.random() * Math.PI * 2;
    const reach = 120 + Math.random() * Math.min(innerWidth * 0.5, 460);
    const x = Math.cos(angle) * reach;
    const y = Math.sin(angle) * reach * 0.7 - 160;
    const spin = Math.random() * 900 - 450;
    return petal.animate(
      [
        { transform: 'translate(-50%, -50%) scale(.2)', opacity: 1, easing: 'cubic-bezier(.1, .8, .3, 1)' },
        { transform: `translate(${x}px, ${y}px) rotate(${spin}deg) rotateX(160deg)`, opacity: 1, offset: 0.35, easing: 'cubic-bezier(.4, 0, .8, .6)' },
        { transform: `translate(${x * 1.25}px, ${y + innerHeight * 0.75}px) rotate(${spin * 2}deg) rotateX(700deg)`, opacity: 0 }
      ],
      { duration: 2400 + Math.random() * 1200, fill: 'forwards' }
    ).finished;
  });
  Promise.allSettled(flights).then(() => layer.remove());
}
