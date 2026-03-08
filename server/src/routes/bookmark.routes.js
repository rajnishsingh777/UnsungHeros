const router = require('express').Router();
const {
  addBookmark, removeBookmark, getBookmarks,
  getUserProfile, updateProfile, changePassword, getLeaderboard,
} = require('../controllers/bookmark.controller');
const { isAuthenticated } = require('../middleware/auth.middleware');

router.get('/profile/:username', getUserProfile);
router.put('/profile', isAuthenticated, updateProfile);
router.put('/change-password', isAuthenticated, changePassword);
router.post('/bookmarks/:heroId', isAuthenticated, addBookmark);
router.delete('/bookmarks/:heroId', isAuthenticated, removeBookmark);
router.get('/bookmarks', isAuthenticated, getBookmarks);
router.get('/leaderboard', getLeaderboard);

module.exports = router;
