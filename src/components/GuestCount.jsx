import { useEffect, useRef, useState } from 'react';
import Counter from './react-bits/Counter.jsx';
import { getGuestSummary, repliesAreSaved } from '../lib/rsvp.js';
import { describePlaces } from '../lib/places.js';

/** How many people are coming and from where. Names never leave the Google Sheet. */
export default function GuestCount({ latest }) {
  const ref = useRef(null);
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    if (!repliesAreSaved()) return undefined;
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watcher.disconnect();
      // If the count can't load, the page simply doesn't show one.
      getGuestSummary().then(loaded => setSummary(current => current ?? loaded), () => {});
    }, { rootMargin: '900px' });
    watcher.observe(ref.current);
    return () => watcher.disconnect();
  }, []);

  const guests = latest ?? summary;
  const places = guests ? describePlaces(guests.places) : '';

  return (
    <div className="guests" ref={ref} aria-live="polite">
      {guests?.people > 0 && (
        <>
          <p className="guests-count" role="img" aria-label={`${guests.people} ${guests.people === 1 ? 'person is' : 'people are'} coming`}>
            <Counter value={guests.people} fontSize="1em" fade={0.1} />
            <span>{guests.people === 1 ? 'person is coming' : 'people are coming'}</span>
          </p>
          {places && <p className="guests-places">Joining us from {places}.</p>}
        </>
      )}
    </div>
  );
}
