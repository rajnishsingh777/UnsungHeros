const router = require('express').Router();
const {
  getComments, createComment, replyToComment,
  updateComment, deleteComment, likeComment, reportComment,
} = require('../controllers/comment.controller');
const { isAuthenticated } = require('../middleware/auth.middleware');

router.get('/hero/:heroId', getComments);
router.post('/hero/:heroId', isAuthenticated, createComment);
router.post('/hero/:heroId/reply/:commentId', isAuthenticated, replyToComment);
router.put('/:commentId', isAuthenticated, updateComment);
router.delete('/:commentId', isAuthenticated, deleteComment);
router.post('/:commentId/like', isAuthenticated, likeComment);
router.post('/:commentId/report', isAuthenticated, reportComment);

module.exports = router;
