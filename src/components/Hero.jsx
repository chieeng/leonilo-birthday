import Countdown from './Countdown.jsx';
import Curtain from './Curtain.jsx';
import { config, videosClosed } from '../config.js';
import heroPhoto from '../photos/hero.webp';

const ease = t => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

// Opens shortly after the page loads, then starts to close as the guest scrolls on.
const heroOpen = seconds => {
  const intro = ease(Math.min(1, Math.max(0, (seconds - 0.7) / 2.6)));
  const scrolled = Math.min(1, scrollY / innerHeight);
  return intro * (1 - 0.5 * scrolled);
};

function Letters({ text, from }) {
  return [...text].map((letter, i) => (
    <span key={i} style={{ '--i': from + i }}>{letter}</span>
  ));
}

export default function Hero() {
  return (
    <section className="hero">
      <img
        className="hero-photo"
        src={heroPhoto}
        width="1400"
        height="1867"
        alt="Leonilo smiling on a seaside boardwalk, one arm resting on the railing"
        fetchPriority="high"
      />
      <Curtain getOpen={heroOpen} />
      <div className="hero-text">
        <p className="greeting">Malipayong adlawng natawhan!</p>
        <h1 aria-label="Leonilo Erag">
          <span className="word" aria-hidden="true"><Letters text="Leonilo" from={0} /></span>{' '}
          <span className="word" aria-hidden="true"><Letters text="Erag" from={7} /></span>
        </h1>
        <div className="hero-row">
          <p className="invite">
            December 25{config.startTime && `, ${config.startTime}`}
            <br />
            Dumanjug, Cebu
          </p>
          <div className="actions">
            <a className="button button-light" href="#coming">I'm coming</a>
            {!videosClosed() && <a className="button button-outline" href="#video">Send a video greeting</a>}
          </div>
          <Countdown />
        </div>
      </div>
    </section>
  );
}
