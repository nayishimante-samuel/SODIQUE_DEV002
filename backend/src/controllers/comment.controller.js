const { z } = require('zod');
const prisma = require('../config/prisma');
const { asyncHandler } = require('../utils/asyncHandler');
const { cleanText } = require('../utils/sanitize');
const { logAdminActivity } = require('../utils/activity');

const list = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const q = cleanText(req.query.q, 120);
  const status = ['PENDING', 'APPROVED', 'HIDDEN'].includes(req.query.status) ? req.query.status : undefined;

  const where = {
    ...(status ? { status } : {}),
    ...(req.query.reported === 'true' ? { reports: { some: {} } } : {}),
    ...(q ? { OR: [{ message: { contains: q } }, { displayName: { contains: q } }] } : {})
  };

  const [items, total, pending, approved, hidden] = await Promise.all([
    prisma.comment.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      include: { _count: { select: { reports: true } } }
    }),
    prisma.comment.count({ where }),
    prisma.comment.count({ where: { status: 'PENDING' } }),
    prisma.comment.count({ where: { status: 'APPROVED' } }),
    prisma.comment.count({ where: { status: 'HIDDEN' } })
  ]);

  res.json({
    success: true,
    items,
    counts: { pending, approved, hidden },
    pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) }
  });
});

const updateStatus = asyncHandler(async (req, res) => {
  const schema = z.object({ status: z.enum(['PENDING', 'APPROVED', 'HIDDEN']) });
  const { status } = schema.parse(req.body);
  const comment = await prisma.comment.findUnique({ where: { id: req.params.id } });
  if (!comment) return res.status(404).json({ success: false, message: 'Comment not found.' });

  const updated = await prisma.comment.update({ where: { id: comment.id }, data: { status } });
  await logAdminActivity({
    adminId: req.admin.id,
    action: status === 'APPROVED' ? 'APPROVE_COMMENT' : 'HIDE_COMMENT',
    entityType: 'Comment',
    entityId: comment.id,
    details: { resourceType: comment.resourceType, resourceId: comment.resourceId },
    ipAddress: req.ip
  });

  res.json({ success: true, message: `Comment marked as ${status.toLowerCase()}.`, comment: updated });
});

const remove = asyncHandler(async (req, res) => {
  const comment = await prisma.comment.findUnique({ where: { id: req.params.id } });
  if (!comment) return res.status(404).json({ success: false, message: 'Comment not found.' });

  await prisma.comment.delete({ where: { id: comment.id } });
  await logAdminActivity({
    adminId: req.admin.id,
    action: 'DELETE_COMMENT',
    entityType: 'Comment',
    entityId: comment.id,
    details: { resourceType: comment.resourceType, resourceId: comment.resourceId },
    ipAddress: req.ip
  });
  res.json({ success: true, message: 'Comment deleted.' });
});

const reports = asyncHandler(async (req, res) => {
  const resolved = req.query.resolved === 'true';
  const items = await prisma.commentReport.findMany({
    where: { resolved },
    orderBy: { createdAt: 'desc' },
    take: 200,
    include: {
      comment: {
        select: { id: true, resourceType: true, resourceId: true, displayName: true, message: true, status: true, createdAt: true }
      }
    }
  });
  res.json({ success: true, items });
});

const resolveReport = asyncHandler(async (req, res) => {
  const schema = z.object({ resolved: z.boolean().default(true) });
  const data = schema.parse(req.body);
  const report = await prisma.commentReport.findUnique({ where: { id: req.params.id } });
  if (!report) return res.status(404).json({ success: false, message: 'Report not found.' });

  const updated = await prisma.commentReport.update({
    where: { id: report.id },
    data: { resolved: data.resolved }
  });
  await logAdminActivity({
    adminId: req.admin.id,
    action: 'RESOLVE_COMMENT_REPORT',
    entityType: 'CommentReport',
    entityId: report.id,
    ipAddress: req.ip
  });
  res.json({ success: true, message: data.resolved ? 'Report marked as resolved.' : 'Report reopened.', report: updated });
});

module.exports = { list, updateStatus, remove, reports, resolveReport };
