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
const CLOSE = venue.exactPin ? 17 : 14.6;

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

// Lay satellite photos over the drawn map. Names and roads stay on top, and the
// drawn map underneath still shows if the photos can't load.
function addSatellite(map) {
  const layers = map.getStyle().layers;
  map.addSource('satellite', {
    type: 'raster',
    tiles: ['https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
    tileSize: 256,
    maxzoom: 18, // there are no closer photos of Dumanjug
    attribution: 'Photos: Esri, Vantor, Earthstar Geographics, and the GIS User Community'
  });
  const firstOnTop = layers.find(layer => /^(tunnel|road|bridge)_/.test(layer.id) || layer.type === 'symbol');
  map.addLayer({ id: 'satellite', type: 'raster', source: 'satellite' }, firstOnTop?.id);

  for (const { id, type } of layers) {
    if (/_casing$|hatching$|^building|^road_area|^landuse_|^aeroway/.test(id)) map.setLayoutProperty(id, 'visibility', 'none');
    else if (type === 'line' && /^(tunnel|road|bridge)_/.test(id)) map.setPaintProperty(id, 'line-opacity', 0.45);
    else if (type === 'symbol' && /^(label|water|highway-name|poi|airport)/.test(id)) {
      map.setPaintProperty(id, 'text-color', '#fffaf0');
      map.setPaintProperty(id, 'text-halo-color', '#14252bdd');
      map.setPaintProperty(id, 'text-halo-width', 1.6);
    }
  }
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
    let flying = false;

    const face = document.createElement('div');
    face.className = 'map-pin';
    face.innerHTML = `<span><img src="${pinPhoto}" alt="" /></span>`;
    const pin = new maplibregl.Marker({ element: face, anchor: 'bottom' }).setLngLat(PLACE);

    const land = () => {
      flying = false;
      map.keyboard.enable();
      pin.addTo(map);
      setState('landed');
    };
    const arrival = { center: PLACE, zoom: CLOSE, pitch: venue.exactPin ? 45 : 40, bearing: venue.exactPin ? -18 : 0 };
    const fly = () => {
      started = true;
      flying = false;
      pin.remove();
      map.stop();
      map.keyboard.disable();
      setState('flying');
      if (still) {
        map.jumpTo(arrival);
        land();
        return;
      }
      map.fitBounds(PHILIPPINES, { animate: false, pitch: 0, bearing: 0 });
      setStop('Philippines');
      flying = true;
      map.flyTo({ ...arrival, duration: 9000, curve: 1.5, essential: true });
    };

    // Touches pass through the map during the flight (see styles.css). If anything else
    // interrupts it, carry on from where it stopped.
    const finish = () => {
      if (!flying || map.isMoving()) return;
      if (map.getZoom() > CLOSE - 0.1) land();
      else map.flyTo({ ...arrival, duration: 4000, curve: 1.5, essential: true });
    };
    flight.current = fly;

    const startIfReady = () => ready && visible && !started && fly();
    map.on('style.load', () => {
      dress(map);
      addSatellite(map);
    });
    map.once('load', () => {
      ready = true;
      setTimeout(startIfReady, 600);
    });
    map.on('move', () => setStop(stopAt(map.getZoom())));
    map.on('moveend', () => setTimeout(finish));
    map.on('error', () => !map.isStyleLoaded() && !ready && setState('failed'));

    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      startIfReady();
    }, { threshold: 0.45 });
    watcher.observe(box.current);
    return () => {
      flying = false;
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
