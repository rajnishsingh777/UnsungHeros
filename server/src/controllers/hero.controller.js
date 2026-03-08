const Hero = require('../models/Hero.model');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc Get all approved heroes with filters & pagination
// @route GET /api/v1/heroes
exports.getHeroes = asyncHandler(async (req, res) => {
  const { field, era, country, century, page = 1, limit = 12, sort = '-voteCount', search } = req.query;
  const query = { status: 'approved' };

  if (field) query.field = field;
  if (era) query.era = era;
  if (country) query.country = country;
  if (century) query.century = Number(century);
  if (search) {
    query.$text = { $search: search };
  }

  const total = await Hero.countDocuments(query);
  const heroes = await Hero.find(query)
    .sort(search ? { score: { $meta: 'textScore' } } : sort)
    .skip((page - 1) * limit)
    .limit(Number(limit))
    .select('-biography');

  res.status(200).json(
    new ApiResponse(200, {
      heroes,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    })
  );
});

// @desc Get featured heroes for homepage
// @route GET /api/v1/heroes/featured
exports.getFeaturedHeroes = asyncHandler(async (req, res) => {
  const heroes = await Hero.find({ status: 'approved' })
    .sort('-voteCount -viewCount')
    .limit(6)
    .select('name slug tagline shortBio field era country images.portrait birthYear deathYear voteCount reactionCounts');

  res.status(200).json(new ApiResponse(200, heroes));
});

// @desc Get hero of the day
// @route GET /api/v1/heroes/today
exports.getHeroOfTheDay = asyncHandler(async (req, res) => {
  const today = new Date();
  const monthDay = `${today.getMonth() + 1}-${today.getDate()}`;
  
  // Try to find a hero with matching birth/death anniversary
  // Fallback to random hero
  const count = await Hero.countDocuments({ status: 'approved' });
  const dayIndex = (today.getMonth() * 31 + today.getDate()) % count;
  const hero = await Hero.findOne({ status: 'approved' }).skip(dayIndex);

  res.status(200).json(new ApiResponse(200, hero));
});

// @desc Search heroes
// @route GET /api/v1/heroes/search
exports.searchHeroes = asyncHandler(async (req, res) => {
  const { q } = req.query;
  if (!q) throw new ApiError(400, 'Search query is required');

  const heroes = await Hero.find({
    status: 'approved',
    $or: [
      { name: { $regex: q, $options: 'i' } },
      { tags: { $regex: q, $options: 'i' } },
      { shortBio: { $regex: q, $options: 'i' } },
      { field: { $regex: q, $options: 'i' } },
    ],
  })
    .limit(20)
    .select('name slug tagline field era country images.portrait birthYear deathYear');

  res.status(200).json(new ApiResponse(200, heroes));
});

// @desc Get single hero by slug
// @route GET /api/v1/heroes/:slug
exports.getHeroBySlug = asyncHandler(async (req, res) => {
  const hero = await Hero.findOne({ slug: req.params.slug, status: 'approved' })
    .populate('relatedHeroes', 'name slug images.portrait field era country birthYear deathYear tagline');

  if (!hero) throw new ApiError(404, 'Hero not found');
  res.status(200).json(new ApiResponse(200, hero));
});

// @desc Create hero (Admin)
// @route POST /api/v1/heroes
exports.createHero = asyncHandler(async (req, res) => {
  const hero = await Hero.create({ ...req.body, approvedBy: req.user._id });
  res.status(201).json(new ApiResponse(201, hero, 'Hero created successfully'));
});

// @desc Update hero (Admin)
// @route PUT /api/v1/heroes/:id
exports.updateHero = asyncHandler(async (req, res) => {
  const hero = await Hero.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!hero) throw new ApiError(404, 'Hero not found');
  res.status(200).json(new ApiResponse(200, hero, 'Hero updated'));
});

// @desc Delete hero (soft)
// @route DELETE /api/v1/heroes/:id
exports.deleteHero = asyncHandler(async (req, res) => {
  const hero = await Hero.findByIdAndUpdate(req.params.id, { status: 'rejected' });
  if (!hero) throw new ApiError(404, 'Hero not found');
  res.status(200).json(new ApiResponse(200, null, 'Hero removed'));
});

// @desc Get heroes by era
// @route GET /api/v1/heroes/era/:era
exports.getHeroesByEra = asyncHandler(async (req, res) => {
  const heroes = await Hero.find({ era: req.params.era, status: 'approved' })
    .select('name slug tagline field country images.portrait birthYear deathYear');
  res.status(200).json(new ApiResponse(200, heroes));
});

// @desc Get heroes by country
// @route GET /api/v1/heroes/country/:countryCode
exports.getHeroesByCountry = asyncHandler(async (req, res) => {
  const heroes = await Hero.find({ country: req.params.countryCode, status: 'approved' })
    .select('name slug tagline field era images.portrait birthYear deathYear');
  res.status(200).json(new ApiResponse(200, heroes));
});

// @desc Get heroes by field
// @route GET /api/v1/heroes/field/:field
exports.getHeroesByField = asyncHandler(async (req, res) => {
  const heroes = await Hero.find({ field: req.params.field, status: 'approved' })
    .select('name slug tagline field era country images.portrait birthYear deathYear');
  res.status(200).json(new ApiResponse(200, heroes));
});

// @desc Increment view count
// @route PATCH /api/v1/heroes/:id/view
exports.incrementView = asyncHandler(async (req, res) => {
  await Hero.findByIdAndUpdate(req.params.id, { $inc: { viewCount: 1 } });
  res.status(200).json(new ApiResponse(200, null, 'View counted'));
});

// @desc Get related heroes
// @route GET /api/v1/heroes/:id/related
exports.getRelatedHeroes = asyncHandler(async (req, res) => {
  const hero = await Hero.findById(req.params.id);
  if (!hero) throw new ApiError(404, 'Hero not found');

  const related = await Hero.find({
    _id: { $ne: hero._id },
    status: 'approved',
    $or: [{ field: hero.field }, { era: hero.era }],
  })
    .limit(4)
    .select('name slug tagline field era country images.portrait birthYear deathYear');

  res.status(200).json(new ApiResponse(200, related));
});
