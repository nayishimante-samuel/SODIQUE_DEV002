const express = require('express');
const { authenticateAdmin, requireAdmin } = require('../middleware/auth');
const { verifyCsrf } = require('../middleware/csrf');
const { resourceUpload } = require('../middleware/upload');
const resourceController = require('../controllers/adminResource.controller');
const dashboardController = require('../controllers/dashboard.controller');
const commentController = require('../controllers/comment.controller');
const contactController = require('../controllers/contact.controller');
const settingsController = require('../controllers/settings.controller');

const router = express.Router();

router.use(authenticateAdmin, requireAdmin, verifyCsrf);

// Dashboard & reports
router.get('/dashboard/stats', dashboardController.stats);
router.get('/dashboard/activity', dashboardController.activity);
router.get('/reports', dashboardController.reports);
router.get('/reports/export', dashboardController.exportReport);

// Comment moderation
router.get('/comments', commentController.list);
router.patch('/comments/:id', commentController.updateStatus);
router.delete('/comments/:id', commentController.remove);
router.get('/comment-reports', commentController.reports);
router.patch('/comment-reports/:id', commentController.resolveReport);

// Contact inbox
router.get('/contact-messages', contactController.list);
router.patch('/contact-messages/:id', contactController.updateStatus);
router.delete('/contact-messages/:id', contactController.remove);

// Website settings
router.get('/settings', settingsController.list);
router.put('/settings', settingsController.update);
router.post('/settings/logo', resourceUpload, settingsController.uploadLogo);

// Generic, fully protected content CRUD
router.get('/:resourceType', resourceController.list);
router.post('/:resourceType', resourceUpload, resourceController.create);
router.get('/:resourceType/:id', resourceController.getOne);
router.put('/:resourceType/:id', resourceUpload, resourceController.update);
router.delete('/:resourceType/:id', resourceController.remove);

module.exports = router;
