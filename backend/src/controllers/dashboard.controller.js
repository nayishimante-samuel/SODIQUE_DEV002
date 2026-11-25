const prisma = require('../config/prisma');
const { asyncHandler } = require('../utils/asyncHandler');

function dayKey(date) {
  return new Date(date).toISOString().slice(0, 10);
}

function monthKey(date) {
  return new Date(date).toISOString().slice(0, 7);
}

const sectionTypes = ['notes', 'past-papers', 'assessments', 'teaching-resources'];
const modelMap = {
  notes: 'note',
  'past-papers': 'pastPaper',
  assessments: 'assessment',
  'teaching-resources': 'teachingResource'
};

const stats = asyncHandler(async (req, res) => {
  const [
    books, notes, pastPapers, assessments, tradeCount, ttcProgramCount,
    downloads, downloadAggregate, comments, pendingComments, publishedAnnouncements,
    contactMessages, newMessages, teachingResources,
    totalVisits, visitsToday, visits30, uniqueSessionRows, settingRows
  ] = await Promise.all([
    prisma.book.count(),
    prisma.note.count(),
    prisma.pastPaper.count(),
    prisma.assessment.count(),
    prisma.trade.count(),
    prisma.tTCProgram.count(),
    prisma.download.count(),
    prisma.book.aggregate({ _sum: { downloadCount: true } }),
    prisma.comment.count(),
    prisma.comment.count({ where: { status: 'PENDING' } }),
    prisma.announcement.count({ where: { isPublished: true } }),
    prisma.contactMessage.count(),
    prisma.contactMessage.count({ where: { status: 'NEW' } }),
    prisma.teachingResource.count(),
    prisma.siteVisit.count(),
    prisma.siteVisit.count({ where: { createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } } }),
    prisma.siteVisit.count({ where: { createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } }),
    prisma.siteVisit.groupBy({
      by: ['sessionId'],
      where: {
        createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
        sessionId: { not: null }
      },
      _count: { _all: true }
    }),
    prisma.websiteSetting.findMany({ where: { key: { in: ['adRpm'] } } })
  ]);

  const [tvetCounts, ttcCounts] = await Promise.all([
    Promise.all(sectionTypes.map((type) => prisma[modelMap[type]].count({ where: { section: 'TVET' } }))),
    Promise.all(sectionTypes.map((type) => prisma[modelMap[type]].count({ where: { section: 'TTC' } })))
  ]);

  const noteDownloads = await prisma.note.aggregate({ _sum: { downloadCount: true } });
  const paperDownloads = await prisma.pastPaper.aggregate({ _sum: { downloadCount: true } });
  const assessmentDownloads = await prisma.assessment.aggregate({ _sum: { downloadCount: true } });
  const teachingDownloads = await prisma.teachingResource.aggregate({ _sum: { downloadCount: true } });
  const totalResourceDownloads = (downloadAggregate._sum.downloadCount || 0) +
    (noteDownloads._sum.downloadCount || 0) +
    (paperDownloads._sum.downloadCount || 0) +
    (assessmentDownloads._sum.downloadCount || 0) +
    (teachingDownloads._sum.downloadCount || 0);

  const rpm = Number(settingRows.find((row) => row.key === 'adRpm')?.value || 0) || 0;
  const estimatedMonthlyRevenue = (visits30 / 1000) * rpm;
  const uniqueVisitors30 = uniqueSessionRows.length;

  const recentActivity = await prisma.adminActivityLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 8,
    include: { admin: { select: { name: true, email: true } } }
  });

  const [recentBooks, recentNotes, recentPapers, popularBooks, popularNotes, popularPapers] = await Promise.all([
    prisma.book.findMany({ orderBy: { createdAt: 'desc' }, take: 5, select: { id: true, title: true, createdAt: true, isPublished: true, downloadCount: true } }),
    prisma.note.findMany({ orderBy: { createdAt: 'desc' }, take: 5, select: { id: true, title: true, createdAt: true, isPublished: true, downloadCount: true } }),
    prisma.pastPaper.findMany({ orderBy: { createdAt: 'desc' }, take: 5, select: { id: true, title: true, createdAt: true, isPublished: true, downloadCount: true } }),
    prisma.book.findMany({ orderBy: { downloadCount: 'desc' }, take: 5, select: { id: true, title: true, downloadCount: true, section: true } }),
    prisma.note.findMany({ orderBy: { downloadCount: 'desc' }, take: 5, select: { id: true, title: true, downloadCount: true, section: true } }),
    prisma.pastPaper.findMany({ orderBy: { downloadCount: 'desc' }, take: 5, select: { id: true, title: true, downloadCount: true, section: true } })
  ]);

  res.json({
    success: true,
    stats: {
      books,
      notes,
      pastPapers,
      assessments,
      teachingResources,
      trades: tradeCount,
      ttcPrograms: ttcProgramCount,
      tvetResources: tvetCounts.reduce((sum, count) => sum + count, 0),
      ttcResources: ttcCounts.reduce((sum, count) => sum + count, 0),
      downloads,
      resourceDownloads: totalResourceDownloads,
      comments,
      pendingComments,
      publishedAnnouncements,
      contactMessages,
      newMessages,
      totalVisits,
      visitsToday,
      visits30,
      uniqueVisitors30,
      adRpm: rpm,
      estimatedMonthlyRevenue
    },
    recentActivity,
    recent: { books: recentBooks, notes: recentNotes, pastPapers: recentPapers },
    popular: { books: popularBooks, notes: popularNotes, pastPapers: popularPapers }
  });
});

