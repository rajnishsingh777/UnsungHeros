const router = require('express').Router();
const {
  getHeroes, getFeaturedHeroes, getHeroOfTheDay, searchHeroes,
  getHeroBySlug, createHero, updateHero, deleteHero,
  getHeroesByEra, getHeroesByCountry, getHeroesByField,
  incrementView, getRelatedHeroes,
} = require('../controllers/hero.controller');
const { isAuthenticated } = require('../middleware/auth.middleware');
const { isAdmin, isModerator } = require('../middleware/admin.middleware');

router.get('/', getHeroes);
router.get('/featured', getFeaturedHeroes);
router.get('/today', getHeroOfTheDay);
router.get('/search', searchHeroes);
router.get('/era/:era', getHeroesByEra);
router.get('/country/:countryCode', getHeroesByCountry);
router.get('/field/:field', getHeroesByField);
router.get('/:slug', getHeroBySlug);
router.post('/', isAuthenticated, isModerator, createHero);
router.put('/:id', isAuthenticated, isModerator, updateHero);
router.delete('/:id', isAuthenticated, isAdmin, deleteHero);
router.patch('/:id/view', incrementView);
router.get('/:id/related', getRelatedHeroes);

module.exports = router;
