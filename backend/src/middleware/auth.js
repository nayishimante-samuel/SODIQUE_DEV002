const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');
const env = require('../config/env');

function getToken(req) {
  if (req.cookies?.[env.cookieName]) return req.cookies[env.cookieName];
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) return header.slice(7);
  return null;
}

async function authenticateAdmin(req, res, next) {
  try {
    const token = getToken(req);
    if (!token) {
      return res.status(401).json({ success: false, code: 'UNAUTHENTICATED', message: 'Administrator authentication required.' });
    }

    let payload;
    try {
      payload = jwt.verify(token, env.jwtSecret);
    } catch {
      return res.status(401).json({ success: false, code: 'SESSION_EXPIRED', message: 'Your session has expired. Please sign in again.' });
    }

    const admin = await prisma.admin.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        mustChangePassword: true,
        lastLoginAt: true
      }
    });

    if (!admin || admin.role !== 'ADMIN') {
      return res.status(401).json({ success: false, code: 'UNAUTHENTICATED', message: 'Administrator account not found.' });
    }

    req.admin = admin;
    return next();
  } catch (error) {
    return next(error);
  }
}

async function optionalAdmin(req, res, next) {
  const token = getToken(req);
  if (!token) return next();

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const admin = await prisma.admin.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        mustChangePassword: true,
        lastLoginAt: true
      }
    });
    if (admin && admin.role === 'ADMIN') req.admin = admin;
  } catch {
    // An expired or invalid cookie simply means the visitor is not signed in.
  }

  return next();
}

function requireAdmin(req, res, next) {
  if (!req.admin || req.admin.role !== 'ADMIN') {
    return res.status(403).json({ success: false, code: 'FORBIDDEN', message: 'Administrator access required.' });
  }
  if (req.admin.mustChangePassword) {
    return res.status(403).json({
      success: false,
      code: 'PASSWORD_CHANGE_REQUIRED',
      message: 'You must change the temporary password before accessing the dashboard.'
    });
  }
  return next();
}

function setAuthCookie(res, token) {
  res.cookie(env.cookieName, token, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    maxAge: 2 * 60 * 60 * 1000,
    path: '/'
  });
}

function clearAuthCookie(res) {
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/'
  });
}

module.exports = {
  authenticateAdmin,
  optionalAdmin,
  requireAdmin,
  setAuthCookie,
  clearAuthCookie,
  getToken
};
