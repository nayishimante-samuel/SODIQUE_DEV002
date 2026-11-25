const prisma = require('../config/prisma');
const { asyncHandler } = require('../utils/asyncHandler');
const { adminResources, relationIncludes, urlFields, emailFields } = require('../config/resources');
const { storeFile } = require('../services/storage.service');
const { uniqueSlug } = require('../utils/slug');
const {
  cleanText,
  cleanRichText,
  cleanUrl,
  cleanEmail,
  normalizeSection
} = require('../utils/sanitize');
const { logAdminActivity } = require('../utils/activity');

function getConfig(req) {
  return adminResources[req.params.resourceType] || null;
}

function includeFor(config) {
  return Object.fromEntries(config.relations.map((key) => [key, relationIncludes[key]]));
}

function parseBoolean(value) {
  return value === true || value === 'true' || value === 'on' || value === '1' || value === 1;
}

function parseInteger(value, field) {
  if (value === '' || value === null || value === undefined) return null;
  const number = Number(value);
  if (!Number.isInteger(number) || number < 0) {
    throw Object.assign(new Error(`${field} must be a whole number.`), { statusCode: 400 });
  }
  return number;
}

function parseDateValue(value, field) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw Object.assign(new Error(`${field} must be a valid date.`), { statusCode: 400 });
  }
  return date;
}

function parseData(config, body, files, isCreate) {
  const data = {};
  const allFields = [...config.allowedFields];

  for (const field of allFields) {
    if (files?.[field]) {
      data[field] = files[field];
      continue;
    }
    if (!(field in body)) continue;

    const raw = body[field];
    if (field === 'slug') {
      const slug = cleanText(raw, 100);
      if (slug) data.slug = slug;
      continue;
    }
    if (config.boolFields?.includes(field)) {
      data[field] = parseBoolean(raw);
      continue;
    }
    if (config.intFields?.includes(field)) {
      data[field] = parseInteger(raw, field);
      continue;
    }
    if (config.dateFields?.includes(field)) {
      data[field] = parseDateValue(raw, field);
      continue;
    }
    if (field === 'section') {
      data[field] = normalizeSection(raw);
      continue;
    }
    if (urlFields.has(field) || config.uploads && Object.values(config.uploads).includes(field)) {
      if (!raw) {
        data[field] = null;
      } else {
        const url = cleanUrl(raw);
        if (!url) throw Object.assign(new Error(`${field} must be a valid http(s) URL.`), { statusCode: 400 });
        data[field] = url;
      }
      continue;
    }
    if (emailFields.has(field)) {
      if (!raw) {
        data[field] = null;
      } else {
        const email = cleanEmail(raw);
        if (!email) throw Object.assign(new Error(`${field} must be a valid email address.`), { statusCode: 400 });
        data[field] = email;
      }
      continue;
    }
    if (field.endsWith('Id')) {
      data[field] = cleanText(raw, 64) || null;
      continue;
    }
    if (config.richFields?.includes(field)) {
      data[field] = cleanRichText(raw);
      continue;
    }
    const max = ['title', 'name', 'author', 'location', 'altText', 'sourceName'].includes(field) ? 250 : 10000;
    const value = cleanText(raw, max);
    data[field] = value || (field === 'description' || field === 'content' || field === 'excerpt' ? null : '');
  }

  if (isCreate) {
    for (const field of config.required) {
      if (!data[field] || (typeof data[field] === 'string' && !data[field].trim())) {
        throw Object.assign(new Error(`${field} is required.`), { statusCode: 400 });
      }
    }
  }

  return data;
}

async function processUploads(config, req) {
  const files = {};
  if (!req.files) return files;

  for (const [field, target] of Object.entries(config.uploads || {})) {
    const file = req.files[field]?.[0];
    if (file) {
      files[target] = await storeFile(file);
    }
  }
  return files;
}

const list = asyncHandler(async (req, res) => {
  const config = getConfig(req);
  if (!config) return res.status(404).json({ success: false, message: 'Unknown management section.' });

  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const q = cleanText(req.query.q, 120);
  const where = {};

  if (q && config.searchFields?.length) {
    where.OR = config.searchFields.map((field) => ({ [field]: { contains: q } }));
  }
  if (req.query.section) where.section = normalizeSection(req.query.section);
  if (req.query.status === 'published') where.isPublished = true;
  if (req.query.status === 'draft') where.isPublished = false;

  const orderBy = config.dateField === 'sortOrder'
    ? [{ sortOrder: 'asc' }, { createdAt: 'desc' }]
    : config.dateField === 'name'
      ? [{ name: 'asc' }]
      : [{ createdAt: 'desc' }];

  const [items, total] = await Promise.all([
    prisma[config.model].findMany({
      where,
      include: includeFor(config),
      orderBy,
      skip: (page - 1) * limit,
      take: limit
    }),
    prisma[config.model].count({ where })
  ]);

  res.json({
    success: true,
    items,
    pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) }
  });
});

const getOne = asyncHandler(async (req, res) => {
  const config = getConfig(req);
  if (!config) return res.status(404).json({ success: false, message: 'Unknown management section.' });
  const item = await prisma[config.model].findUnique({
    where: { id: req.params.id },
    include: includeFor(config)
  });
  if (!item) return res.status(404).json({ success: false, message: 'Record not found.' });
  res.json({ success: true, item });
});

const create = asyncHandler(async (req, res) => {
  const config = getConfig(req);
  if (!config) return res.status(404).json({ success: false, message: 'Unknown management section.' });

  const uploads = await processUploads(config, req);
  const data = parseData(config, req.body, uploads, true);
  const slugSource = data.title || data.name || 'resource';
  data.slug = await uniqueSlug(prisma[config.model], data.slug || slugSource);

  const item = await prisma[config.model].create({ data, include: includeFor(config) });
  await logAdminActivity({
    adminId: req.admin.id,
    action: 'CREATE',
    entityType: config.singular,
    entityId: item.id,
    details: { label: item.title || item.name || item.id },
    ipAddress: req.ip
  });

  res.status(201).json({ success: true, message: `${config.singular} created.`, item });
});

const update = asyncHandler(async (req, res) => {
  const config = getConfig(req);
  if (!config) return res.status(404).json({ success: false, message: 'Unknown management section.' });

  const existing = await prisma[config.model].findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ success: false, message: 'Record not found.' });

  const uploads = await processUploads(config, req);
  const data = parseData(config, req.body, uploads, false);
  if (data.slug) {
    data.slug = await uniqueSlug(prisma[config.model], data.slug, existing.id);
  }

  const item = await prisma[config.model].update({
    where: { id: existing.id },
    data,
    include: includeFor(config)
  });

  await logAdminActivity({
    adminId: req.admin.id,
    action: 'UPDATE',
    entityType: config.singular,
    entityId: item.id,
    details: { label: item.title || item.name || item.id },
    ipAddress: req.ip
  });

  res.json({ success: true, message: `${config.singular} updated.`, item });
});

const remove = asyncHandler(async (req, res) => {
  const config = getConfig(req);
  if (!config) return res.status(404).json({ success: false, message: 'Unknown management section.' });

  const existing = await prisma[config.model].findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ success: false, message: 'Record not found.' });

  await prisma[config.model].delete({ where: { id: existing.id } });
  await logAdminActivity({
    adminId: req.admin.id,
    action: 'DELETE',
    entityType: config.singular,
    entityId: existing.id,
    details: { label: existing.title || existing.name || existing.id },
    ipAddress: req.ip
  });

  res.json({ success: true, message: `${config.singular} deleted.` });
});

module.exports = { list, getOne, create, update, remove };
