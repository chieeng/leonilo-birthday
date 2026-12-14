import { useState } from 'react';
import CircularGallery from './react-bits/CircularGallery.jsx';
import Words from './Words.jsx';
import Near from './Near.jsx';

const files = import.meta.glob('../photos/gallery/*.webp', { eager: true, import: 'default' });
const photo = (name, alt) => ({ image: files[`../photos/gallery/${name}.webp`], alt });

const photos = [
  photo('sofa', 'Leonilo laughing on the sofa at home'),
  photo('bridge', 'Leonilo and his wife smiling together among the trees'),
  photo('castle', 'Leonilo on a tiled bridge leading to a shrine'),
  photo('dog', 'Leonilo petting a brown dog'),
  photo('heart', 'Leonilo sitting in a giant red heart by the sea'),
  photo('mall', 'Leonilo and his wife smiling at the mall'),
  photo('beach', 'Leonilo in sunglasses on a white sand beach'),
  photo('shrine', 'Leonilo with his hands on his hips beside blooming bougainvillea'),
  photo('selfie', 'A selfie of Leonilo and his wife'),
  photo('dolphins', 'Leonilo in front of three dolphin statues by the sea'),
  photo('portrait', 'Leonilo relaxing on a sofa in a white shirt'),
  photo('dome', 'Leonilo and his wife at a seaside garden seat'),
  photo('sea', 'Leonilo standing by the shore under a cloudy sky'),
  photo('chair', 'Leonilo sitting back in a round woven chair')
];

export default function Gallery() {
  const [touched, setTouched] = useState(false);
  return (
    <section className="gallery">
      <h2><Words>A few of our favorite photos</Words></h2>
      <p>Swipe sideways to look around. Tap a photo to see it up close.</p>
      <Near className="gallery-stage">
        <div className="gallery-fill" onPointerDown={() => setTouched(true)}>
          <CircularGallery items={photos} bend={2.2} itemAspect={0.75} itemSize={1.25} gap={0.16} borderRadius={0.04} showTitles={false} autoScroll={touched ? 0 : 0.35} dpr={Math.min(devicePixelRatio, 1.75)} aria-label="Photos of Leonilo" />
        </div>
      </Near>
    </section>
  );
}
