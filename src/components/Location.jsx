import { lazy, Suspense } from 'react';
import Words from './Words.jsx';
import Near from './Near.jsx';
import { venue } from '../config.js';

// The map library is large, so it only downloads when a guest gets close to it.
const FlightMap = lazy(() => import('./FlightMap.jsx'));

const directions = venue.googleMapsLink || `https://www.google.com/maps/dir/?api=1&destination=${venue.latitude},${venue.longitude}`;

export default function Location() {
  return (
    <section className="location" id="location">
      <h2><Words>Here's where to find us</Words></h2>
      <Near className="location-map">
        <Suspense fallback={null}><FlightMap /></Suspense>
      </Near>
      <div className="location-text">
        <div>
          <address>{venue.address || 'Dumanjug, Cebu'}</address>
          {venue.landmark && <p>{venue.landmark}</p>}
          {!venue.exactPin && <p>The pin marks Barangay Calaboon. When you get there, ask for Purok Sto. Niño.</p>}
        </div>
        <a className="button button-red" href={directions} target="_blank" rel="noopener noreferrer">Get directions in Google Maps</a>
      </div>
    </section>
  );
}
