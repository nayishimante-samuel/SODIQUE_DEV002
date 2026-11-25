const { z } = require('zod');
const prisma = require('../config/prisma');
const { asyncHandler } = require('../utils/asyncHandler');
const { cleanText } = require('../utils/sanitize');
const { logAdminActivity } = require('../utils/activity');

const list = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const q = cleanText(req.query.q, 120);
  const status = ['NEW', 'READ', 'ARCHIVED'].includes(req.query.status) ? req.query.status : undefined;

  const where = {
    ...(status ? { status } : {}),
    ...(q ? {
      OR: [
        { name: { contains: q } },
        { email: { contains: q } },
        { subject: { contains: q } },
        { message: { contains: q } }
      ]
    } : {})
  };

  const [items, total, newCount, readCount] = await Promise.all([
    prisma.contactMessage.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    }),
    prisma.contactMessage.count({ where }),
    prisma.contactMessage.count({ where: { status: 'NEW' } }),
    prisma.contactMessage.count({ where: { status: 'READ' } })
  ]);

  res.json({
    success: true,
    items,
    counts: { new: newCount, read: readCount },
    pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) }
  });
});

const updateStatus = asyncHandler(async (req, res) => {
  const schema = z.object({ status: z.enum(['NEW', 'READ', 'ARCHIVED']) });
  const { status } = schema.parse(req.body);
  const existing = await prisma.contactMessage.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ success: false, message: 'Message not found.' });

  const message = await prisma.contactMessage.update({ where: { id: existing.id }, data: { status } });
  await logAdminActivity({
    adminId: req.admin.id,
    action: 'UPDATE_MESSAGE',
    entityType: 'ContactMessage',
    entityId: existing.id,
    details: { status },
    ipAddress: req.ip
  });
  res.json({ success: true, message: 'Message status updated.', message });
});

const remove = asyncHandler(async (req, res) => {
  const existing = await prisma.contactMessage.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ success: false, message: 'Message not found.' });

  await prisma.contactMessage.delete({ where: { id: existing.id } });
  await logAdminActivity({
    adminId: req.admin.id,
    action: 'DELETE_MESSAGE',
    entityType: 'ContactMessage',
    entityId: existing.id,
    ipAddress: req.ip
  });
  res.json({ success: true, message: 'Message deleted.' });
});

module.exports = { list, updateStatus, remove };
