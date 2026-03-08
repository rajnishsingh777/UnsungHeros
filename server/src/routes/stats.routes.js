const router = require('express').Router();
const {
  getOverview, getByField, getByEra, getByCountry,
  getTrending, getUnderrepresented, getTimelineGrowth,
} = require('../controllers/stats.controller');

router.get('/overview', getOverview);
router.get('/by-field', getByField);
router.get('/by-era', getByEra);
router.get('/by-country', getByCountry);
router.get('/trending', getTrending);
router.get('/underrepresented', getUnderrepresented);
router.get('/timeline-growth', getTimelineGrowth);

module.exports = router;
