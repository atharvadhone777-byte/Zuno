// Small helpers for validation and consistent errors (no extra libraries needed).
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export const bad = (msg) => new HttpError(400, msg);
export const forbidden = (msg = 'You are not allowed to do that.') => new HttpError(403, msg);
export const missing = (msg = 'Not found.') => new HttpError(404, msg);

export const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

const urlRe = /^https:\/\/[^\s]+$/i;
export const isUrl = (v) => typeof v === 'string' && urlRe.test(v) && v.length < 1000;
export const urlList = (arr, max) =>
  Array.isArray(arr) ? arr.filter(isUrl).slice(0, max) : [];

export const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const PUBLIC = 'fullName username profilePicture bio location';
