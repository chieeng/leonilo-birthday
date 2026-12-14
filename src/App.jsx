import { useLayoutEffect } from 'react';
import Hero from './components/Hero.jsx';
import Sixty from './components/Sixty.jsx';
import Ticket from './components/Ticket.jsx';
import Location from './components/Location.jsx';
import Gallery from './components/Gallery.jsx';
import VideoGreeting from './components/VideoGreeting.jsx';
import Finale from './components/Finale.jsx';
import { startScrollShow } from './lib/scrollShow.js';

export default function App() {
  useLayoutEffect(startScrollShow, []);
  return (
    <>
      <main>
        <div className="opening">
          <Hero />
          <Sixty />
        </div>
        <Ticket />
        <Location />
        <Gallery />
        <VideoGreeting />
      </main>
      <Finale />
    </>
  );
}
