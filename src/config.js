// Everything you need to fill in is here. Leave a value as '' if you don't have it yet.
export const config = {
  startTime: '6:00 PM', // if this changes, change PARTY_START below too
  age: '60',

  // Optional. If these are blank, guests are told to reply on the Facebook post
  // or message whoever shared the page with them.
  contactName: '', // the name guests know your mom by
  messengerLink: '', // e.g. 'https://m.me/her.username'

  videoDeadline: 'Sunday, December\u00a020',

  // The web app address from your Google Sheet (see README.md). Ends in /exec.
  // While this is blank, guests copy their reply instead.
  guestListUrl: 'https://script.google.com/macros/s/AKfycbzUV9qfGlKpVcmhAgLRkHE-q9jTwk-y8-IL4ttwrpIL7xxrGIP2DHmHYcUeJqZyiefP/exec',

  // From your Cloudinary account (see README.md). Both are safe to be public.
  cloudinaryCloudName: 'vff1q9ut',
  cloudinaryUploadPreset: 'birthday-greetings',

  // Footer credit
  builderName: 'Ritchie Jay Donasco Erag',
  builderLink: 'https://github.com/chieeng'
};

export const venue = {
  address: 'Purok Sto. Niño, Calaboon, Dumanjug, Cebu', // the full address, shown on the page. While blank, only the town is shown.
  landmark: '', // e.g. 'Beside the chapel, red gate'
  latitude: 10.0553288,
  longitude: 123.4214438,
  exactPin: true, // false means the point above is only the middle of the barangay
  googleMapsLink: '' // optional. While blank, directions go to the point above.
};

// Video greetings stop being accepted when Sunday, December 20 ends (Philippine time).
export const VIDEOS_CLOSE = '2026-12-21T00:00:00+08:00';
export const videosClosed = () => Date.now() >= Date.parse(VIDEOS_CLOSE);

export const PARTY_START = '2026-12-25T18:00:00+08:00';
export const PARTY_DAY_END = '2026-12-26T00:00:00+08:00';
export const MAX_VIDEO_MB = 100; // limit on Cloudinary's free plan
