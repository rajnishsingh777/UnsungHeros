const Vote = require('../models/Vote.model');
const Hero = require('../models/Hero.model');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc Add/toggle reaction
// @route POST /api/v1/votes/:heroId/react
exports.addReaction = asyncHandler(async (req, res) => {
  const { reactionType } = req.body;
  const { heroId } = req.params;

  const existing = await Vote.findOne({
    user: req.user._id,
    hero: heroId,
    reactionType,
  });

  if (existing) {
    // Remove the reaction (toggle off)
    await Vote.findByIdAndDelete(existing._id);
    await Hero.findByIdAndUpdate(heroId, {
      $inc: { [`reactionCounts.${reactionType}`]: -1, voteCount: -1 },
    });
    return res.status(200).json(new ApiResponse(200, { toggled: false }, 'Reaction removed'));
  }

  await Vote.create({ user: req.user._id, hero: heroId, reactionType });
  await Hero.findByIdAndUpdate(heroId, {
    $inc: { [`reactionCounts.${reactionType}`]: 1, voteCount: 1 },
  });

  res.status(200).json(new ApiResponse(200, { toggled: true }, 'Reaction added'));
});

// @desc Get reaction counts for a hero
// @route GET /api/v1/votes/:heroId/reactions
exports.getReactions = asyncHandler(async (req, res) => {
  const hero = await Hero.findById(req.params.heroId).select('reactionCounts voteCount');
  if (!hero) throw new ApiError(404, 'Hero not found');
  res.status(200).json(new ApiResponse(200, hero.reactionCounts));
});

// @desc Get user's reactions on a hero
// @route GET /api/v1/votes/:heroId/my-reactions
exports.getMyReactions = asyncHandler(async (req, res) => {
  const votes = await Vote.find({
    user: req.user._id,
    hero: req.params.heroId,
  });
  const reactions = votes.map((v) => v.reactionType);
  res.status(200).json(new ApiResponse(200, reactions));
});
