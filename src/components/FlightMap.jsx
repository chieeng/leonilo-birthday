import { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import 'maplibre-gl/dist/maplibre-gl.css';
import pinPhoto from '../photos/pin.webp';
import { venue } from '../config.js';

maplibregl.setWorkerUrl(workerUrl);

const PHILIPPINES = [[116.6, 4.8], [126.8, 19.4]];
const PLACE = [venue.longitude, venue.latitude];
// Without the exact spot, stop while the whole barangay is still in view.
const CLOSE = venue.exactPin ? 16.6 : 14.6;

const stopAt = zoom => (zoom < 6.4 ? 'Philippines' : zoom < 10.8 ? 'Cebu' : zoom < 13.6 ? 'Dumanjug' : 'Calaboon');

// Repaint the map in the colors of the page.
function dress(map) {
  const paint = (layer, property, value) => map.getLayer(layer) && map.setPaintProperty(layer, property, value);
  paint('background', 'background-color', '#f4efe2');
  paint('water', 'fill-color', '#2b6479');
  paint('landcover_wood', 'fill-color', '#b9cfa6');
  paint('landcover_grass', 'fill-color', '#d3dfbf');
  paint('landuse_residential', 'fill-color', '#f1e3cd');
  paint('building-3d', 'fill-extrusion-color', '#e8cfae');
  for (const road of ['road_trunk_primary', 'road_secondary_tertiary', 'bridge_trunk_primary', 'bridge_secondary_tertiary']) paint(road, 'line-color', '#f2bd62');
  if (map.getLayer('natural_earth')) map.setLayoutProperty('natural_earth', 'visibility', 'none');
}

export default function FlightMap() {
  const box = useRef(null);
  const flight = useRef(null);
  const [stop, setStop] = useState('Philippines');
  const [state, setState] = useState('loading'); // loading, flying, landed, failed

  useEffect(() => {
    let map;
    try {
      map = new maplibregl.Map({
        container: box.current,
        style: 'https://tiles.openfreemap.org/styles/liberty',
        bounds: PHILIPPINES,
        cooperativeGestures: true, // one finger keeps scrolling the page
        attributionControl: { compact: true },
        pixelRatio: Math.min(devicePixelRatio, 2)
      });
    } catch {
      setState('failed');
      return undefined;
    }
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ready = false;
    let visible = false;
    let started = false;

    const face = document.createElement('div');
    face.className = 'map-pin';
    face.innerHTML = `<span><img src="${pinPhoto}" alt="" /></span>`;
    const pin = new maplibregl.Marker({ element: face, anchor: 'bottom' }).setLngLat(PLACE);

    const land = () => {
      pin.addTo(map);
      setState('landed');
    };
    const fly = () => {
      started = true;
      pin.remove();
      map.stop();
      setState('flying');
      const arrival = { center: PLACE, zoom: CLOSE, pitch: venue.exactPin ? 55 : 40, bearing: venue.exactPin ? -18 : 0 };
      if (still) {
        map.jumpTo(arrival);
        land();
        return;
      }
      map.fitBounds(PHILIPPINES, { animate: false, pitch: 0, bearing: 0 });
      setStop('Philippines');
      map.flyTo({ ...arrival, duration: 9000, curve: 1.5, essential: true }, { flight: true });
    };
    flight.current = fly;

    const startIfReady = () => ready && visible && !started && fly();
    map.on('style.load', () => dress(map));
    map.once('load', () => {
      ready = true;
      setTimeout(startIfReady, 600);
    });
    map.on('move', () => setStop(stopAt(map.getZoom())));
    map.on('moveend', event => event.flight && map.getZoom() > CLOSE - 0.5 && land());
    map.on('error', () => !map.isStyleLoaded() && !ready && setState('failed'));

    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      startIfReady();
    }, { threshold: 0.45 });
    watcher.observe(box.current);
    return () => {
      watcher.disconnect();
      map.remove();
    };
  }, []);

  return (
    <div className="map" data-state={state}>
      <div className="map-canvas" ref={box} role="region" aria-label={`Map showing ${venue.address || 'Dumanjug, Cebu'}`} />
      {state === 'failed' ? (
        <p className="map-failed">The map didn't load. Use the Google Maps button below.</p>
      ) : (
        <p className="map-stop" aria-hidden="true" key={state === 'landed' ? 'here' : stop}>{state === 'landed' ? 'See you here!' : stop}</p>
      )}
      {state === 'landed' && <button className="button map-again" type="button" onClick={() => flight.current()}>Fly in again</button>}
    </div>
  );
}
