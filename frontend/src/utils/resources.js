export const resourceLabels = {
  books: 'Book',
  notes: 'Notes',
  'past-papers': 'Past Paper',
  assessments: 'Assessment',
  'teaching-resources': 'Teaching Resource',
  announcements: 'Announcement',
  services: 'Service'
};

export const resourceTypeLabels = {
  books: 'Books',
  notes: 'Notes',
  'past-papers': 'Past Papers & Exams',
  assessments: 'Assessments & Exercises',
  'teaching-resources': 'Teaching Resources',
  announcements: 'Announcements',
  services: 'Educational Services'
};

export const sectionLabels = {
  GENERAL: 'General',
  TVET: 'TVET',
  SCIENCE: 'Science',
  PRIMARY: 'Primary',
  SECONDARY: 'Secondary',
  TTC: 'TTC'
};

export function resourcePath(item) {
  const type = item.resourceType || 'books';
  if (type === 'announcements') return `/announcements/${item.slug || item.id}`;
  return `/resource/${type}/${item.slug || item.id}`;
}

export function formatDate(value, options = {}) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-RW', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options
  }).format(date);
}

export function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(Number(value) || 0);
}

export function formatWatchTime(seconds) {
  const total = Number(seconds) || 0;
  if (total < 60) return `${total}s`;
  const minutes = Math.floor(total / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  return remaining ? `${hours}h ${remaining}m` : `${hours}h`;
}

export function formatMoney(value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(Number(value) || 0);
}

export function initials(value = '') {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((word) => word[0])
    .join('')
    .toUpperCase() || 'SEH';
}

export function resourceMeta(item) {
  return [
    item.subject?.name,
    item.class?.name,
    item.trade?.name,
    item.academicYear,
    item.publishedYear,
    item.year
  ].filter(Boolean);
}

export function truncate(value, length = 130) {
  if (!value) return '';
  const text = String(value).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return text.length > length ? `${text.slice(0, length).trim()}…` : text;
}

export function downloadLabel(item) {
  if (item.markingGuideUrl && item.fileUrl) return 'Paper & guide';
  if (item.markingGuideUrl) return 'Marking guide';
  if (item.fileUrl || item.paperFileUrl) return 'Download';
  return 'Read online';
}
