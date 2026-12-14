import MaskedHeading from './react-bits/MaskedHeading.jsx';
import Words from './Words.jsx';
import Near from './Near.jsx';
import { config } from '../config.js';
import collage from '../photos/collage.webp';

export default function Sixty() {
  if (!config.age) return null;
  return (
    <section className="sixty">
      <Near className="sixty-number">
        <MaskedHeading text={config.age} tag="p" src={collage} textScale={0.86} weight={400} lineHeight={0.82} tracking={-0.02} fillScale={1.08} parallax={30} drift={14} />
      </Near>
      <h2><Words>{`He's turning ${config.age}.`}</Words><br /><Words>Come and celebrate!</Words></h2>
    </section>
  );
}
