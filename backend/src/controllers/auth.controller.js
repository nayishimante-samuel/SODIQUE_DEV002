const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const prisma = require('../config/prisma');
const env = require('../config/env');
const { asyncHandler } = require('../utils/asyncHandler');
const { setAuthCookie, clearAuthCookie } = require('../middleware/auth');
const { logAdminActivity } = require('../utils/activity');

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.').max(254),
  password: z.string().min(1, 'Password is required.').max(128)
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.').max(128),
  newPassword: z.string()
    .min(10, 'The new password must contain at least 10 characters.')
    .max(128, 'The new password is too long.')
    .regex(/[a-z]/, 'Include at least one lowercase letter.')
    .regex(/[A-Z]/, 'Include at least one uppercase letter.')
    .regex(/[0-9]/, 'Include at least one number.')
    .regex(/[^A-Za-z0-9]/, 'Include at least one special character.')
});

function publicAdmin(admin) {
  return {
    id: admin.id,
    name: admin.name,
    email: admin.email,
    role: admin.role,
    mustChangePassword: admin.mustChangePassword,
    lastLoginAt: admin.lastLoginAt
  };
}

function signToken(admin) {
  return jwt.sign(
    { sub: admin.id, role: admin.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn, issuer: 'samuel-education-hub' }
  );
}

const login = asyncHandler(async (req, res) => {
  const data = loginSchema.parse(req.body);
  const email = data.email.toLowerCase();

  const admin = await prisma.admin.findUnique({ where: { email } });
  const passwordMatches = admin ? await bcrypt.compare(data.password, admin.passwordHash) : false;

  if (!admin || !passwordMatches || admin.role !== 'ADMIN') {
    return res.status(401).json({
      success: false,
      code: 'INVALID_CREDENTIALS',
      message: 'Invalid email or password.'
    });
  }

  const token = signToken(admin);
  setAuthCookie(res, token);
  await prisma.admin.update({
    where: { id: admin.id },
    data: { lastLoginAt: new Date() }
  });
  await logAdminActivity({
    adminId: admin.id,
    action: 'LOGIN',
    entityType: 'Admin',
    entityId: admin.id,
    ipAddress: req.ip
  });

  return res.json({
    success: true,
    message: 'Signed in successfully.',
    admin: publicAdmin(admin),
    mustChangePassword: admin.mustChangePassword
  });
});

const me = asyncHandler(async (req, res) => {
  res.json({ success: true, admin: publicAdmin(req.admin) });
});

const status = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    authenticated: Boolean(req.admin),
    admin: req.admin ? publicAdmin(req.admin) : null
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const data = passwordSchema.parse(req.body);

  if (data.currentPassword === data.newPassword) {
    return res.status(400).json({ success: false, message: 'The new password must be different from the current password.' });
  }

  const admin = await prisma.admin.findUnique({ where: { id: req.admin.id } });
  if (!admin) {
    return res.status(401).json({ success: false, message: 'Administrator account not found.' });
  }

  const currentMatches = await bcrypt.compare(data.currentPassword, admin.passwordHash);
  if (!currentMatches) {
    return res.status(400).json({ success: false, message: 'The current password is incorrect.' });
  }

  const passwordHash = await bcrypt.hash(data.newPassword, 12);
  const updated = await prisma.admin.update({
    where: { id: admin.id },
    data: { passwordHash, mustChangePassword: false }
  });

  const token = signToken(updated);
  setAuthCookie(res, token);
  await logAdminActivity({
    adminId: admin.id,
    action: 'PASSWORD_CHANGED',
    entityType: 'Admin',
    entityId: admin.id,
    ipAddress: req.ip
  });

  return res.json({
    success: true,
    message: 'Password updated successfully.',
    admin: publicAdmin(updated)
  });
});

const logout = asyncHandler(async (req, res) => {
  if (req.admin) {
    await logAdminActivity({
      adminId: req.admin.id,
      action: 'LOGOUT',
      entityType: 'Admin',
      entityId: req.admin.id,
      ipAddress: req.ip
    });
  }
  clearAuthCookie(res);
  res.json({ success: true, message: 'Signed out.' });
});

module.exports = { login, me, status, changePassword, logout, publicAdmin };
