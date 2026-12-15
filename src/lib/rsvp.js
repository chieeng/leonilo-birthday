import { config } from '../config.js';

export const repliesAreSaved = () => Boolean(config.guestListUrl);

// Each phone gets one reply. Replying again from the same phone updates that reply
// instead of adding a new one, and the page remembers what this phone sent.
const read = key => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null; // Storage can be blocked, such as in private browsing.
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // See above.
  }
};

let replyId = read('reply-id');
function getReplyId() {
  if (!replyId) {
    replyId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
    write('reply-id', replyId);
  }
  return replyId;
}

/** What this phone already sent, or null: { name, people, place } */
export const myReply = () => read('my-reply');

const isSummary = value => Number.isFinite(value?.people) && Array.isArray(value?.places);

/** The total and the places only: { people: 12, places: ['Davao', 'Bogo'] } */
export async function getGuestSummary() {
  const summary = await (await fetch(config.guestListUrl)).json();
  if (!isSummary(summary)) throw new Error('no summary');
  return summary;
}

/** Adds the guest to the Google Sheet and returns the new totals. Throws if the reply was not saved. */
export async function saveReply({ name, people, place }) {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 20000);
  try {
    const response = await fetch(config.guestListUrl, {
      method: 'POST',
      body: new URLSearchParams({ id: getReplyId(), name, people, place }),
      signal: stop.signal
    });
    const result = await response.json();
    if (!result.ok) throw new Error(result.reason || 'not saved');
    write('my-reply', { name, people, place });
    return isSummary(result) ? result : null;
  } finally {
    clearTimeout(timer);
  }
}
