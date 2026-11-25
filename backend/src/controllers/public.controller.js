const { z } = require('zod');
const crypto = require('crypto');
const prisma = require('../config/prisma');
const { asyncHandler } = require('../utils/asyncHandler');
const { publicResources, relationIncludes, downloadResources } = require('../config/resources');
const { cleanText, cleanEmail, normalizeSection } = require('../utils/sanitize');
const { requestMeta } = require('../utils/requestMeta');

const PUBLIC_SETTING_KEYS = [
  'siteName', 'tagline', 'founder', 'phone', 'location', 'contactEmail', 'about',
  'mission', 'vision', 'facebook', 'twitter', 'instagram', 'youtube', 'linkedin',
  'seoTitle', 'seoDescription', 'relatedContent', 'logoUrl', 'footerLinks',
  'privacyPolicy', 'termsOfUse', 'projectName', 'portfolioUrl'
];

const likeableResources = new Set(
  Object.keys(publicResources).filter((key) => key !== 'services')
);

function hashVisitorKey(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

function includeFor(config) {
  return Object.fromEntries(config.relations.map((key) => [key, relationIncludes[key]]));
}

function pageNumbers(query) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(48, Math.max(1, Number.parseInt(query.limit, 10) || 12));
  return { page, limit, skip: (page - 1) * limit };
}

function publishedWhere(config, extra = {}) {
  const where = { ...extra };
  if (config.key === 'announcements') {
    where.isPublished = true;
    where.publishedAt = { lte: new Date() };
  } else if (config.key === 'services') {
    where.isPublished = true;
  } else if (config.model !== 'category') {
    where.isPublished = true;
  }
  return where;
}

function applyFilters(config, query) {
  const where = {};
  const sectioned = !['announcements', 'services'].includes(config.key);
  if (sectioned && query.section && query.section !== 'ALL') where.section = normalizeSection(query.section);
  if (sectioned && query.educationLevelId) where.educationLevelId = cleanText(query.educationLevelId, 64);
  if (sectioned && query.classId) where.classId = cleanText(query.classId, 64);
  if (sectioned && query.subjectId) where.subjectId = cleanText(query.subjectId, 64);
  if (config.key !== 'services' && query.categoryId) where.categoryId = cleanText(query.categoryId, 64);
  if (sectioned && query.tradeId) where.tradeId = cleanText(query.tradeId, 64);
  if (sectioned && query.courseId) where.courseId = cleanText(query.courseId, 64);
  if (config.key === 'past-papers' && query.examType) where.examType = cleanText(query.examType, 80);
  if (config.key === 'assessments' && query.type) where.type = cleanText(query.type, 80);
  if (sectioned && query.academicYear) where.academicYear = cleanText(query.academicYear, 40);
  if (query.year && /^\d{4}$/.test(String(query.year))) {
    if (config.yearField === 'year') where.year = Number(query.year);
    if (config.yearField === 'publishedYear') where.publishedYear = Number(query.year);
  }
  if (query.featured === 'true' && config.key === 'books') where.isFeatured = true;

  const q = cleanText(query.q, 120);
  if (q && config.searchFields?.length) {
    where.OR = config.searchFields.map((field) => ({ [field]: { contains: q } }));
  }
  return where;
}

function orderFor(config, query) {
  const sort = query.sort || (config.key === 'services' ? 'order' : 'latest');
  if (config.key === 'services') return [{ sortOrder: 'asc' }, { createdAt: 'desc' }];
  if ((sort === 'popular' || sort === 'downloads') && config.downloadField) return [{ downloadCount: 'desc' }, { createdAt: 'desc' }];
  if (sort === 'views' && config.key !== 'announcements' && config.key !== 'services') return [{ viewCount: 'desc' }, { createdAt: 'desc' }];
  if (sort === 'oldest') return [{ createdAt: 'asc' }];
  if (sort === 'title') return [{ title: 'asc' }];
  return [{ createdAt: 'desc' }];
}

