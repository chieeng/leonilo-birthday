import { useEffect, useRef } from 'react';
import Curtain from './Curtain.jsx';
import { config } from '../config.js';
import walk from '../photos/walk.webp';

const clamp = value => Math.min(1, Math.max(0, value));

// The show ends: the curtain closes as the guest reaches the bottom of the page.
export default function Finale() {
  const section = useRef(null);
  const text = useRef(null);

  const progress = () => {
    const box = section.current?.getBoundingClientRect();
    if (!box) return 0;
    return clamp(-box.top / Math.max(1, box.height - innerHeight));
  };
  const open = () => 1 - clamp(progress() * 1.15);

  useEffect(() => {
    const update = () => {
      const shown = clamp((progress() - 0.55) / 0.35);
      text.current.style.opacity = shown;
      text.current.style.transform = `translateY(${(1 - shown) * 24}px)`;
    };
    update();
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    return () => {
      removeEventListener('scroll', update);
      removeEventListener('resize', update);
    };
  }, []);

  return (
    <footer className="finale" ref={section}>
      <div className="finale-stage">
        <img src={walk} width="1536" height="1100" loading="lazy" alt="Leonilo and his wife walking away down a boardwalk, arms around each other" />
        <Curtain getOpen={open} />
        <div className="finale-text" ref={text}>
          <p className="thanks">Daghang salamat!</p>
          <p>See you on December 25.</p>
          {config.builderName && (
            <p className="credit">
              Designed by {config.builderLink ? <a href={config.builderLink}>{config.builderName}</a> : config.builderName}
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
