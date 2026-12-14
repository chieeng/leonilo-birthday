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
  // The guest's name goes in the file name, so the videos are easy to sort when editing.
  form.append('public_id', `${slug(name)}-${Date.now()}`);
  form.append('tags', 'birthday-greeting');
  form.append('context', `name=${escapeContext(name)}|relationship=${escapeContext(relationship)}`);
  form.append('file', file);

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
