const router = require('express').Router();
const {
  getNominations, getMyNominations, getTrendingNominations,
  getNomination, createNomination, updateNomination,
  deleteNomination, upvoteNomination, downvoteNomination,
  updateNominationStatus,
} = require('../controllers/nomination.controller');
const { isAuthenticated } = require('../middleware/auth.middleware');
const { isModerator } = require('../middleware/admin.middleware');

router.get('/', getNominations);
router.get('/my', isAuthenticated, getMyNominations);
router.get('/trending', getTrendingNominations);
router.get('/:id', getNomination);
router.post('/', isAuthenticated, createNomination);
router.put('/:id', isAuthenticated, updateNomination);
router.delete('/:id', isAuthenticated, deleteNomination);
router.post('/:id/upvote', isAuthenticated, upvoteNomination);
router.post('/:id/downvote', isAuthenticated, downvoteNomination);
router.patch('/:id/status', isAuthenticated, isModerator, updateNominationStatus);

module.exports = router;
