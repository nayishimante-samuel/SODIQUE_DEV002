const prisma = require('../config/prisma');

async function logAdminActivity({ adminId, action, entityType = null, entityId = null, details = null, ipAddress = null }) {
  try {
    await prisma.adminActivityLog.create({
      data: {
        adminId,
        action,
        entityType,
        entityId: entityId ? String(entityId) : null,
        details: details || undefined,
        ipAddress
      }
    });
  } catch (error) {
    console.error('Unable to write admin activity log:', error.message);
  }
}

module.exports = { logAdminActivity };