async function listResource(config, query) {
  const { page, limit, skip } = pageNumbers(query);
  const where = publishedWhere(config, applyFilters(config, query));
  const delegate = prisma[config.model];
  const [items, total] = await Promise.all([
    delegate.findMany({
      where,
      include: includeFor(config),
      orderBy: orderFor(config, query),
      skip,
      take: limit
    }),
    delegate.count({ where })
  ]);

  return {
    items: items.map((item) => ({ ...item, resourceType: config.key })),
    pagination: {
      page,
      limit,
      total,
      pages: Math.max(1, Math.ceil(total / limit))
    }
  };
}

const list = asyncHandler(async (req, res) => {
  const config = publicResources[req.params.type];
  if (!config) {
    return res.status(404).json({ success: false, message: 'Unknown resource type.' });
  }
  const result = await listResource(config, req.query);
  res.json({ success: true, ...result });
});

const home = asyncHandler(async (req, res) => {
  const notesInclude = includeFor(publicResources.notes);
  const papersInclude = includeFor(publicResources['past-papers']);
  const booksInclude = includeFor(publicResources.books);
  const assessmentsInclude = includeFor(publicResources.assessments);
  const teachingInclude = includeFor(publicResources['teaching-resources']);

  const [
    featuredBooks,
    latestBooks,
    latestNotes,
    latestPapers,
    tvetNotes,
    scienceNotes,
    primaryNotes,
    secondaryNotes,
    ttcNotes,
    ttcPapers,
    assessments,
    teachingResources,
    announcements,
    services,
    popularBooks,
    ttCInstitutions
  ] = await Promise.all([
    prisma.book.findMany({ where: { isPublished: true, isFeatured: true }, include: booksInclude, orderBy: { createdAt: 'desc' }, take: 8 }),
    prisma.book.findMany({ where: { isPublished: true }, include: booksInclude, orderBy: { createdAt: 'desc' }, take: 8 }),
    prisma.note.findMany({ where: { isPublished: true }, include: notesInclude, orderBy: { createdAt: 'desc' }, take: 6 }),
    prisma.pastPaper.findMany({ where: { isPublished: true }, include: papersInclude, orderBy: { createdAt: 'desc' }, take: 6 }),
    prisma.note.findMany({ where: { isPublished: true, section: 'TVET' }, include: notesInclude, orderBy: { createdAt: 'desc' }, take: 6 }),
    prisma.note.findMany({ where: { isPublished: true, section: 'SCIENCE' }, include: notesInclude, orderBy: { createdAt: 'desc' }, take: 6 }),
    prisma.note.findMany({ where: { isPublished: true, section: 'PRIMARY' }, include: notesInclude, orderBy: { createdAt: 'desc' }, take: 6 }),
    prisma.note.findMany({ where: { isPublished: true, section: 'SECONDARY' }, include: notesInclude, orderBy: { createdAt: 'desc' }, take: 6 }),
    prisma.note.findMany({ where: { isPublished: true, section: 'TTC' }, include: notesInclude, orderBy: { createdAt: 'desc' }, take: 4 }),
    prisma.pastPaper.findMany({ where: { isPublished: true, section: 'TTC' }, include: papersInclude, orderBy: { createdAt: 'desc' }, take: 3 }),
    prisma.assessment.findMany({ where: { isPublished: true }, include: assessmentsInclude, orderBy: { createdAt: 'desc' }, take: 6 }),
    prisma.teachingResource.findMany({ where: { isPublished: true }, include: teachingInclude, orderBy: { createdAt: 'desc' }, take: 6 }),
    prisma.announcement.findMany({ where: { isPublished: true, publishedAt: { lte: new Date() } }, include: includeFor(publicResources.announcements), orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }], take: 3 }),
    prisma.service.findMany({ where: { isPublished: true }, orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }], take: 6 }),
    prisma.book.findMany({ where: { isPublished: true }, orderBy: [{ downloadCount: 'desc' }, { createdAt: 'desc' }], take: 4, include: booksInclude }),
    prisma.tTCInstitution.findMany({ where: { isActive: true }, include: { programs: { where: { isActive: true }, orderBy: { sortOrder: 'asc' }, take: 6 } }, orderBy: { name: 'asc' }, take: 6 })
  ]);

  const addType = (items, type) => items.map((item) => ({ ...item, resourceType: type }));

  res.json({
    success: true,
    data: {
      featuredBooks: addType(featuredBooks.length ? featuredBooks : latestBooks, 'books').slice(0, 8),
      latestNotes: addType(latestNotes, 'notes'),
      pastPapers: addType(latestPapers, 'past-papers'),
      tvet: addType(tvetNotes, 'notes'),
      science: addType(scienceNotes, 'notes'),
      primary: addType(primaryNotes, 'notes'),
      secondary: addType(secondaryNotes, 'notes'),
      ttc: {
        notes: addType(ttcNotes, 'notes'),
        papers: addType(ttcPapers, 'past-papers')
      },
      assessments: addType(assessments, 'assessments'),
      teachingResources: addType(teachingResources, 'teaching-resources'),
      announcements,
      services,
      popularBooks: addType(popularBooks, 'books'),
      ttcInstitutions: ttCInstitutions
    }
  });
});

