import { useEffect, useRef, useState } from 'react';
import TearTicket from './react-bits/TearTicket.jsx';
import { config } from '../config.js';
import { copyText } from '../lib/copy.js';
import { throwPetals } from '../lib/confetti.js';

const pasteWhere = config.contactName
  ? `in your chat with ${config.contactName}`
  : 'in a comment on the Facebook post, or in a message to whoever shared this page with you';

const narrow = matchMedia('(max-width: 700px)');

export default function Ticket() {
  const [name, setName] = useState('');
  const [people, setPeople] = useState('1');
  const [torn, setTorn] = useState(false);
  const [copied, setCopied] = useState(null);
  const [tall, setTall] = useState(narrow.matches);
  const ticket = useRef(null);
  const nameField = useRef(null);

  useEffect(() => {
    const change = () => setTall(narrow.matches);
    narrow.addEventListener('change', change);
    return () => narrow.removeEventListener('change', change);
  }, []);

  const message = `Hi! This is ${name.trim()}. I'm coming to Leonilo's ${config.age ? `${config.age}th ` : ''}birthday on December 25. ${
    people === '1' ? 'Just me.' : `There will be ${people} of us.`
  }`;

  const tear = () => {
    setTorn(true);
    throwPetals(ticket.current);
    if (!name.trim()) nameField.current?.focus({ preventScroll: true });
  };

  const reply = event => {
    event.preventDefault();
    if (config.messengerLink) window.open(config.messengerLink, '_blank', 'noopener');
    copyText(message).then(setCopied);
    if (!torn) tear();
  };

  return (
    <section className="coming" id="coming">
      <div className="coming-ticket" ref={ticket}>
        <TearTicket
          key={tall ? 'tall' : 'wide'}
          orientation={tall ? 'vertical' : 'horizontal'}
          width={tall ? 320 : 640}
          height={tall ? 500 : 320}
          stubSize={tall ? 120 : 150}
          holes={13}
          holeSize={8}
          notch={12}
          radius={14}
          rotate={tall ? -2 : -4}
          background="#fffaf0"
          stubBackground="#ffd9a0"
          color="#7d0c20"
          border={false}
          tearAngle={14}
          stretch={14}
          resistance={0.15}
          torn={torn}
          onTear={tear}
          ariaLabel="Tear the ticket to say you're coming"
          stub={<div className="stub"><strong>I'm coming!</strong><span>{tall ? 'Pull down to tear' : 'Pull to tear'}</span></div>}
        >
          <div className="ticket-face">
            <p className="ticket-for">{name.trim() || 'Your name here'}{Number(people) > 1 && ` + ${people - 1}`}</p>
            <p className="ticket-title">Leonilo's {config.age ? `${config.age}th ` : ''}birthday</p>
            <dl>
              <div><dt>Date</dt><dd>Friday, Dec 25</dd></div>
              <div><dt>Time</dt><dd>{config.startTime || 'To follow'}</dd></div>
              <div><dt>Place</dt><dd>Dumanjug, Cebu</dd></div>
            </dl>
          </div>
        </TearTicket>
      </div>

      <form className="coming-form" onSubmit={reply}>
        <h2>Here's your ticket</h2>
        <p>Put your name on it, then tear it to say you're coming.</p>
        <div className="fields">
          <div>
            <label htmlFor="guest-name">Your name</label>
            <input id="guest-name" ref={nameField} value={name} onChange={e => { setName(e.target.value); setCopied(null); }} autoComplete="name" maxLength={40} required pattern=".*\S.*" />
          </div>
          <div>
            <label htmlFor="guest-count">How many?</label>
            <input id="guest-count" type="number" inputMode="numeric" min="1" max="30" value={people} onChange={e => { setPeople(e.target.value); setCopied(null); }} required />
          </div>
        </div>
        <button className="button" type="submit">{torn ? 'Copy my reply' : "I'm coming"}</button>
        <div className="note" aria-live="polite">
          {copied === null && torn && <p>Last step: copy your reply, so we know to expect you.</p>}
          {copied === true && <p>Your reply is copied. Paste it {pasteWhere}.</p>}
          {copied === false && <p>Copy this and paste it {pasteWhere}: “{message}”</p>}
        </div>
        <p className="small">Need the address? Message us and we'll send it to you.</p>
      </form>
    </section>
  );
}
