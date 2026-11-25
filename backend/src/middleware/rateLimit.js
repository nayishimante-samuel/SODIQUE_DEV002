const rateLimit = require('express-rate-limit');

function limiter(options) {
  return rateLimit({
    standardHeaders: true,
    legacyHeaders: false,
    ...options,
    handler: (req, res) => {
      res.status(429).json({
        success: false,
        message: options.message || 'Too many requests. Please wait and try again.'
      });
    }
  });
}

const globalLimiter = limiter({
  windowMs: 15 * 60 * 1000,
  limit: 500,
  message: 'Too many requests. Please try again later.'
});

const loginLimiter = limiter({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  message: 'Too many login attempts. Please wait 15 minutes before trying again.'
});

const commentLimiter = limiter({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  message: 'You have reached the comment limit. Please try again later.'
});

const reportLimiter = limiter({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  message: 'Too many reports submitted. Please try again later.'
});

const contactLimiter = limiter({
  windowMs: 60 * 60 * 1000,
  limit: 3,
  message: 'Too many messages submitted. Please try again later.'
});

const downloadLimiter = limiter({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  message: 'Too many download requests. Please try again later.'
});

const passwordLimiter = limiter({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  message: 'Too many password attempts. Please try again later.'
});

const likeLimiter = limiter({
  windowMs: 60 * 60 * 1000,
  limit: 120,
  message: 'Too many like requests. Please try again later.'
});

const watchLimiter = limiter({
  windowMs: 60 * 60 * 1000,
  limit: 300,
  message: 'Too many reading-time updates. Please try again later.'
});

const visitLimiter = limiter({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  message: 'Too many page-view updates.'
});

module.exports = {
  globalLimiter,
  loginLimiter,
  commentLimiter,
  reportLimiter,
  contactLimiter,
  downloadLimiter,
  passwordLimiter,
  likeLimiter,
  watchLimiter,
  visitLimiter
};
