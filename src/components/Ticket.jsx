import { useEffect, useRef, useState } from 'react';
import TearTicket from './react-bits/TearTicket.jsx';
import Words from './Words.jsx';
import GuestCount from './GuestCount.jsx';
import { config } from '../config.js';
import { copyText } from '../lib/copy.js';
import { PLACES } from '../lib/places.js';
import { myReply, repliesAreSaved, saveReply } from '../lib/rsvp.js';
import { throwPetals } from '../lib/confetti.js';

const pasteWhere = config.contactName
  ? `in your chat with ${config.contactName}`
  : 'in a comment on the Facebook post, or in a message to whoever shared this page with you';

const narrow = matchMedia('(max-width: 700px)');

const sent = myReply();

export default function Ticket() {
  const [name, setName] = useState(sent?.name || '');
  const [people, setPeople] = useState(sent ? String(sent.people) : '1');
  const [place, setPlace] = useState(sent?.place || '');
  const [latest, setLatest] = useState(null);
  const [torn, setTorn] = useState(Boolean(sent));
  const [copied, setCopied] = useState(null);
  const [saving, setSaving] = useState(sent ? 'done' : 'no'); // no, now, done, failed, taken
  const [changed, setChanged] = useState(false);
  const [replied, setReplied] = useState(Boolean(sent));
  const [tall, setTall] = useState(narrow.matches);
  const ticket = useRef(null);
  const nameField = useRef(null);
  const form = useRef(null);

  useEffect(() => {
    const change = () => setTall(narrow.matches);
    narrow.addEventListener('change', change);
    return () => narrow.removeEventListener('change', change);
  }, []);

  const message = `Hi! This is ${name.trim()}. I'm coming to Leonilo's ${config.age ? `${config.age}th ` : ''}birthday on December 25. ${
    people === '1' ? 'Just me.' : `There will be ${people} of us.`
  }`;

  const saves = repliesAreSaved();

  const ready = /\p{L}.*\p{L}/u.test(name) && (!repliesAreSaved() || Boolean(place)) && Number(people) >= 1 && Number(people) <= 30;

  const edit = change => {
    change();
    setChanged(true);
    setCopied(null);
    if (saving !== 'now') setSaving('no');
  };

  const tear = () => {
    setTorn(true);
    throwPetals(ticket.current);
  };

  const save = async () => {
    setSaving('now');
    setCopied(null);
    try {
      const totals = await saveReply({ name: name.trim(), people, place });
      if (totals) setLatest(totals);
      setSaving('done');
      setChanged(false);
      setReplied(true);
    } catch (error) {
      setSaving(error.message === 'taken' ? 'taken' : 'failed');
    }
  };

  const copy = () => {
    if (config.messengerLink) window.open(config.messengerLink, '_blank', 'noopener');
    copyText(message).then(setCopied);
  };

  // Tearing the ticket is the reply, so it only tears once the details are filled in.
  const tornByHand = () => {
    tear();
    if (saves) save();
  };
  const askFirst = () => {
    if (!ready && !torn) form.current?.reportValidity();
  };

  const reply = event => {
    event.preventDefault();
    if (saving === 'now' || (saving === 'done' && !changed)) return;
    if (!torn) tear();
    if (saves) save();
    else copy();
  };

  const buttonText = () => {
    if (!saves) return torn ? 'Copy my reply' : "I'm coming";
    if (saving === 'now') return 'Saving...';
    if (saving === 'failed') return 'Try again';
    if (replied) return 'Update my reply';
    return torn ? 'Save my reply' : "I'm coming";
  };

  return (
    <section className="coming" id="coming">
      <div className="coming-ticket" ref={ticket} onPointerDownCapture={askFirst} onKeyDownCapture={askFirst}>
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
          disabled={!ready && !torn}
          onTear={tornByHand}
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

      <form className="coming-form" ref={form} onSubmit={reply}>
        <h2><Words>Here's your ticket</Words></h2>
        <p>Put your name on it, then tear it to say you're coming.</p>
        <div className="fields">
          <div>
            <label htmlFor="guest-name">Your name</label>
            <input id="guest-name" ref={nameField} value={name} onChange={e => edit(() => setName(e.target.value))} disabled={saving === 'now'} autoComplete="name" maxLength={40} required pattern=".*\p{L}.*\p{L}.*" title="Type your name" />
          </div>
          <div>
            <label htmlFor="guest-count">How many?</label>
            <input id="guest-count" type="number" inputMode="numeric" min="1" max="30" value={people} onChange={e => edit(() => setPeople(e.target.value))} disabled={saving === 'now'} required />
          </div>
        </div>
        {saves && (
          <div className="from">
            <label htmlFor="guest-place">Where are you coming from?</label>
            <select id="guest-place" value={place} onChange={e => edit(() => setPlace(e.target.value))} disabled={saving === 'now'} required>
              <option value="" disabled>Choose a place</option>
              {Object.entries(PLACES).map(([area, names]) => (
                <optgroup key={area} label={area}>
                  {names.map(item => <option key={item}>{item}</option>)}
                </optgroup>
              ))}
              <option value="Somewhere else">Somewhere else</option>
            </select>
          </div>
        )}
        {(saving !== 'done' || changed) && <button className="button" type="submit" aria-disabled={saving === 'now'}>{buttonText()}</button>}
        <div className="note" aria-live="polite">
          {saves && saving === 'no' && torn && <p>{replied ? 'Press Update my reply to save the change.' : name.trim() && place ? 'Save your reply, so we know to expect you.' : 'Fill in your details and save, so we know to expect you.'}</p>}
          {saving === 'done' && (
            <div className="saved">
              <strong>You're on the list, {name.trim()}!</strong>
              <p>See you on December 25. This phone has replied. If the number of people changes, edit it above and update your reply.</p>
            </div>
          )}
          {saving === 'taken' && <p>Someone named {name.trim()} has already replied. If that was you on another phone, you're already on the list. If not, add your last name.</p>}
          {saving === 'failed' && (
            <p>
              Your reply wasn't saved. Check your connection and try again, or{' '}
              <button className="text-button" type="button" onClick={copy}>copy your reply</button> and send it to us.
            </p>
          )}
          {!saves && copied === null && torn && <p>Last step: copy your reply, so we know to expect you.</p>}
          {copied === true && <p>Your reply is copied. Paste it {pasteWhere}.</p>}
          {copied === false && <p>Copy this and paste it {pasteWhere}: “{message}”</p>}
        </div>
      </form>
      <GuestCount latest={latest} />
    </section>
  );
}
