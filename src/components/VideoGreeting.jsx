import { useEffect, useRef, useState } from 'react';
import LightRays from './react-bits/LightRays.jsx';
import Words from './Words.jsx';
import Near from './Near.jsx';
import { config, MAX_VIDEO_MB, videosClosed } from '../config.js';
import { uploadsReady, uploadVideo } from '../lib/upload.js';
import { throwPetals } from '../lib/confetti.js';

const contact = config.contactName || 'whoever shared this page with you';
const messengerHelp = `You can also send the video on Messenger to ${contact}.`;

export default function VideoGreeting() {
  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [status, setStatus] = useState('idle'); // idle, sending, sent
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const upload = useRef(null);
  const sentHeading = useRef(null);
  const screen = useRef(null);

  // Let guests watch their own video on the "big screen" before sending it.
  useEffect(() => {
    if (!file) {
      setPreview('');
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (status === 'sent') {
      sentHeading.current?.focus({ preventScroll: true });
      throwPetals(screen.current);
    }
    if (status !== 'sending') return undefined;
    const warn = event => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [status]);

  const choose = event => {
    const picked = event.target.files[0] ?? null;
    if (!picked) return;
    setError('');
    if (picked.type && !picked.type.startsWith('video/')) {
      setFile(null);
      setError('That file is not a video. Choose a video from your phone.');
    } else if (picked.size > MAX_VIDEO_MB * 1000 * 1000) {
      setFile(null);
      setError(`That video is over ${MAX_VIDEO_MB} MB. Record a shorter one. ${messengerHelp}`);
    } else {
      setFile(picked);
    }
    event.target.value = '';
  };

  const send = async event => {
    event.preventDefault();
    if (videosClosed()) return setError('Sorry, video greetings closed on Sunday, December 20.');
    if (!file) return setError('Choose your video first.');
    if (!uploadsReady()) return setError(`Video sending isn't open yet. ${messengerHelp}`);
    setError('');
    setProgress(0);
    setStatus('sending');
    try {
      upload.current = uploadVideo({ file, name: name.trim(), relationship: relationship.trim(), onProgress: setProgress });
      await upload.current.done;
      setStatus('sent');
    } catch (problem) {
      setStatus('idle');
      if (problem.message === 'network') setError(`The connection dropped before your video finished. Try again on Wi-Fi. ${messengerHelp}`);
      else if (problem.message === 'refused') setError(`Your video didn't go through. Try again. ${messengerHelp}`);
    }
  };

  const another = () => {
    setFile(null);
    setStatus('idle');
  };

  const locked = status !== 'idle';

  return (
    <section className="video" id="video">
      <Near className="rays">
        <LightRays raysColor="#ffd9a0" raysOrigin="top-center" lightSpread={0.55} rayLength={2.2} raysSpeed={0.6} intensity={0.9} glow={0.5} clickPulse={false} maxDevicePixelRatio={1} />
      </Near>
      <div className="video-head">
        <h2><span><Words>Send him a greeting</Words></span> <span><Words>for the big screen</Words></span></h2>
        <p>Coming or not, record a short birthday message for him. We'll join them all into one video and play it at the party.</p>
      </div>

      {videosClosed() && status !== 'sent' ? (
        <div className="video-closed card">
          <h3>Video greetings are closed</h3>
          <p>Thank you to everyone who sent one. We'll play them for him on December 25.</p>
        </div>
      ) : (
      <form className="video-form" onSubmit={send}>
        <div className="screen" ref={screen}>
          {preview ? (
            <video key={preview} src={preview} controls playsInline preload="metadata" aria-label="Your greeting" />
          ) : (
            <label className="screen-empty">
              <input type="file" accept="video/*" onChange={choose} />
              <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" /><path d="M26 20v24l19-12z" /></svg>
              <strong>Choose or record a video</strong>
              <span>Up to {MAX_VIDEO_MB} MB</span>
            </label>
          )}
        </div>
        {file && !locked && (
          <p className="screen-file">
            <span>{file.name} ({(file.size / 1e6).toFixed(1)} MB)</span>
            <label className="text-button">
              <input type="file" accept="video/*" onChange={choose} />
              Change video
            </label>
          </p>
        )}

        <div className="video-below">
          <div className="tips">
            <p>Please send yours by <strong>{config.videoDeadline}</strong>.</p>
            <ul>
              <li>Turn your phone sideways.</li>
              <li>Face a window or a light, somewhere quiet.</li>
              <li>Say your name and how you know him.</li>
              <li>Keep it to 20 or 30 seconds.</li>
            </ul>
          </div>

          {status === 'sent' ? (
            <div className="card sent">
              <h3 ref={sentHeading} tabIndex={-1}>Your video was sent</h3>
              <p>Thank you, {name.trim()}! We'll play it for him on December 25.</p>
              <button className="button button-red" type="button" onClick={another}>Send another video</button>
            </div>
          ) : (
            <div className="card">
              <fieldset disabled={locked}>
                <label htmlFor="video-name">Your name</label>
                <input id="video-name" value={name} onChange={e => setName(e.target.value)} autoComplete="name" maxLength={60} required pattern=".*\S.*" />
                <label htmlFor="video-rel">How do you know him?</label>
                <input id="video-rel" value={relationship} onChange={e => setRelationship(e.target.value)} placeholder="Cousin, classmate, neighbor" maxLength={60} required pattern=".*\S.*" />
              </fieldset>
              {status === 'sending' ? (
                <div className="sending">
                  <progress max="100" value={progress} aria-label="Sending your video" />
                  <p>{progress < 100 ? `Sending, ${progress}%. Keep this page open.` : 'Almost done. Keep this page open.'}</p>
                  <button className="text-button" type="button" onClick={() => upload.current?.cancel()}>Cancel</button>
                </div>
              ) : (
                <button className="button button-red" type="submit">Send video</button>
              )}
              <p className="error" role="alert">{error}</p>
              <p className="small">Your video will be shown to the guests at the party.</p>
              {config.messengerLink && (
                <a className="messenger" href={config.messengerLink} target="_blank" rel="noopener noreferrer">Send it on Messenger instead</a>
              )}
            </div>
          )}
        </div>
      </form>
      )}
    </section>
  );
}