const detail = asyncHandler(async (req, res) => {
  const config = publicResources[req.params.type];
  if (!config) {
    return res.status(404).json({ success: false, message: 'Unknown resource type.' });
  }

  const identifier = cleanText(req.params.id, 120);
  const where = publishedWhere(config, {
    OR: [{ id: identifier }, { slug: identifier }]
  });
  const item = await prisma[config.model].findFirst({
    where,
    include: includeFor(config)
  });

  if (!item) {
    return res.status(404).json({ success: false, message: `${config.singular} not found or not published.` });
  }

  prisma[config.model].update({
    where: { id: item.id },
    data: { viewCount: { increment: 1 } }
  }).catch(() => {});

  let liked = false;
  const visitorKey = cleanText(req.query.visitorKey, 120);
  if (visitorKey && likeableResources.has(req.params.type)) {
    const like = await prisma.resourceLike.findUnique({
      where: {
        resourceType_resourceId_visitorKey: {
          resourceType: req.params.type,
          resourceId: item.id,
          visitorKey: hashVisitorKey(visitorKey)
        }
      },
      select: { id: true }
    });
    liked = Boolean(like);
  }

  res.json({ success: true, [config.key]: { ...item, resourceType: config.key, liked } });
});

const related = asyncHandler(async (req, res) => {
  const config = publicResources[req.params.type];
  if (!config) return res.status(404).json({ success: false, message: 'Unknown resource type.' });

  const identifier = cleanText(req.params.id, 120);
  const relatedSelect = { id: true };
  if (config.key !== 'services') relatedSelect.categoryId = true;
  if (!['announcements', 'services'].includes(config.key)) {
    Object.assign(relatedSelect, {
      subjectId: true,
      classId: true,
      section: true
    });
  }

  const item = await prisma[config.model].findFirst({
    where: publishedWhere(config, { OR: [{ id: identifier }, { slug: identifier }] }),
    select: relatedSelect
  });
  if (!item) return res.json({ success: true, items: [] });

  const filters = [];
  if (item.subjectId) filters.push({ subjectId: item.subjectId });
  if (item.categoryId) filters.push({ categoryId: item.categoryId });
  if (item.classId) filters.push({ classId: item.classId });
  if (item.section) filters.push({ section: item.section });

  const items = await prisma[config.model].findMany({
    where: publishedWhere(config, { id: { not: item.id }, OR: filters.length ? filters : undefined }),
    include: includeFor(config),
    orderBy: [{ downloadCount: 'desc' }, { createdAt: 'desc' }],
    take: 4
  });

  res.json({ success: true, items: items.map((entry) => ({ ...entry, resourceType: config.key })) });
});

