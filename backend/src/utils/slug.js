const slugify = require('slugify');

function baseSlug(value) {
  return slugify(String(value || 'resource'), {
    lower: true,
    strict: true,
    trim: true
  }).slice(0, 80) || 'resource';
}

async function uniqueSlug(delegate, value, excludeId = null) {
  const root = baseSlug(value);
  let candidate = root;
  let counter = 2;

  while (counter < 500) {
    const existing = await delegate.findFirst({
      where: {
        slug: candidate,
        ...(excludeId ? { id: { not: excludeId } } : {})
      },
      select: { id: true }
    });
    if (!existing) return candidate;
    candidate = `${root}-${counter}`;
    counter += 1;
  }

  return `${root}-${Date.now()}`;
}

module.exports = { baseSlug, uniqueSlug };
