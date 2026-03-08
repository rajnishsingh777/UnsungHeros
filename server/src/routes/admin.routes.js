const router = require('express').Router();
const {
  getDashboard, getUsers, changeUserRole, toggleBanUser,
  getReportedComments, hardDeleteComment,
} = require('../controllers/admin.controller');
const { isAuthenticated } = require('../middleware/auth.middleware');
const { isAdmin, isModerator } = require('../middleware/admin.middleware');

router.get('/stats', isAuthenticated, isAdmin, getDashboard);
router.get('/users', isAuthenticated, isAdmin, getUsers);
router.patch('/users/:id/role', isAuthenticated, isAdmin, changeUserRole);
router.patch('/users/:id/ban', isAuthenticated, isAdmin, toggleBanUser);
router.get('/reported-comments', isAuthenticated, isModerator, getReportedComments);
router.delete('/comments/:id', isAuthenticated, isModerator, hardDeleteComment);

module.exports = router;
