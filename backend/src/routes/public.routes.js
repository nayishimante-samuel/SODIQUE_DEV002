const express = require('express');
const controller = require('../controllers/public.controller');
const {
  commentLimiter,
  reportLimiter,
  contactLimiter,
  downloadLimiter,
  likeLimiter,
  watchLimiter,
  visitLimiter
} = require('../middleware/rateLimit');

const router = express.Router();

router.get('/meta', controller.meta);
router.get('/home', controller.home);
router.get('/search', controller.search);
router.get('/settings', controller.publicSettings);

router.get('/comments', controller.listComments);
router.post('/comments', commentLimiter, controller.createComment);
router.post('/comments/:id/report', reportLimiter, controller.reportComment);

router.post('/downloads', downloadLimiter, controller.trackDownload);
router.post('/likes/toggle', likeLimiter, controller.toggleLike);
router.post('/watch', watchLimiter, controller.watchResource);
router.post('/visits', visitLimiter, controller.trackVisit);
router.post('/contact', contactLimiter, controller.contact);

router.get('/:type', controller.list);
router.get('/:type/:id/related', controller.related);
router.get('/:type/:id', controller.detail);

module.exports = router;
