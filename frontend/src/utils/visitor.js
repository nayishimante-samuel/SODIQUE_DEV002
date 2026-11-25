const VISITOR_KEY = 'seh_visitor_key';
const SESSION_KEY = 'seh_session_key';
const LIKES_KEY = 'seh_likes';

function randomId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  return `seh-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function getVisitorKey() {
  let value = localStorage.getItem(VISITOR_KEY);
  if (!value) {
    value = randomId();
    localStorage.setItem(VISITOR_KEY, value);
  }
  return value;
}

export function getSessionId() {
  let value = sessionStorage.getItem(SESSION_KEY);
  if (!value) {
    value = randomId();
    sessionStorage.setItem(SESSION_KEY, value);
  }
  return value;
}

function readLikes() {
  try {
    return JSON.parse(localStorage.getItem(LIKES_KEY) || '{}');
  } catch {
    return {};
  }
}

export function isLikedLocally(resourceType, resourceId) {
  return Boolean(readLikes()[`${resourceType}:${resourceId}`]);
}

export function setLikedLocally(resourceType, resourceId, liked) {
  const likes = readLikes();
  const key = `${resourceType}:${resourceId}`;
  if (liked) likes[key] = true;
  else delete likes[key];
  localStorage.setItem(LIKES_KEY, JSON.stringify(likes));
}
