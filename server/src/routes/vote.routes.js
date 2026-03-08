const router = require('express').Router();
const { addReaction, getReactions, getMyReactions } = require('../controllers/vote.controller');
const { isAuthenticated } = require('../middleware/auth.middleware');

router.post('/:heroId/react', isAuthenticated, addReaction);
router.get('/:heroId/reactions', getReactions);
router.get('/:heroId/my-reactions', isAuthenticated, getMyReactions);

module.exports = router;
