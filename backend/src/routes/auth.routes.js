const express = require('express');
const { login, me, status, changePassword, logout } = require('../controllers/auth.controller');
const { authenticateAdmin, optionalAdmin } = require('../middleware/auth');
const { issueCsrf, verifyCsrf } = require('../middleware/csrf');
const { loginLimiter, passwordLimiter } = require('../middleware/rateLimit');

const router = express.Router();

router.get('/csrf', issueCsrf);
router.get('/status', optionalAdmin, status);
router.post('/login', loginLimiter, login);
router.get('/me', authenticateAdmin, me);
router.post('/change-password', passwordLimiter, authenticateAdmin, verifyCsrf, changePassword);
router.post('/logout', authenticateAdmin, verifyCsrf, logout);

module.exports = router;
