const crypto = require('crypto');

function hashIp(req) {
  const raw = req.ip || req.socket?.remoteAddress || 'unknown';
  return crypto.createHash('sha256').update(String(raw).slice(0, 200)).digest('hex');
}

function requestMeta(req) {
  return {
    ipHash: hashIp(req),
    userAgent: String(req.headers['user-agent'] || '').slice(0, 500)
  };
}

module.exports = { hashIp, requestMeta };
