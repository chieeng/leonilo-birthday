import Hero from './components/Hero.jsx';
import Sixty from './components/Sixty.jsx';
import Ticket from './components/Ticket.jsx';
import Location from './components/Location.jsx';
import Gallery from './components/Gallery.jsx';
import VideoGreeting from './components/VideoGreeting.jsx';
import Finale from './components/Finale.jsx';

export default function App() {
  return (
    <>
      <main>
        <Hero />
        <Sixty />
        <Ticket />
        <Location />
        <Gallery />
        <VideoGreeting />
      </main>
      <Finale />
    </>
  );
}
