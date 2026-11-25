const crypto = require('crypto');
const env = require('../config/env');

function cookieOptions() {
  return {
    httpOnly: false,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
    maxAge: 2 * 60 * 60 * 1000
  };
}

function issueCsrf(req, res) {
  let token = req.cookies?.[env.csrfCookieName];
  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    token = crypto.randomBytes(32).toString('hex');
    res.cookie(env.csrfCookieName, token, cookieOptions());
  }
  return res.status(200).json({ success: true, csrfToken: token });
}

function verifyCsrf(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();

  const cookieToken = req.cookies?.[env.csrfCookieName];
  const headerToken = req.headers['x-csrf-token'];

  if (!cookieToken || !headerToken || cookieToken.length !== headerToken.length) {
    return res.status(403).json({ success: false, code: 'CSRF_FAILED', message: 'Security token missing or invalid. Refresh the page and try again.' });
  }

  const valid = crypto.timingSafeEqual(Buffer.from(cookieToken), Buffer.from(headerToken));
  if (!valid) {
    return res.status(403).json({ success: false, code: 'CSRF_FAILED', message: 'Security token is invalid. Refresh the page and try again.' });
  }

  return next();
}

module.exports = { issueCsrf, verifyCsrf };