const activity = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 30));
  const [items, total] = await Promise.all([
    prisma.adminActivityLog.findMany({
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      include: { admin: { select: { name: true, email: true } } }
    }),
    prisma.adminActivityLog.count()
  ]);
  res.json({ success: true, items, pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) } });
});

const reports = asyncHandler(async (req, res) => {
  const days = Math.min(365, Math.max(7, Number.parseInt(req.query.days, 10) || 30));
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - days + 1);
  since.setUTCHours(0, 0, 0, 0);

  const yearAgo = new Date();
  yearAgo.setUTCDate(yearAgo.getUTCDate() - 364);
  yearAgo.setUTCHours(0, 0, 0, 0);

  const [downloadRows, yearRows, visitsRows, visitsYearRows, popularBooks, popularNotes, popularPapers, byType, topPages, settingRows] = await Promise.all([
    prisma.download.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true, resourceType: true } }),
    prisma.download.findMany({ where: { createdAt: { gte: yearAgo } }, select: { createdAt: true } }),
    prisma.siteVisit.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }),
    prisma.siteVisit.findMany({ where: { createdAt: { gte: yearAgo } }, select: { createdAt: true } }),
    prisma.book.findMany({ orderBy: { downloadCount: 'desc' }, take: 10, select: { id: true, title: true, downloadCount: true, section: true, viewCount: true } }),
    prisma.note.findMany({ orderBy: { downloadCount: 'desc' }, take: 10, select: { id: true, title: true, downloadCount: true, section: true, viewCount: true } }),
    prisma.pastPaper.findMany({ orderBy: { downloadCount: 'desc' }, take: 10, select: { id: true, title: true, downloadCount: true, section: true, viewCount: true } }),
    prisma.download.groupBy({ by: ['resourceType'], _count: { _all: true } }),
    prisma.siteVisit.groupBy({
      by: ['pagePath'],
      where: { createdAt: { gte: since } },
      _count: { _all: true }
    }),
    prisma.websiteSetting.findMany({ where: { key: { in: ['adRpm'] } } })
  ]);

  const dailyMap = new Map();
  for (let i = 0; i < days; i += 1) {
    const date = new Date(since);
    date.setUTCDate(since.getUTCDate() + i);
    dailyMap.set(dayKey(date), 0);
  }
  for (const row of downloadRows) {
    const key = dayKey(row.createdAt);
    if (dailyMap.has(key)) dailyMap.set(key, dailyMap.get(key) + 1);
  }

  const visitDailyMap = new Map([...dailyMap.keys()].map((key) => [key, 0]));
  for (const row of visitsRows) {
    const key = dayKey(row.createdAt);
    if (visitDailyMap.has(key)) visitDailyMap.set(key, visitDailyMap.get(key) + 1);
  }

  const monthlyMap = new Map();
  for (let i = 11; i >= 0; i -= 1) {
    const date = new Date();
    date.setUTCMonth(date.getUTCMonth() - i, 1);
    monthlyMap.set(monthKey(date), 0);
  }
  for (const row of yearRows) {
    const key = monthKey(row.createdAt);
    if (monthlyMap.has(key)) monthlyMap.set(key, monthlyMap.get(key) + 1);
  }

  const visitMonthlyMap = new Map([...monthlyMap.keys()].map((key) => [key, 0]));
  for (const row of visitsYearRows) {
    const key = monthKey(row.createdAt);
    if (visitMonthlyMap.has(key)) visitMonthlyMap.set(key, visitMonthlyMap.get(key) + 1);
  }

  const rpm = Number(settingRows.find((row) => row.key === 'adRpm')?.value || 0) || 0;
  const revenue = (visits) => (visits / 1000) * rpm;
  const totalVisits = visitsRows.length;
  const totalDownloads = downloadRows.length;

  res.json({
    success: true,
    daily: [...dailyMap.entries()].map(([date, count]) => ({ date, downloads: count, visits: visitDailyMap.get(date) || 0, revenue: revenue(visitDailyMap.get(date) || 0) })),
    monthly: [...monthlyMap.entries()].map(([month, count]) => ({ month, downloads: count, visits: visitMonthlyMap.get(month) || 0, revenue: revenue(visitMonthlyMap.get(month) || 0) })),
    byType: byType.map((entry) => ({ type: entry.resourceType, count: entry._count._all })),
    traffic: {
      totalVisits,
      totalDownloads,
      rpm,
      estimatedRevenue: revenue(totalVisits),
      topPages: topPages
        .map((entry) => ({ pagePath: entry.pagePath, count: entry._count._all }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10)
    },
    popular: { books: popularBooks, notes: popularNotes, pastPapers: popularPapers }
  });
});

