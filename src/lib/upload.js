import { config } from '../config.js';

export const uploadsReady = () => Boolean(config.cloudinaryCloudName && config.cloudinaryUploadPreset);

const slug = text =>
  text.normalize('NFD').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase().slice(0, 40) || 'guest';

// "=" and "|" separate values in Cloudinary's context field, so they must be escaped.
const escapeContext = text => text.replace(/([=|\\])/g, '\\$1');

/** Sends the video to Cloudinary. onProgress receives 0 to 100. */
export function uploadVideo({ file, name, relationship, onProgress }) {
  const form = new FormData();
  form.append('upload_preset', config.cloudinaryUploadPreset);
  form.append('tags', 'birthday-greeting');
  form.append('context', `name=${escapeContext(name)}|relationship=${escapeContext(relationship)}`);
  // The guest's name becomes the video's name in Cloudinary, so the videos are easy to sort
  // when editing. The preset picks the file's real ID, so nobody can replace another video.
  const type = (file.name.match(/\.[a-z0-9]{2,5}$/i) || ['.mp4'])[0];
  form.append('file', file, `${slug(name)}${type}`);

  const request = new XMLHttpRequest();
  const done = new Promise((resolve, reject) => {
    request.upload.onprogress = event => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    request.onload = () => (request.status >= 200 && request.status < 300 ? resolve() : reject(new Error('refused')));
    request.onerror = () => reject(new Error('network'));
    request.onabort = () => reject(new Error('cancelled'));
    request.open('POST', `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudinaryCloudName)}/video/upload`);
    request.send(form);
  });
  return { done, cancel: () => request.abort() };
}