const meta = asyncHandler(async (req, res) => {
  const [levels, classes, subjects, trades, courses, ttcPrograms, ttcInstitutions, categories, settingRows] = await Promise.all([
    prisma.educationLevel.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' }, include: { _count: { select: { classes: true } } } }),
    prisma.class.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }], include: { educationLevel: { select: { id: true, name: true, slug: true } } } }),
    prisma.subject.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] }),
    prisma.trade.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] }),
    prisma.course.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }], include: { trade: { select: { id: true, name: true } } } }),
    prisma.tTCProgram.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] }),
    prisma.tTCInstitution.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } }),
    prisma.category.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] }),
    prisma.websiteSetting.findMany({ where: { key: { in: PUBLIC_SETTING_KEYS } } })
  ]);

  const settings = Object.fromEntries(settingRows.map((row) => [row.key, row.value]));
  res.json({
    success: true,
    data: {
      levels,
      classes,
      subjects,
      trades,
      courses,
      ttcPrograms,
      ttcInstitutions,
      categories,
      settings
    }
  });
});

const search = asyncHandler(async (req, res) => {
  const q = cleanText(req.query.q, 120);
  if (q.length < 2) {
    return res.json({ success: true, items: [], total: 0, message: 'Enter at least two characters to search.' });
  }

  const entries = Object.entries(publicResources).filter(([key]) => key !== 'services');
  const query = { ...req.query, q, limit: 8, page: 1 };

  const settled = await Promise.all(entries.map(async ([key, config]) => {
    const { items } = await listResource(config, query);
    return items;
  }));

  let items = settled.flat();
  if (req.query.section && req.query.section !== 'ALL') {
    const section = normalizeSection(req.query.section);
    items = items.filter((item) => item.section === section);
  }
  if (req.query.sort === 'downloads' || req.query.sort === 'popular') {
    items.sort((a, b) => (b.downloadCount || 0) - (a.downloadCount || 0));
  } else if (req.query.sort === 'title') {
    items.sort((a, b) => a.title.localeCompare(b.title));
  } else {
    items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  res.json({ success: true, items, total: items.length, query: q });
});

const listComments = asyncHandler(async (req, res) => {
  const resourceType = cleanText(req.query.resourceType, 40);
  const resourceId = cleanText(req.query.resourceId, 120);
  if (!publicResources[resourceType] || !resourceId) {
    return res.status(400).json({ success: false, message: 'A valid resource is required.' });
  }

  const comments = await prisma.comment.findMany({
    where: { resourceType, resourceId, status: 'APPROVED' },
    select: { id: true, displayName: true, message: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
    take: 100
  });

  res.json({ success: true, comments });
});

const createComment = asyncHandler(async (req, res) => {
  const schema = z.object({
    resourceType: z.string().max(40),
    resourceId: z.string().min(1).max(120),
    displayName: z.string().max(60).optional().default(''),
    message: z.string().min(3, 'Comment must contain at least 3 characters.').max(1500, 'Comment is too long.')
  });
  const data = schema.parse(req.body);
  if (!publicResources[data.resourceType] || data.resourceType === 'services') {
    return res.status(400).json({ success: false, message: 'Comments are not available for this resource.' });
  }

  const resource = await prisma[publicResources[data.resourceType].model].findFirst({
    where: { id: data.resourceId, isPublished: true },
    select: { id: true, title: true }
  });
  if (!resource) return res.status(404).json({ success: false, message: 'Resource not found.' });

  const message = cleanText(data.message, 1500);
  const displayName = cleanText(data.displayName, 60);
  if (message.length < 3) return res.status(400).json({ success: false, message: 'Comment must contain at least 3 characters.' });

  const meta = requestMeta(req);
  const recentDuplicate = await prisma.comment.findFirst({
    where: {
      resourceType: data.resourceType,
      resourceId: data.resourceId,
      ipHash: meta.ipHash,
      message,
      createdAt: { gte: new Date(Date.now() - 10 * 60 * 1000) }
    }
  });
  if (recentDuplicate) {
    return res.status(429).json({ success: false, message: 'This comment was already submitted and is awaiting moderation.' });
  }

  await prisma.comment.create({
    data: {
      resourceType: data.resourceType,
      resourceId: data.resourceId,
      displayName: displayName || null,
      message,
      status: 'PENDING',
      ...meta
    }
  });

  res.status(201).json({
    success: true,
    message: 'Thank you. Your comment was submitted for moderation.'
  });
});

const reportComment = asyncHandler(async (req, res) => {
  const schema = z.object({
    reason: z.string().min(5, 'Tell us briefly why this comment is inappropriate.').max(500, 'Report reason is too long.')
  });
  const { reason } = schema.parse(req.body);
  const commentId = cleanText(req.params.id, 64);
  const comment = await prisma.comment.findFirst({ where: { id: commentId, status: 'APPROVED' } });
  if (!comment) return res.status(404).json({ success: false, message: 'Comment not found.' });

  const meta = requestMeta(req);
  const duplicate = await prisma.commentReport.findFirst({
    where: { commentId, ipHash: meta.ipHash, resolved: false }
  });
  if (duplicate) {
    return res.status(409).json({ success: false, message: 'You have already reported this comment.' });
  }

  await prisma.commentReport.create({
    data: { commentId, reason: cleanText(reason, 500), ipHash: meta.ipHash }
  });

  res.status(201).json({ success: true, message: 'Thank you. The comment has been reported for review.' });
});

const trackDownload = asyncHandler(async (req, res) => {
  const schema = z.object({
    resourceType: z.string().max(40),
    resourceId: z.string().min(1).max(120),
    format: z.enum(['file', 'markingGuide']).optional().default('file')
  });
  const data = schema.parse(req.body);
  const config = publicResources[data.resourceType];
  if (!config || !downloadResources.has(data.resourceType)) {
    return res.status(400).json({ success: false, message: 'Downloads are not available for this resource.' });
  }

  const resource = await prisma[config.model].findFirst({
    where: { id: data.resourceId, isPublished: true },
    select: {
      id: true,
      title: true,
      ...(config.model === 'book' ? { fileUrl: true } : {}),
      ...(config.model === 'note' ? { fileUrl: true } : {}),
      ...(config.model === 'pastPaper' ? { paperFileUrl: true, markingGuideUrl: true } : {}),
      ...(config.model === 'assessment' ? { fileUrl: true, markingGuideUrl: true } : {}),
      ...(config.model === 'teachingResource' ? { fileUrl: true } : {})
    }
  });
  if (!resource) return res.status(404).json({ success: false, message: 'Resource not found.' });

  let fileUrl = resource.fileUrl || resource.paperFileUrl;
  if (data.format === 'markingGuide') fileUrl = resource.markingGuideUrl;
  if (!fileUrl) {
    return res.status(404).json({ success: false, message: 'This file has not been uploaded yet.' });
  }

  const meta = requestMeta(req);
  await prisma.$transaction([
    prisma[config.model].update({
      where: { id: resource.id },
      data: { downloadCount: { increment: 1 } }
    }),
    prisma.download.create({
      data: {
        resourceType: data.resourceType,
        resourceId: resource.id,
        ...meta
      }
    })
  ]);

  res.json({ success: true, url: fileUrl, title: resource.title });
});

const contact = asyncHandler(async (req, res) => {
  const schema = z.object({
    name: z.string().min(2, 'Enter your name.').max(100),
    email: z.string().email('Enter a valid email address.').max(254),
    phone: z.string().max(30).optional().default(''),
    subject: z.string().min(3, 'Enter a subject.').max(150),
    message: z.string().min(10, 'Your message must contain at least 10 characters.').max(3000)
  });
  const data = schema.parse(req.body);
  const email = cleanEmail(data.email);
  if (!email) return res.status(400).json({ success: false, message: 'Enter a valid email address.' });

  await prisma.contactMessage.create({
    data: {
      name: cleanText(data.name, 100),
      email,
      phone: cleanText(data.phone, 30) || null,
      subject: cleanText(data.subject, 150),
      message: cleanText(data.message, 3000)
    }
  });

  res.status(201).json({ success: true, message: 'Your message has been sent. Thank you for contacting SAMUEL EDUCATION HUB.' });
});

const toggleLike = asyncHandler(async (req, res) => {
  const schema = z.object({
    resourceType: z.string().max(40),
    resourceId: z.string().min(1).max(120),
    visitorKey: z.string().min(8, 'Visitor identifier is required.').max(120)
  });
  const data = schema.parse(req.body);
  if (!likeableResources.has(data.resourceType)) {
    return res.status(400).json({ success: false, message: 'Likes are not available for this resource.' });
  }

  const config = publicResources[data.resourceType];
  const resource = await prisma[config.model].findFirst({
    where: { id: data.resourceId, isPublished: true },
    select: { id: true, likeCount: true }
  });
  if (!resource) return res.status(404).json({ success: false, message: 'Resource not found.' });

  const visitorKey = hashVisitorKey(data.visitorKey);
  const where = {
    resourceType_resourceId_visitorKey: {
      resourceType: data.resourceType,
      resourceId: resource.id,
      visitorKey
    }
  };
  const existing = await prisma.resourceLike.findUnique({ where });

  if (existing) {
    const newCount = Math.max(0, resource.likeCount - 1);
    await prisma.$transaction([
      prisma.resourceLike.delete({ where: { id: existing.id } }),
      prisma[config.model].update({ where: { id: resource.id }, data: { likeCount: newCount } })
    ]);
    return res.json({ success: true, liked: false, likeCount: newCount });
  }

  const newCount = resource.likeCount + 1;
  try {
    await prisma.$transaction([
      prisma.resourceLike.create({
        data: {
          resourceType: data.resourceType,
          resourceId: resource.id,
          visitorKey,
          ipHash: requestMeta(req).ipHash
        }
      }),
      prisma[config.model].update({ where: { id: resource.id }, data: { likeCount: newCount } })
    ]);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.json({ success: true, liked: true, likeCount: newCount });
    }
    throw error;
  }

  return res.json({ success: true, liked: true, likeCount: newCount });
});

const watchResource = asyncHandler(async (req, res) => {
  const schema = z.object({
    resourceType: z.string().max(40),
    resourceId: z.string().min(1).max(120),
    seconds: z.number().int().min(1).max(3600)
  });
  const data = schema.parse(req.body);
  if (!likeableResources.has(data.resourceType)) {
    return res.status(400).json({ success: false, message: 'Reading time is not available for this resource.' });
  }

  const config = publicResources[data.resourceType];
  const resource = await prisma[config.model].findFirst({
    where: { id: data.resourceId, isPublished: true },
    select: { id: true, watchSeconds: true }
  });
  if (!resource) return res.status(404).json({ success: false, message: 'Resource not found.' });

  const updated = await prisma[config.model].update({
    where: { id: resource.id },
    data: { watchSeconds: { increment: data.seconds } },
    select: { watchSeconds: true }
  });

  res.json({ success: true, watchSeconds: updated.watchSeconds });
});

const trackVisit = asyncHandler(async (req, res) => {
  const schema = z.object({
    pagePath: z.string().min(1).max(500),
    sessionId: z.string().max(120).optional().default(''),
    referrer: z.string().max(500).optional().default('')
  });
  const data = schema.parse(req.body);
  const path = cleanText(data.pagePath, 500);
  if (!path.startsWith('/')) {
    return res.status(400).json({ success: false, message: 'Invalid page path.' });
  }

  const meta = requestMeta(req);
  await prisma.siteVisit.create({
    data: {
      pagePath: path,
      sessionId: cleanText(data.sessionId, 120) || null,
      referrer: cleanText(data.referrer, 500) || null,
      ...meta
    }
  });

  res.status(201).json({ success: true });
});

const publicSettings = asyncHandler(async (req, res) => {
  const rows = await prisma.websiteSetting.findMany({ where: { key: { in: PUBLIC_SETTING_KEYS } } });
  res.json({ success: true, settings: Object.fromEntries(rows.map((row) => [row.key, row.value])) });
});

module.exports = {
  list,
  detail,
  home,
  related,
  meta,
  search,
  listComments,
  createComment,
  reportComment,
  trackDownload,
  contact,
  publicSettings,
  toggleLike,
  watchResource,
  trackVisit
};
