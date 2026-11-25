const sanitizeHtml = require('sanitize-html');

const plainOptions = {
  allowedTags: [],
  allowedAttributes: {},
  disallowedTagsMode: 'discard'
};

const richOptions = {
  allowedTags: [
    'p', 'br', 'strong', 'b', 'em', 'i', 'u', 'h2', 'h3', 'h4',
    'ul', 'ol', 'li', 'blockquote', 'a', 'code', 'pre', 'hr', 'table',
    'thead', 'tbody', 'tr', 'th', 'td', 'img'
  ],
  allowedAttributes: {
    a: ['href', 'target', 'rel'],
    img: ['src', 'alt', 'title']
  },
  allowedSchemes: ['http', 'https', 'mailto'],
  allowedSchemesByTag: { img: ['http', 'https'] },
  transformTags: {
    a: (tagName, attribs) => ({
      tagName,
      attribs: {
        ...attribs,
        rel: 'noopener noreferrer nofollow',
        target: '_blank'
      }
    })
  }
};

function cleanText(value, maxLength = 5000) {
  if (value === undefined || value === null) return '';
  const cleaned = sanitizeHtml(String(value), plainOptions).trim();
  return cleaned.slice(0, maxLength);
}

function cleanRichText(value, maxLength = 100000) {
  if (value === undefined || value === null) return '';
  return sanitizeHtml(String(value), richOptions).trim().slice(0, maxLength);
}

function cleanUrl(value) {
  if (!value) return null;
  const raw = String(value).trim();
  if (!raw) return null;
  if (raw.startsWith('/')) return raw.slice(0, 2048);
  try {
    const url = new URL(raw);
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    return url.toString().slice(0, 2048);
  } catch {
    return null;
  }
}

function cleanEmail(value) {
  const email = cleanText(value, 254).toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

function normalizeSection(value) {
  const section = String(value || 'GENERAL').toUpperCase();
  return ['GENERAL', 'TVET', 'SCIENCE', 'PRIMARY', 'SECONDARY', 'TTC'].includes(section) ? section : 'GENERAL';
}

module.exports = {
  cleanText,
  cleanRichText,
  cleanUrl,
  cleanEmail,
  normalizeSection
};