function csvSafe(value) {
  const text = value === null || value === undefined ? '' : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

const exportReport = asyncHandler(async (req, res) => {
  const type = String(req.query.type || 'downloads');
  let csv = '';
  let filename = `seh-${type}-${new Date().toISOString().slice(0, 10)}.csv`;

  if (type === 'downloads') {
    const rows = await prisma.download.findMany({ orderBy: { createdAt: 'desc' }, take: 10000 });
    csv = [
      ['id', 'resourceType', 'resourceId', 'createdAt'].map(csvSafe).join(','),
      ...rows.map((row) => [row.id, row.resourceType, row.resourceId, row.createdAt.toISOString()].map(csvSafe).join(','))
    ].join('\n');
  } else if (type === 'contacts') {
    const rows = await prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' }, take: 10000 });
    csv = [
      ['id', 'name', 'email', 'phone', 'subject', 'message', 'status', 'createdAt'].map(csvSafe).join(','),
      ...rows.map((row) => [row.id, row.name, row.email, row.phone, row.subject, row.message, row.status, row.createdAt.toISOString()].map(csvSafe).join(','))
    ].join('\n');
  } else if (type === 'comments') {
    const rows = await prisma.comment.findMany({ orderBy: { createdAt: 'desc' }, take: 10000 });
    csv = [
      ['id', 'resourceType', 'resourceId', 'displayName', 'message', 'status', 'createdAt'].map(csvSafe).join(','),
      ...rows.map((row) => [row.id, row.resourceType, row.resourceId, row.displayName, row.message, row.status, row.createdAt.toISOString()].map(csvSafe).join(','))
    ].join('\n');
  } else {
    const allowed = {
      books: prisma.book,
      notes: prisma.note,
      'past-papers': prisma.pastPaper,
      assessments: prisma.assessment,
      'teaching-resources': prisma.teachingResource
    };
    if (!allowed[type]) return res.status(400).json({ success: false, message: 'Unknown export type.' });
    const rows = await allowed[type].findMany({ orderBy: { createdAt: 'desc' }, take: 10000 });
    csv = [
      ['id', 'title', 'slug', 'section', 'downloadCount', 'isPublished', 'createdAt'].map(csvSafe).join(','),
      ...rows.map((row) => [row.id, row.title, row.slug, row.section, row.downloadCount, row.isPublished, row.createdAt.toISOString()].map(csvSafe).join(','))
    ].join('\n');
  }

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.send(`\uFEFF${csv}`);
});

module.exports = { stats, activity, reports, exportReport };
