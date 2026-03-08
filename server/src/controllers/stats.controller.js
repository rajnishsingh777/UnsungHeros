const Hero = require('../models/Hero.model');
const User = require('../models/User.model');
const Nomination = require('../models/Nomination.model');
const Vote = require('../models/Vote.model');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc Overview stats
exports.getOverview = asyncHandler(async (req, res) => {
  const [heroes, nominations, users, votes] = await Promise.all([
    Hero.countDocuments({ status: 'approved' }),
    Nomination.countDocuments(),
    User.countDocuments({ isActive: true }),
    Vote.countDocuments(),
  ]);

  res.status(200).json(new ApiResponse(200, { heroes, nominations, users, votes }));
});

// @desc Heroes by field
exports.getByField = asyncHandler(async (req, res) => {
  const data = await Hero.aggregate([
    { $match: { status: 'approved' } },
    { $group: { _id: '$field', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);
  res.status(200).json(new ApiResponse(200, data));
});

// @desc Heroes by era
exports.getByEra = asyncHandler(async (req, res) => {
  const data = await Hero.aggregate([
    { $match: { status: 'approved' } },
    { $group: { _id: '$era', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);
  res.status(200).json(new ApiResponse(200, data));
});

// @desc Heroes by country
exports.getByCountry = asyncHandler(async (req, res) => {
  const data = await Hero.aggregate([
    { $match: { status: 'approved' } },
    { $group: { _id: '$country', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);
  res.status(200).json(new ApiResponse(200, data));
});

// @desc Trending heroes
exports.getTrending = asyncHandler(async (req, res) => {
  const heroes = await Hero.find({ status: 'approved' })
    .sort('-viewCount -voteCount')
    .limit(10)
    .select('name slug tagline field era country images.portrait viewCount voteCount');
  res.status(200).json(new ApiResponse(200, heroes));
});

// @desc Underrepresented fields
exports.getUnderrepresented = asyncHandler(async (req, res) => {
  const data = await Hero.aggregate([
    { $match: { status: 'approved' } },
    { $group: { _id: '$field', count: { $sum: 1 } } },
    { $sort: { count: 1 } },
    { $limit: 5 },
  ]);
  res.status(200).json(new ApiResponse(200, data));
});

// @desc Timeline growth
exports.getTimelineGrowth = asyncHandler(async (req, res) => {
  const data = await Hero.aggregate([
    { $match: { status: 'approved' } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);
  res.status(200).json(new ApiResponse(200, data));
});
